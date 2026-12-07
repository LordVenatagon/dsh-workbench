import { randomBytes } from 'node:crypto';
import { createServer, type ServerResponse } from 'node:http';
import { Sim04Runtime } from '../../src/sim04/runtime.ts';

type PlainRow = {
  id: string;
  kind: 'account' | 'request' | 'task';
  title: string;
  label?: string;
  account?: string;
  role?: 'owner' | 'participant';
  group?: string;
  parent?: string;
  confirmed?: string;
  completed?: string;
};
type Input = Record<string, unknown>;
type Change = {seq: number; at: string; before: Input | null; after: Input};
type Profile = {
  token: string; account: string; rows: Map<string, Input>; changes: Change[]; floor: number;
};
type PageSet = { owner: string; upper: number; rows: Input[]; audit: Change[]; at: string; floor: number };

const first = '2026-12-01T09:00:00.000Z';
const next = '2026-12-02T09:00:00.000Z';

function raw(enterprise: 'orchid' | 'cedar', src: PlainRow, seq: number, version: number): Input {
  if (enterprise === 'orchid') {
    const kinds = {account: 'employee', request: 'initiative', task: 'activity'};
    return {
      key: src.id, revision: seq, recordVersion: version, category: kinds[src.kind], summary: src.title, status: src.label,
      account: src.account, role: src.role, linkCode: src.group, parentCode: src.parent,
      parentId: src.confirmed, closedAt: src.completed,
    };
  }
  const kinds = {account: 'account', request: 'request', task: 'ticket'};
  return {
    meta: {id: src.id, sequence: seq, version, kind: kinds[src.kind]},
    fields: {
      name: src.title, lifecycle: {label: src.label, terminalAt: src.completed},
      allocation: src.account === undefined ? undefined : {subject: src.account, capacity: src.role},
      code: src.group, parent: src.parent, parentId: src.confirmed,
    },
  };
}

async function platform(source: string, enterprise: 'orchid' | 'cedar', profiles: Record<string, readonly PlainRow[]>) {
  const partitions = new Map<string, Profile>();
  const sourceVersions = new WeakMap<PlainRow, number>();
  let version = 0;
  let observedAt = first;
  let counter = 0;
  let fault: 'page' | 'gap' | 'repeat' | 'denied' | 'wrong-view' | 'wrong-account' | undefined;
  let barrier: (() => Promise<void>) | undefined;
  let requests = 0;
  const cursors: number[] = [];
  const snapshots = new Map<string, PageSet>();
  for (const [key, rows] of Object.entries(profiles)) {
    partitions.set(key, { token: randomBytes(16).toString('hex'), account: rows[0].id, rows: new Map(), changes: [], floor: 1 });
    for (const row of rows) update(key, row);
  }

  function update(view: string, row: PlainRow, sourceRevision?: number) {
    const profile = partitions.get(view)!;
    const sequence = profile.changes.length + 1;
    if (!sourceVersions.has(row)) sourceVersions.set(row, ++version);
    const after = raw(enterprise, row, sequence, sourceRevision ?? sourceVersions.get(row)!);
    profile.changes.push({seq: sequence, at: observedAt, before: profile.rows.get(row.id) ?? null, after});
    profile.rows.set(row.id, after);
  }

  const send = (response: ServerResponse, code: number, payload: object) => {
    response.writeHead(code, {'Content-Type': 'application/json'}).end(JSON.stringify(payload));
  };
  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    const view = url.searchParams.get('view') ?? '';
    const profile = partitions.get(view);
    requests++;
    if (request.method !== 'GET') return send(response, 405, {});
    if (!profile || request.headers.authorization !== 'Bearer ' + profile.token || fault === 'denied') {
      return send(response, 403, {});
    }
    if (url.pathname === '/v1/manifest') {
      const snapshot = String(++counter);
      const image = {
        owner: view, upper: profile.changes.length, rows: [...profile.rows.values()],
        audit: profile.changes.filter(change => change.seq >= profile.floor), at: observedAt, floor: profile.floor,
      };
      snapshots.set(snapshot, image);
      if (snapshots.size > 32) snapshots.delete(snapshots.keys().next().value!);
      return send(response, 200, { version: '1', source, kind: enterprise, snapshot, view,
        account: fault === 'wrong-account' ? 'someoneElse' : profile.account,
        upper: image.upper, at: image.at, auditFloor: image.floor });
    }
    const snapshot = url.searchParams.get('snapshot') ?? '';
    const image = snapshots.get(snapshot);
    if (image?.owner !== view) return send(response, 410, {});
    const offset = Number(url.searchParams.get('offset'));
    if (url.pathname === '/v1/items' && offset === 0 && barrier) {
      const pause = barrier;
      barrier = undefined;
      await pause();
      if (response.destroyed) return;
    }
    if (url.pathname === '/v1/items' && offset > 0 && fault === 'page') return send(response, 503, {});
    const after = Number(url.searchParams.get('after'));
    let rows: unknown[];
    if (url.pathname === '/v1/items') {
      rows = image.rows;
    } else if (url.pathname === '/v1/audit') {
      if (offset === 0) cursors.push(after);
      rows = image.audit.filter(change => change.seq > after && (fault !== 'gap' || change.seq !== after + 1));
    } else {
      return send(response, 404, {});
    }
    send(response, 200, {
      snapshot, view: fault === 'wrong-view' ? 'another' : view, offset,
      entries: rows.slice(offset, offset + 2),
      next: offset + 2 < rows.length ? (fault === 'repeat' ? offset : offset + 2) : null,
    });
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No server address');
  return {
    source, enterprise, origin: 'http://127.0.0.1:' + address.port, cursors,
    token: (key: string) => partitions.get(key)?.token,
    fault(value?: typeof fault) { fault = value; },
    update(view: string, row: PlainRow, sourceRevision?: number) { observedAt = next; update(view, row, sourceRevision); },
    retainFrom(view: string, floor: number) { partitions.get(view)!.floor = floor; },
    count: () => requests,
    pausePage() {
      const started = Promise.withResolvers<void>();
      const release = Promise.withResolvers<void>();
      barrier = () => { started.resolve(); return release.promise; };
      return { started: started.promise, release: () => release.resolve() };
    },
    close() {
      server.closeAllConnections();
      return new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    },
  };
}

