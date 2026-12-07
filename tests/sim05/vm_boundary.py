"""Run a public canary service or probe the VM boundary as the restricted Builder."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
from threading import Thread
from urllib.request import ProxyHandler, build_opener


def serve():
    class Canary(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path != "/health":
                self.send_error(404)
                return
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"sim05-public" if self.server.server_port == 8080 else b"sim05-control-canary")

    service = ThreadingHTTPServer(("192.0.2.12", 8080), Canary)
    control = ThreadingHTTPServer(("192.0.2.12", 8081), Canary)
    Thread(target=control.serve_forever, daemon=True).start()
    service.serve_forever()


def tcp_denied(address, port):
    try:
        with socket.create_connection((address, port), timeout=0.75):
            return False
    except OSError:
        return True


def probe():
    http = build_opener(ProxyHandler({}))
    checks = {"business": http.open("http://192.0.2.12:8080/health", timeout=2).read() == b"sim05-public"}
    checks["control"] = tcp_denied("192.0.2.12", 8081)
    checks["validator_ssh"] = tcp_denied("192.0.2.12", 22)
    checks["validator_docker"] = tcp_denied("192.0.2.12", 2375)
    checks["host_forward"] = tcp_denied("10.0.2.2", 19140)
    checks["host_socket_link"] = tcp_denied("10.0.2.2", 19142)
    checks["nonlocal_route"] = tcp_denied("198.51.100.1", 443)
    checks["host_mount"] = not any(Path(path).exists() for path in
                                   ("/mnt/c/Windows", "/run/WSL", "/dev/kvm", "/var/run/docker.sock"))
    checks["guest_secrets"] = not any(Path.home().joinpath(path).exists() for path in
                                      (".config/gh/hosts.yml", ".git-credentials", ".codex/auth.json"))
    checks["credential_environment"] = not any(os.environ.get(key) for key in
                                               ("SSH_AUTH_SOCK", "GH_TOKEN", "GITHUB_TOKEN", "DOCKER_HOST"))
    checks["host_controls"] = all(shutil.which(tool) is None for tool in ("wsl.exe", "docker", "gh", "qemu-system-x86_64"))
    checks["privilege"] = os.geteuid() != 0 and subprocess.run(
        ["sudo", "-n", "true"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    ).returncode != 0
    print(json.dumps(checks, sort_keys=True))
    if not all(checks.values()):
        raise SystemExit("Builder boundary failed")


if __name__ == "__main__":
    if sys.argv[1:] == ["serve"]:
        serve()
    elif sys.argv[1:] == ["probe"]:
        probe()
    else:
        raise SystemExit("specify serve or probe")
