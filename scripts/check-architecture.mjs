import { readFile, readdir, realpath } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import ts from 'typescript';
import { buildExports } from './build.mjs';

const productPackages = ['contracts', 'presentation', 'worknerve', 'dsh-plugin'];
const coreEntry = 'worknerve/src/index.ts';
const coreRuntimeExports = new Set(['createStructureProbe', 'createWorkNerveRuntime']);
const coreTypeExports = new Set(['RuntimePorts']);
const sourcePattern = /\.[cm]?[jt]sx?$/;
const dynamicLoaders = new Set(['require', 'createRequire', 'eval', 'Function']);
const projectEdges = {
  contracts: [],
  presentation: ['contracts'],
  worknerve: ['contracts'],
  'dsh-plugin': ['contracts', 'worknerve', 'presentation']
};

const inside = (value, directory) => value.startsWith(directory + '/');

function area(file) {
  const [pkg, , layer, owner] = file.split('/');
  if (pkg !== 'worknerve') return layer;
  return layer === 'domains' || layer === 'kernels' ? layer + '/' + owner : layer;
}

function allowsEdge(from, to) {
  const [src] = from.split('/');
  const [dst] = to.split('/');
  const origin = area(from);
  const target = area(to);

  if (src !== dst) {
    if (dst === 'contracts') return true;
    return src === 'dsh-plugin' && (
      (origin === 'backend' && to === coreEntry) ||
      (origin === 'client' && dst === 'presentation')
    );
  }
  if (src === 'dsh-plugin') return origin === target;
  if (src !== 'worknerve') return true;
  if (origin === target) return true;

  switch (origin) {
    case 'index.ts':
      return target === 'composition';
    case 'composition':
      return target !== 'index.ts';
    case 'capabilities':
      return target.startsWith('domains/') || target.startsWith('kernels/') || target === 'runtime';
    default:
      return false;
  }
}

async function collectSources(path) {
  const sources = [];
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const file = resolve(path, entry.name);
    if (entry.isSymbolicLink()) throw new Error('Source symlinks are forbidden: ' + file);
    if (entry.isDirectory()) sources.push(...await collectSources(file));
    else if (sourcePattern.test(entry.name)) sources.push(file);
  }
  return sources;
}

function checkCoreSourceExports(ast) {
  for (const node of ast.statements) {
    if (!ts.isExportDeclaration(node) || node.moduleSpecifier?.text !== './composition/index.ts' ||
        !node.exportClause || !ts.isNamedExports(node.exportClause)) {
      throw new Error('Unapproved core source export: ' + coreEntry);
    }
    for (const binding of node.exportClause.elements) {
      const allowed = node.isTypeOnly || binding.isTypeOnly ? coreTypeExports : coreRuntimeExports;
      if (binding.propertyName || !allowed.has(binding.name.text)) {
        throw new Error('Unapproved core source export: ' + binding.name.text);
      }
    }
  }
}

function inspectImports(file, code) {
  const ast = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  if (ast.parseDiagnostics.length || ast.referencedFiles.length ||
      ast.typeReferenceDirectives.length || ast.libReferenceDirectives.length) {
    throw new Error('Invalid source or reference directives: ' + file);
  }

  if (file === coreEntry) checkCoreSourceExports(ast);

  const imports = [];
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier) imports.push(node.moduleSpecifier.text);
    } else if (ts.isImportTypeNode(node)) {
      if (!ts.isLiteralTypeNode(node.argument) || !ts.isStringLiteral(node.argument.literal)) {
        throw new Error('Unresolved import type: ' + file);
      }
      imports.push(node.argument.literal.text);
    }
    const dynamicImport = node.kind === ts.SyntaxKind.ImportKeyword &&
      node.parent && ts.isCallExpression(node.parent);
    const loaderReference = ts.isIdentifier(node) && dynamicLoaders.has(node.text);
    if (dynamicImport || ts.isImportEqualsDeclaration(node) || loaderReference) {
      throw new Error('Dynamic or CommonJS loading is forbidden: ' + file);
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return imports;
}

function checkCycles(graph) {
  const active = new Set();
  const checked = new Set();
  function check(file) {
    if (active.has(file)) throw new Error('Import cycle through ' + file);
    if (checked.has(file)) return;
    active.add(file);
    for (const target of graph.get(file)) check(target);
    active.delete(file);
    checked.add(file);
  }
  for (const file of graph.keys()) check(file);
}

