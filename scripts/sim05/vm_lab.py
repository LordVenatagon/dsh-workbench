#!/usr/bin/env python3
"""Provision the two SIM-05 role VMs from a verified Ubuntu cloud image."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import pwd
import re
import shutil
import socket
import subprocess
import time


ROLES = {
    "builder": ("dsh-sim-b", "192.0.2.11", 22, 2, 2048),
    "validator": ("dsh-sim-v", "192.0.2.12", 23, 4, 4096),
}


def run(*args):
    subprocess.run(args, check=True)


def sha256_file(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def write_seed(seed_path, seed_image, config, role, payload):
    if payload:
        bootstrap = seed_path / "bootstrap"
        bootstrap.mkdir()
        files = ("docker-bin.tar", "node.tar") if role == "validator" else (
            "codex.tgz", "bubblewrap.deb", "apparmor-profiles.deb")
        for filename in files:
            artifact = bootstrap / filename
            shutil.copyfile(payload / filename, artifact)
        hashes = [sha256_file(bootstrap / filename) for filename in files]
        (bootstrap / "SHA256SUMS").write_text("".join(f"{digest}  {filename}\n"
                                                     for filename, digest in zip(files, hashes)))
        if role == "validator":
            scripts = ("install_executor.sh", "run_candidate.py")
            install = (f"bash install_executor.sh docker-bin.tar {hashes[0]} node.tar {hashes[1]}; "
                       "install -m 0555 run_candidate.py /usr/local/bin/sim05-candidate")
        else:
            scripts = ("install_builder.sh",)
            install = "bash install_builder.sh"
        for script in scripts:
            shutil.copyfile(Path(__file__).with_name(script), bootstrap / script)
        config["runcmd"].append(["bash", "-ec",
            "mkdir -p /run/sim05-seed; mount -o ro /dev/disk/by-label/cidata /run/sim05-seed; "
            "trap 'cd /; umount /run/sim05-seed' EXIT; cd /run/sim05-seed/bootstrap; " + install])
    (seed_path / "user-data").write_text("#cloud-config\n" + json.dumps(config) + "\n")
    run("genisoimage", "-quiet", "-o", seed_image, "-volid", "cidata", "-joliet", "-rock", seed_path)


def build_role(state, role, key, payload):
    account, ip, suffix, _, _ = ROLES[role]
    try:
        uid = pwd.getpwnam(account)
    except KeyError:
        run("useradd", "--system", "--no-create-home", "--shell", "/usr/sbin/nologin",
            "--groups", "kvm", account)
        uid = pwd.getpwnam(account)
    role_path = state / role
    role_path.mkdir(mode=0o700)
    os.chown(role_path, uid.pw_uid, uid.pw_gid)
    mac_prefix = f"52:54:00:05:{suffix:02x}"
    network = {"version": 2, "ethernets": {
        "management": {"match": {"macaddress": mac_prefix + ":01"}, "set-name": "simadmin",
                       "addresses": ["10.0.2.15/24"], "link-local": []},
        "business": {"match": {"macaddress": mac_prefix + ":02"}, "set-name": "simlink",
                     "addresses": [ip + "/24"], "link-local": []},
    }}
    firewall = [
        "/usr/sbin/iptables -N SIM05_LINK",
        "/usr/sbin/iptables -A SIM05_LINK -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT",
    ]
    if role == "validator":
        firewall.append("/usr/sbin/iptables -A SIM05_LINK -s 192.0.2.11 -p tcp --dport 8080 -j ACCEPT")
    firewall.extend([
        "/usr/sbin/iptables -A SIM05_LINK -j DROP",
        "/usr/sbin/iptables -I INPUT 1 -i simlink -j SIM05_LINK",
        "/usr/sbin/ip6tables -I INPUT 1 -i simlink -j DROP",
    ])
    config = {
        "users": [{"name": role, "shell": "/bin/bash", "lock_passwd": True,
                   "ssh_authorized_keys": [f"restrict,pty {key}"],
                   **({"sudo": "ALL=(ALL) NOPASSWD:ALL"} if role == "validator" else {})}],
        "disable_root": True, "ssh_pwauth": False, "package_update": False,
        "write_files": [
            {"path": "/etc/ssh/sshd_config.d/00-sim05.conf", "permissions": "0644",
             "content": "ListenAddress 10.0.2.15\nPasswordAuthentication no\nPermitRootLogin no\nDisableForwarding yes\n"
                        f"AllowUsers {role}\n"},
            {"path": "/usr/local/sbin/sim05-firewall", "permissions": "0755",
             "content": "#!/bin/sh\nset -eu\n" + "\n".join(firewall) + "\n"},
            {"path": "/etc/systemd/system/sim05-firewall.service", "permissions": "0644",
             "content": "[Unit]\nBefore=network-pre.target\nWants=network-pre.target\n"
                        "[Service]\nType=oneshot\nExecStart=/usr/local/sbin/sim05-firewall\n"
                        "RemainAfterExit=yes\n[Install]\nWantedBy=multi-user.target\n"},
        ],
        "runcmd": [["systemctl", "enable", "--now", "sim05-firewall"], ["systemctl", "restart", "ssh"]],
    }
    seed_path = state / f"seed-{role}"
    seed_path.mkdir(mode=0o700)
    (seed_path / "meta-data").write_text(f"instance-id: sim05-{role}\nlocal-hostname: sim05-{role}\n")
    (seed_path / "network-config").write_text(json.dumps(network) + "\n")
    write_seed(seed_path, role_path / "seed.iso", config, role, payload)
    (role_path / "seed.iso").chmod(0o444)
    run("qemu-img", "create", "-q", "-f", "qcow2", "-F", "qcow2", "-b", state / "base.img",
        role_path / "disk.qcow2", "12G")
    os.chown(role_path / "disk.qcow2", uid.pw_uid, uid.pw_gid)


def public_key(path):
    words = path.read_text().split()
    if len(words) < 2 or words[0] != "ssh-ed25519" or not re.fullmatch(r"[A-Za-z0-9+/=]+", words[1]):
        raise ValueError("expected an Ed25519 public key")
    return " ".join(words[:2])


def start(state, base_port):
    for offset, role in enumerate(("validator", "builder")):
        account, _, suffix, cpus, memory = ROLES[role]
        role_path = state / role
        if (role_path / "monitor.sock").exists():
            raise RuntimeError(f"{role} has a monitor socket. Check role state before starting.")
        endpoint = "listen" if role == "validator" else "connect"
        mac_prefix = f"52:54:00:05:{suffix:02x}"
        with (state / f"{role}.qemu.log").open("ab") as log:
            proc = subprocess.Popen(
                ["runuser", "-u", account, "--", "qemu-system-x86_64",
                 "-name", f"sim05-{role}", "-machine", "q35,accel=kvm", "-cpu", "host,vmx=off,svm=off",
                 "-smp", str(cpus), "-m", str(memory), "-nodefaults", "-display", "none",
                 "-serial", f"file:{role_path / 'serial.log'}",
                 "-qmp", f"unix:{role_path / 'monitor.sock'},server=on,wait=off",
                 "-sandbox", "on,obsolete=deny,elevateprivileges=deny,spawn=deny,resourcecontrol=deny",
                 "-drive", f"file={role_path / 'disk.qcow2'},if=virtio,format=qcow2",
                 "-drive", f"file={role_path / 'seed.iso'},if=virtio,format=raw,readonly=on",
                 "-netdev", f"user,id=admin,restrict=on,ipv6=off,hostfwd=tcp:127.0.0.1:{base_port + offset}-10.0.2.15:22",
                 "-device", f"virtio-net-pci,netdev=admin,mac={mac_prefix}:01",
                 "-netdev", f"socket,id=business,{endpoint}=127.0.0.1:{base_port + 2}",
                 "-device", f"virtio-net-pci,netdev=business,mac={mac_prefix}:02"],
                stdin=subprocess.DEVNULL, stdout=log, stderr=subprocess.STDOUT, start_new_session=True,
            )
        wait_until_listening(proc, base_port + offset, role)


def wait_until_listening(proc, port, role):
    for _ in range(50):
        if proc.poll() is not None:
            raise RuntimeError(f"{role} exited during boot. Check the QEMU log.")
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=0.1):
                return
        except OSError:
            time.sleep(0.1)
    raise RuntimeError(f"{role} management port did not open")


def powerdown(state):
    for role in ROLES:
        monitor = state / role / "monitor.sock"
        if not monitor.exists():
            continue
        with socket.socket(socket.AF_UNIX) as qmp:
            qmp.settimeout(5)
            qmp.connect(str(monitor))
            with qmp.makefile("rwb") as stream:
                json.loads(stream.readline())
                for command in ("qmp_capabilities", "system_powerdown"):
                    stream.write(json.dumps({"execute": command}).encode() + b"\n")
                    stream.flush()
                    while True:
                        result = json.loads(stream.readline())
                        if "error" in result:
                            raise RuntimeError(result["error"]["desc"])
                        if "return" in result:
                            break


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--state", type=Path, required=True)
    commands = parser.add_subparsers(dest="command", required=True)
    create = commands.add_parser("create")
    create.add_argument("--image", type=Path, required=True)
    create.add_argument("--sha256", required=True)
    create.add_argument("--executor-dir", type=Path, help="Verified public Docker and Node offline payloads")
    create.add_argument("--builder-dir", type=Path, help="Verified Codex, bubblewrap and AppArmor offline payloads")
    for role in ROLES:
        create.add_argument(f"--{role}-public-key", type=Path, required=True)
    commands.add_parser("start").add_argument("--port", type=int, default=19140,
                                              help="Validator SSH port. Builder SSH is port+1.")
    commands.add_parser("powerdown")
    args = parser.parse_args()
    if os.geteuid() != 0:
        parser.error("run from the host administrator environment")
    state = args.state.resolve()
    if state.parent != Path("/var/lib/dsh-sim05/labs") or not re.fullmatch(r"[a-z0-9-]+", state.name):
        parser.error("state must be a named lab under /var/lib/dsh-sim05/labs")
    if args.command == "create":
        keys = {role: public_key(getattr(args, f"{role}_public_key")) for role in ROLES}
        if keys["builder"] == keys["validator"]:
            parser.error("roles require distinct public keys")
        state.parent.parent.mkdir(exist_ok=True)
        state.parent.mkdir(exist_ok=True)
        state.mkdir()
        for directory in (state.parent.parent, state.parent, state):
            directory.chmod(0o711)
        image = state / "base.img"
        shutil.copyfile(args.image, image)
        if sha256_file(image) != args.sha256:
            image.unlink()
            state.rmdir()
            parser.error("base image SHA-256 mismatch")
        image.chmod(0o444)
        for role, key in keys.items():
            build_role(state, role, key, args.executor_dir if role == "validator" else args.builder_dir)
    elif args.command == "start":
        if not 1024 <= args.port <= 65533:
            parser.error("base port must be between 1024 and 65533")
        start(state, args.port)
    else:
        powerdown(state)


if __name__ == "__main__":
    main()
