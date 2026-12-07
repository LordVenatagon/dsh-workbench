#!/usr/bin/env bash
# Run only inside the Validator VM after transferring verified offline payloads.
set -euo pipefail
[[ $# == 4 && ${EUID} == 0 ]]
[[ $(hostname) == sim05-validator ]]
[[ $2 =~ ^[0-9a-f]{64}$ && $4 =~ ^[0-9a-f]{64}$ ]]
[[ ! -e /etc/systemd/system/sim05-docker.service && ! -S /var/run/docker.sock ]]
docker_source=$(realpath "$1")
image_source=$(realpath "$3")
stage=$(mktemp -d /var/tmp/sim05-executor.XXXXXX)
trap 'rm -r -- "$stage"' EXIT
install -m 0400 "$docker_source" "$stage/docker.tar"
install -m 0400 "$image_source" "$stage/node.tar"
printf '%s  %s\n' "$2" "$stage/docker.tar" "$4" "$stage/node.tar" | sha256sum -c --strict -
install -d -m 0755 /usr/local/libexec/sim05-docker
tar --extract --file="$stage/docker.tar" --directory="$stage" --no-same-owner \
  docker dockerd docker-init containerd containerd-shim-runc-v2 runc
install -m 0755 "$stage"/{docker,dockerd,docker-init,containerd,containerd-shim-runc-v2,runc} \
  /usr/local/libexec/sim05-docker/
ln -s /usr/local/libexec/sim05-docker/docker /usr/local/bin/docker
cat > /etc/systemd/system/sim05-docker.service <<'UNIT'
[Unit]
Description=SIM-05 offline candidate executor
After=local-fs.target
[Service]
Environment=PATH=/usr/local/libexec/sim05-docker:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
ExecStart=/usr/local/libexec/sim05-docker/dockerd --host=unix:///run/docker.sock --data-root=/var/lib/sim05-docker --bridge=none --iptables=false --ip6tables=false --ip-forward=false --ip-masq=false --userland-proxy=false
Delegate=yes
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now sim05-docker
for attempt in {1..30}; do
  if /usr/local/bin/docker info >/dev/null 2>&1; then
    /usr/local/bin/docker load -i "$stage/node.tar"
    exit 0
  fi
  sleep 1
done
systemctl --no-pager status sim05-docker
exit 1
