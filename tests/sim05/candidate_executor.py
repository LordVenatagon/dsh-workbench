"""Public regression for the offline Validator VM. Run with its Docker operator."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time


def main():
    runner, image, artifact = sys.argv[1:]
    digest = "sha256:" + hashlib.sha256(Path(artifact).read_bytes()).hexdigest()
    env = {**os.environ, "DSH_SIM05_HOST_PROBE": "synthetic secret"}
    results = {}
    with tempfile.TemporaryDirectory(prefix="sim05-test-") as temp:
        input_path = Path(temp) / "input.json"

        def command(mode, seconds=5, artifact_digest=digest):
            input_path.write_text(json.dumps({"mode": mode, "rows": [{"externalId": "public-1"}]}))
            return [sys.executable, runner, "--candidate", artifact, "--sha256", artifact_digest,
                    "--image", image, "--input", str(input_path), "--attempt", mode, "--seconds", str(seconds)]

        def check(mode, failure=None, seconds=5, artifact_digest=digest):
            started = time.monotonic()
            execution = subprocess.run(command(mode, seconds, artifact_digest), env=env,
                                       capture_output=True, text=True, timeout=40)
            receipt = json.loads(execution.stdout)
            if failure is None:
                assert execution.returncode == 0, receipt
                assert receipt["candidate"] == digest, receipt
            else:
                assert execution.returncode == 1 and receipt.get("failure") == failure, receipt
            assert receipt["attempt"] == mode, receipt
            results[mode] = {"ms": round(1000 * (time.monotonic() - started)), "outcome": failure or "ok"}
            return receipt.get("value")

        assert check("normal") == [{"key": "public-1"}]
        permissions = check("permissions")
        assert permissions and all(permissions.values()), permissions
        assert check("pid") == {"limited": True}
        check("output", "output-budget")
        check("cpu", "deadline", seconds=1)
        check("memory", "memory-budget")
        check("exception", "runtime-failure")
        check("stale", "invalid-response")
        check("mismatch", "candidate-integrity", artifact_digest="sha256:" + "0" * 64)

        running = lambda: subprocess.check_output(
            ["docker", "--host", "unix:///var/run/docker.sock", "ps", "-q",
             "--filter", "label=org.dsh.sim05=executor"], text=True,
        ).strip()
        started = time.monotonic()
        with subprocess.Popen(command("cpu", 15), env=env, stdout=subprocess.PIPE, text=True) as proc:
            for _ in range(100):
                if running():
                    break
                time.sleep(0.025)
            else:
                raise AssertionError("cancellation did not reach a running candidate")
            proc.terminate()
            receipt = json.loads(proc.communicate(timeout=12)[0])
            assert receipt == {"attempt": "cpu", "failure": "cancelled"}, receipt
        assert not running(), "candidate still running after cancellation"
        assert not subprocess.check_output(
            ["docker", "ps", "-aq", "--filter", "label=org.dsh.sim05=executor"], text=True,
        ).strip(), "runner left candidate containers behind"
        results["cancel"] = {"ms": round(1000 * (time.monotonic() - started)), "outcome": "cancelled"}
        assert check("recovery") == [{"key": "public-1"}]
    print(json.dumps({"candidate": digest, "cases": results}, sort_keys=True))


if __name__ == "__main__":
    main()
