#!/usr/bin/env python3
"""Execute one frozen SIM-05 mapping module against a bounded JSON input."""
import argparse
import base64
import hashlib
import hmac
import json
import os
from pathlib import Path
import re
import selectors
import stat
import subprocess
import tempfile
import time
import uuid


BOOTSTRAP = """
import { readFileSync } from 'node:fs';
const { attempt, module, input } = JSON.parse(readFileSync(0, 'utf8'));
const { default: evaluate } = await import('data:text/javascript;base64,' + module);
if (typeof evaluate !== 'function') throw new Error('missing mapping entry');
const value = await evaluate(input);
if (value === undefined) throw new Error('missing mapping output');
process.stdout.write(JSON.stringify({ attempt, value }));
"""
DOCKER = ("docker", "--host", "unix:///var/run/docker.sock")
ENVIRONMENT = {"PATH": "/usr/local/bin:/usr/bin:/bin"}
MAX_MODULE_BYTES = 1024 * 1024
MAX_INPUT_BYTES = 256 * 1024
MAX_OUTPUT_BYTES = 64 * 1024


class RunFailure(Exception):
    pass


def docker(*args):
    result = subprocess.run((*DOCKER, *args), env=ENVIRONMENT, stdin=subprocess.DEVNULL,
                            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=10)
    if result.returncode != 0:
        raise RunFailure("docker-control-failure")
    return result.stdout.strip()


def json_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate JSON key")
        result[key] = value
    return result


def invalid_constant(_name):
    raise ValueError("invalid JSON number")


def decode(data):
    return json.loads(data, object_pairs_hook=json_object, parse_constant=invalid_constant)


def read_bounded(path, limit):
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, "rb") as source:
        if not stat.S_ISREG(os.fstat(source.fileno()).st_mode):
            raise RunFailure("input-file")
        content = source.read(limit + 1)
    if len(content) > limit:
        raise RunFailure("input-budget")
    return content


def receive(proc, seconds):
    deadline = time.monotonic() + seconds
    output = bytearray()
    observed = 0
    with selectors.DefaultSelector() as ready:
        ready.register(proc.stdout, selectors.EVENT_READ, True)
        ready.register(proc.stderr, selectors.EVENT_READ, False)
        while ready.get_map():
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                raise RunFailure("deadline")
            for key, _ in ready.select(remaining):
                block = os.read(key.fd, 8192)
                if not block:
                    ready.unregister(key.fd)
                    continue
                observed += len(block)
                if observed > MAX_OUTPUT_BYTES:
                    raise RunFailure("output-budget")
                if key.data:
                    output.extend(block)
    try:
        return proc.wait(timeout=max(0, deadline - time.monotonic())), output
    except subprocess.TimeoutExpired as error:
        raise RunFailure("deadline") from error


def evaluate(image, module, expected, input_data, attempt, seconds):
    if not re.fullmatch(r"sha256:[0-9a-f]{64}", image):
        raise RunFailure("image-identity")
    digest = "sha256:" + hashlib.sha256(module).hexdigest()
    if not hmac.compare_digest(digest, expected):
        raise RunFailure("candidate-integrity")
    request = dict(attempt=attempt, module=base64.b64encode(module).decode("ascii"), input=input_data)
    frame = json.dumps(request, allow_nan=False, separators=(",", ":")).encode()
    if len(frame) > 2 * MAX_MODULE_BYTES:
        raise RunFailure("input-budget")
    container = "dsh-sim05-" + uuid.uuid4().hex
    try:
        docker(
            "create", "--name", container, "--pull=never", "-i", "--init", "--log-driver=none",
            "--network=none", "--ipc=none", "--label", "org.dsh.sim05=executor",
            "--cgroupns=private", "--read-only", "--user=65534:65534", "--cap-drop=ALL",
            "--security-opt=no-new-privileges", "--memory=128m", "--memory-swap=128m",
            "--pids-limit=32", "--cpus=0.5", "--ulimit", "core=0:0",
            "--env", "HOME=/nonexistent", "--entrypoint", "/usr/local/bin/node", image,
            "--max-old-space-size=80", "--input-type=module", "--eval", BOOTSTRAP,
        )
        with tempfile.TemporaryFile() as ipc:
            ipc.write(frame)
            ipc.seek(0)
            with subprocess.Popen((*DOCKER, "start", "--attach", "--interactive", container), env=ENVIRONMENT,
                                  stdin=ipc, stdout=subprocess.PIPE, stderr=subprocess.PIPE) as proc:
                try:
                    code, output = receive(proc, seconds)
                finally:
                    if proc.poll() is None:
                        proc.kill()
        if code != 0:
            oom = docker("inspect", "--format", "{{.State.OOMKilled}}", container)
            raise RunFailure("memory-budget" if oom == b"true" else "runtime-failure")
        result = decode(output)
        if not isinstance(result, dict) or set(result) != {"attempt", "value"} or result["attempt"] != attempt:
            raise RunFailure("invalid-response")
        return {"attempt": attempt, "candidate": digest, "value": result["value"]}
    finally:
        try:
            docker("rm", "--force", container)
        except RunFailure:
            remaining = docker("ps", "-aq", "--filter", f"name=^/{container}$")
            if remaining:
                raise RunFailure("candidate-cleanup-failure")


def cancel_on_signal(_number, _frame):
    raise KeyboardInterrupt


def main():
    import signal

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--image", required=True, help="Approved local image config SHA-256")
    parser.add_argument("--candidate", type=Path, required=True)
    parser.add_argument("--sha256", required=True, help="Digest fixed by the verifier before opening the artifact")
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--attempt", required=True)
    parser.add_argument("--seconds", type=int, default=5, choices=range(1, 31), metavar="1..30")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-zA-Z0-9._-]{1,80}", args.attempt):
        parser.error("invalid attempt identifier")
    if not re.fullmatch(r"sha256:[0-9a-f]{64}", args.sha256):
        parser.error("invalid candidate SHA-256")
    signal.signal(signal.SIGTERM, cancel_on_signal)
    try:
        candidate = read_bounded(args.candidate, MAX_MODULE_BYTES)
        input_data = decode(read_bounded(args.input, MAX_INPUT_BYTES))
        receipt = evaluate(args.image, candidate, args.sha256, input_data, args.attempt, args.seconds)
        print(json.dumps(receipt, allow_nan=False, separators=(",", ":")))
        return 0
    except KeyboardInterrupt:
        failure = "cancelled"
    except RunFailure as error:
        failure = str(error)
    except subprocess.TimeoutExpired:
        failure = "docker-control-timeout"
    except (ValueError, UnicodeError, RecursionError):
        failure = "invalid-json"
    except OSError:
        failure = "io-failure"
    print(json.dumps({"attempt": args.attempt, "failure": failure}))
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
