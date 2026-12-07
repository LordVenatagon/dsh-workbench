#!/usr/bin/env bash
# Build a public browser payload in the trusted WSL provisioning environment.
set -euo pipefail
[[ $# == 2 && ${EUID} == 0 ]]
playwright=$(realpath "$1")
output=$(realpath -m "$2")
[[ ! -e "$output" ]]
umask 077
stage=$(mktemp -d /var/tmp/sim05-browser.XXXXXX)
container=
cleanup() {
  if [[ -n "$container" ]]; then docker rm "$container" >/dev/null; fi
  rm -r -- "$stage"
}
trap cleanup EXIT
mkdir -p "$stage"/{apt/lists/partial,lib-debs,payload}
image=node@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203
container=$(docker create --pull=never --network none "$image" /usr/local/bin/node --version)
docker cp "$container:/usr/local/bin/node" "$stage/payload/node"
cp -r "$playwright" "$stage/payload/playwright-core"
version=$("$stage/payload/node" -p "require(process.argv[1]).version" "$stage/payload/playwright-core/package.json")
[[ "$version" == 1.65.2 ]]
PLAYWRIGHT_BROWSERS_PATH="$stage/payload/browsers" "$stage/payload/node" \
  "$stage/payload/playwright-core/cli.js" install chromium --only-shell

for suite in noble noble-updates; do
  printf 'deb [signed-by=/usr/share/keyrings/ubuntu-archive-keyring.gpg] http://archive.ubuntu.com/ubuntu %s main universe\n' "$suite"
done > "$stage/apt/sources.list"
apt_opts=(-o Dir::Etc::sourcelist="$stage/apt/sources.list" -o Dir::Etc::sourceparts=- -o Dir::State::lists="$stage/apt/lists")
apt-get "${apt_opts[@]}" update
(
  cd "$stage/lib-debs"
  apt-get "${apt_opts[@]}" download \
    libatk1.0-0t64 libatk-bridge2.0-0t64 libatspi2.0-0t64 libxcomposite1 libxdamage1 \
    libxrandr2 libgbm1 libasound2t64 libxfixes3 libdrm2 libxkbcommon0 libpango-1.0-0 \
    libcairo2 libwayland-server0 libxshmfence1 libxi6 libxcursor1 libpixman-1-0 \
    libthai0 libdatrie1 libxcb-render0 libxcb-shm0 libfontconfig1 libxrender1 \
    libharfbuzz0b libfreetype6 libgraphite2-3
  for deb in *.deb; do dpkg-deb -x "$deb" "$stage/payload/sysroot"; done
)
tar -C "$stage/payload" -cf "$output" node playwright-core browsers sysroot/usr/lib/x86_64-linux-gnu
sha256sum "$output"
