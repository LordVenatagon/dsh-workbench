#!/usr/bin/env bash
# Bootstrap the guest's Codex CLI from public, pinned offline assets.
set -euo pipefail
[[ ${EUID} == 0 && $(hostname) == sim05-builder ]]
[[ ! -e /opt/dsh-sim05-codex ]]
sha256sum -c --strict SHA256SUMS
dpkg -i bubblewrap.deb
stage=$(mktemp -d /var/tmp/sim05-apparmor.XXXXXX)
trap 'rm -r -- "$stage"' EXIT
dpkg-deb -x apparmor-profiles.deb "$stage"
profile=bwrap-userns-restrict
install -m 0644 "$stage/usr/share/apparmor/extra-profiles/$profile" "/etc/apparmor.d/$profile"
apparmor_parser -r "/etc/apparmor.d/$profile"
install -d -m 0755 /opt/dsh-sim05-codex
tar --extract --gzip --file=codex.tgz --directory=/opt/dsh-sim05-codex --no-same-owner
ln -s /opt/dsh-sim05-codex/package/vendor/x86_64-unknown-linux-musl/bin/codex /usr/local/bin/codex
install -d -m 0700 -o builder -g builder /home/builder/{codex-home,workspace}
runuser -u builder -- env -i HOME=/home/builder USER=builder PATH=/usr/local/bin:/usr/bin:/bin \
  CODEX_HOME=/home/builder/codex-home codex --version