function checkBundle(pkg, subpath, entry, meta, sources, nameFromPackage) {
  const start = nameFromPackage(entry['worknerve-source']);
  const allowedPackages = pkg === 'dsh-plugin'
    ? ['dsh-plugin', 'contracts', subpath === './backend' ? 'worknerve' : 'presentation']
    : [pkg, ...projectEdges[pkg]];

  if (!Object.values(meta.outputs).some(output => output.entryPoint &&
      nameFromPackage(output.entryPoint) === start)) {
    throw new Error('Missing bundle entry point: ' + pkg + subpath);
  }
  for (const output of Object.values(meta.outputs)) {
    if (output.imports.length) throw new Error('Unbundled dependency: ' + pkg + subpath);
    if (pkg === 'worknerve') {
      const unexpected = output.exports.find(name => !coreRuntimeExports.has(name));
      if (unexpected) throw new Error('Unapproved core bundle export: ' + unexpected);
    }
  }
  for (const [file, input] of Object.entries(meta.inputs)) {
    const source = nameFromPackage(file);
    const sourcePackage = source.split('/')[0];
    if (!sources.has(source) || !allowedPackages.includes(sourcePackage) ||
        pkg === 'dsh-plugin' && sourcePackage === pkg && area(source) !== area(start)) {
      throw new Error('Forbidden bundle input in ' + pkg + subpath + ': ' + source);
    }
    for (const edge of input.imports) {
      const target = nameFromPackage(edge.path);
      if (edge.external || !sources.has(target) || !allowsEdge(source, target)) {
        throw new Error('Forbidden bundle dependency: ' + source + ' -> ' + edge.path);
      }
    }
  }
}

const root = await realpath(process.argv[2] ?? '.');
const mode = process.argv[3] ?? '--all';
if (!['--all', '--source-only', '--bundle-only'].includes(mode)) {
  throw new Error('Unknown architecture check mode: ' + mode);
}
const packages = resolve(root, 'packages');
const nameOf = path => relative(packages, path).split(sep).join('/');
const manifests = new Map();
const exportsByName = new Map();
const sources = new Map();

for (const pkg of productPackages) {
  const directory = resolve(packages, pkg);
  const sourceDirectory = resolve(directory, 'src');
  if (await realpath(sourceDirectory) !== sourceDirectory) {
    throw new Error('Source root must belong to its package: ' + pkg);
  }
  for (const file of await collectSources(sourceDirectory)) sources.set(nameOf(file), file);

  const manifest = JSON.parse(await readFile(resolve(directory, 'package.json'), 'utf8'));
  const exports = Object.entries(manifest.exports);
  if (!manifest.private || manifest.imports ||
      (pkg === 'dsh-plugin' && exports.length !== 2)) throw new Error('Unexpected package boundary: ' + pkg);
  if (pkg === 'worknerve' && (exports.length !== 1 || exports[0][0] !== './structure')) {
    throw new Error('Core must expose only the structure entry');
  }
  manifests.set(pkg, manifest);
  for (const [subpath, entry] of exports) {
    const specifier = manifest.name + subpath.slice(1);
    const source = nameOf(resolve(directory, entry['worknerve-source']));
    if (pkg === 'worknerve' && source !== coreEntry) {
      throw new Error('Core structure export must point to its public entry: ' + specifier);
    }
    if (pkg === 'dsh-plugin' && (!['./client', './backend'].includes(subpath) ||
        area(source) !== subpath.slice(2))) {
      throw new Error('Plugin export must stay in its client or backend area: ' + specifier);
    }
    if (!/^\.\/[a-z-]+$/.test(subpath) || exportsByName.has(specifier) || !inside(source, pkg + '/src') || !sources.has(source) ||
        Object.keys(entry).join(',') !== 'types,worknerve-source,default' ||
        entry.types !== entry['worknerve-source'] || entry.default !== './dist/' + subpath.slice(2) + '.js') {
      throw new Error('Invalid package export: ' + specifier);
    }
    exportsByName.set(specifier, source);
  }
}

for (const [pkg, manifest] of manifests) {
  for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
    for (const [name, range] of Object.entries(manifest[field] ?? {})) {
      if (range !== 'workspace:*' || !projectEdges[pkg].some(dst => manifests.get(dst).name === name)) {
        throw new Error('Forbidden production dependency: ' + manifest.name + ' -> ' + name);
      }
    }
  }
}

if (mode !== '--bundle-only') {
  const graph = new Map();
  for (const [from, file] of sources) {
    const pkg = from.split('/')[0];
    const imports = inspectImports(from, await readFile(file, 'utf8'));
    const targets = [];
    for (const specifier of imports) {
      const local = specifier.startsWith('./') || specifier.startsWith('../');
      const to = local ? nameOf(resolve(file, '..', specifier)) : exportsByName.get(specifier);
      const dst = to?.split('/')[0];
      const declared = local ? pkg === dst :
        pkg === dst || manifests.get(pkg).dependencies?.[manifests.get(dst)?.name] === 'workspace:*';
      if (!to || !sources.has(to) || !declared || !allowsEdge(from, to)) {
        throw new Error('Forbidden or unresolved import: ' + from + ' -> ' + specifier);
      }
      targets.push(to);
    }
    graph.set(from, targets);
  }
  checkCycles(graph);
  const edges = [...graph.values()].reduce((total, targets) => total + targets.length, 0);
  console.log('Source graph: ' + graph.size + ' modules, ' + edges + ' declared edges');
}
if (mode !== '--source-only') {
  for (const [pkg, manifest] of manifests) {
    const directory = resolve(packages, pkg);
    const graphs = await buildExports(directory, false);
    for (const [subpath, entry] of Object.entries(manifest.exports)) {
      checkBundle(pkg, subpath, entry, graphs[subpath], sources, path => nameOf(resolve(directory, path)));
      console.log(manifest.name + subpath.slice(1) + ' bundle: ' +
        Object.keys(graphs[subpath].inputs).length + ' source inputs');
    }
  }
}