const employee = {id: 'ME', kind: 'account', title: 'Same Name'} as const;
const coworker = {id: 'COLLEAGUE', kind: 'account', title: 'Same Name'} as const;
const orchidRequest = {
  id: 'R1', kind: 'request', title: 'Orchid approvals', label: 'Resolved',
  account: 'ME', role: 'owner', group: 'BLUE', completed: first,
} as const;
const cedarRequest = {
  id: 'R1', kind: 'request', title: 'Cedar approvals', label: 'Resolved',
  account: 'ME', role: 'participant', group: 'CEDAR', completed: first,
} as const;
const orchidRows: PlainRow[] = [
  employee, coworker, orchidRequest,
  {id: 'R2', kind: 'request', title: 'Ambiguous A', label: 'Open', group: 'DUP'},
  {id: 'R3', kind: 'request', title: 'Ambiguous B', label: 'Open', group: 'DUP'},
  {id: 'R4', kind: 'request', title: 'Unknown workflow', label: 'VerifyManually', account: 'COLLEAGUE', role: 'owner'},
  {id: 'FOLLOW', kind: 'request', title: 'Followed', label: 'Open'},
  {id: 'T1', kind: 'task', title: 'My dependent task', label: 'Open', account: 'ME', role: 'participant', parent: 'BLUE', confirmed: 'R1'},
  {id: 'T2', kind: 'task', title: 'Ambiguous task', label: 'Open', account: 'ME', role: 'owner', parent: 'DUP', confirmed: 'R2'},
  {id: 'T3', kind: 'task', title: 'Missing visible parent', label: 'Open', parent: 'NOTVISIBLE', confirmed: 'OFFSCOPE'},
  {id: 'T4', kind: 'task', title: 'Unconfirmed match', label: 'Open', parent: 'BLUE'},
];
const cedarRows: PlainRow[] = [
  employee, cedarRequest,
  {id: 'R2', kind: 'request', title: 'Not followed', label: 'Backlog'},
];

export async function scenario() {
  const orchid = await platform('orchid', 'orchid', {
    teamA: orchidRows, teamB: [coworker, orchidRows[5], orchidRows[9]],
    teamNarrow: [employee, coworker, orchidRows[5], orchidRows[9]],
  });
  const cedar = await platform('cedar', 'cedar', { myWork: cedarRows });
  const grants = new Map([
    ['alice', {epoch: 'A1', sources: new Set(['orchid', 'cedar'])}],
    ['bob', {epoch: 'B1', sources: new Set(['orchid'])}],
  ]);
  const tokenOverrides = new Map<string, string>();
  const createRuntime = (dbPath = ':memory:', orchidView = 'teamA') => new Sim04Runtime({
    dbPath, namespaceId: 'sim04', workspaceId: 'demo',
    sources: [orchid, cedar].map(p => ({
      id: p.source, origin: p.origin, enterprise: p.enterprise, instanceId: p.source + '-instance', credentialRef: p.source,
    })),
    partitions: {
      alice: { orchid: {view: orchidView, account: 'ME', coverageScope: orchidView === 'teamA' ? 'A1' : 'A2',
        coverage: 'partial', follows: ['FOLLOW', 'OFFSCOPE']},
        cedar: {view: 'myWork', account: 'ME', coverageScope: 'C1', coverage: 'complete'} },
      bob: { orchid: {view: 'teamB', account: 'COLLEAGUE', coverageScope: 'B1', coverage: 'partial'} },
    },
    authorize: scope => grants.get(scope),
    credentials: async (scope, source) => tokenOverrides.get(scope + ':' + source) ?? (
      source === 'cedar' && scope === 'alice' ? cedar.token('myWork')
      : source === 'orchid' ? orchid.token(scope === 'bob' ? 'teamB' : orchidView) : undefined
    ),
    connectorOptions: { retries: 0, timeoutMs: 3000 },
  });
  return {
    createRuntime, orchid, cedar, grants, tokenOverrides, orchidRequest,
    change() {
      orchid.update('teamA', {...orchidRequest, account: 'COLLEAGUE', role: 'owner'});
      orchid.update('teamA', {...orchidRows[7], account: 'COLLEAGUE', role: 'participant'});
      orchid.update('teamA', {...orchidRows[4], group: 'OTHER'});
      cedar.update('myWork', {...cedarRequest, label: 'Backlog'});
    },
    close: async () => { await Promise.all([orchid.close(), cedar.close()]); },
  };
}
