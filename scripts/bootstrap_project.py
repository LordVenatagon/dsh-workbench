#!/usr/bin/env python3
"""Provision the private reference Project, without altering existing values.
Requires GitHub CLI authenticated as the owner. No dependencies beyond stdlib.
"""
import argparse
import json
import subprocess

OWNER = "LordVenatagon"
REPO = OWNER + "/dsh-workbench"
TITLE = "DSH Workbench Development"
FIELDS = {
    "Business Type": ["Requirement", "Task", "Defect", "Research"],
    "Stage": ["Intake", "Analysis", "Design", "Review", "Planning", "Development", "Verification", "Delivery", "Acceptance"],
    "Execution": ["Proposed", "Ready", "In Progress", "Blocked", "Review Ready", "Accepted", "Superseded"],
    "Health": ["Normal", "At Risk", "Blocked", "Unknown"],
    "Priority": ["P0", "P1", "P2", "P3"],
    "Module": ["Governance", "Adapter", "Core", "UI", "Skill", "Agent"],
    "Executor": ["Human", "ChatGPT", "Codex", "DSH", "Multiple"],
    "Planned Start": "DATE", "Planned End": "DATE",
    "Actual Start": "DATE", "Actual End": "DATE",
}
# Initial proposals, not fabricated execution evidence.
SEEDS = {
    1: ("WB-REQ-001", "Requirement", "Planning", "In Progress", "Governance", "Multiple"),
    2: ("WB-REQ-002", "Requirement", "Development", "Ready", "Adapter", "Multiple"),
    3: ("WB-TASK-001", "Task", "Development", "In Progress", "Governance", "ChatGPT"),
    4: ("WB-TASK-002", "Task", "Planning", "Ready", "Adapter", "Codex"),
    5: ("WB-TASK-003", "Task", "Intake", "Proposed", "Adapter", "Codex"),
}
PARENTS = [(1, 3), (2, 4), (1, 5)]
DEPENDENCIES = [(5, 3), (5, 4)]

def gh(*args, parse=True):
    result = subprocess.run(["gh", *map(str, args)], check=True,
                            stdout=subprocess.PIPE, text=True, encoding="utf-8")
    return json.loads(result.stdout) if parse and result.stdout.strip() else result.stdout

def project_cmd(command, number=None, *args, parse=True):
    return gh("project", command, *([number] if number is not None else []),
              "--owner", OWNER, *args, parse=parse)

def api(path, *args):
    return gh("api", path, *args)

def get_all(path):
    pages = api(path, "--paginate", "--slurp")
    return [item for page in pages for item in page]

def ensure_link(parent, child, ids):
    path = f"repos/{REPO}/issues/{parent}/sub_issues"
    if not any(x["id"] == ids[child] for x in get_all(path)):
        api(path, "--method", "POST", "-F", f"sub_issue_id={ids[child]}",
            "-F", "replace_parent=false")
    if not any(x["id"] == ids[child] for x in get_all(path)):
        raise RuntimeError("Parent relationship not verified")

def ensure_dependency(blocked, blocker, ids):
    path = f"repos/{REPO}/issues/{blocked}/dependencies/blocked_by"
    if not any(x["id"] == ids[blocker] for x in get_all(path)):
        api(path, "--method", "POST", "-F", f"issue_id={ids[blocker]}")
    if not any(x["id"] == ids[blocker] for x in get_all(path)):
        raise RuntimeError("Dependency not verified")

def existing_value(item_id, field):
    query = """query($id:ID!,$name:String!){
      node(id:$id){... on ProjectV2Item{
        fieldValueByName(name:$name){__typename}
      }}
    }"""
    result = gh("api", "graphql", "-f", "query="+query,
                "-f", "id="+item_id, "-f", "name="+field)
    return result["data"]["node"]["fieldValueByName"]

def run(apply, number):
    if not apply:
        print(json.dumps({"repository": REPO, "title": TITLE, "fields": FIELDS,
                          "seeds": SEEDS, "parents": PARENTS,
                          "dependencies": DEPENDENCIES}, indent=2))
        print("Preview only. Pass --apply after reviewing the plan.")
        return
    if api("user")["login"].lower() != OWNER.lower():
        raise RuntimeError("Wrong authenticated GitHub account")
    if api("repos/"+REPO)["private"] is not True:
        raise RuntimeError("Repository is not private")
    issues = {n: api(f"repos/{REPO}/issues/{n}") for n in SEEDS}
    for n, record in issues.items():
        if "pull_request" in record or f"<!-- workbench-id: {SEEDS[n][0]} -->" not in (record["body"] or ""):
            raise RuntimeError(f"Unexpected issue #{n}; refusing to write")
    if number is None:
        listing = project_cmd("list", None, "--closed", "--limit", "1000", "--format", "json")
        if listing.get("totalCount", 0) > len(listing["projects"]):
            raise RuntimeError("Project list incomplete; specify --project-number")
        found = [p for p in listing["projects"] if p["title"] == TITLE]
        if len(found) > 1:
            raise RuntimeError("Ambiguous project; specify --project-number")
        number = found[0]["number"] if found else project_cmd(
            "create", None, "--title", TITLE, "--format", "json")["number"]
    project = project_cmd("view", number, "--format", "json")
    if project["title"] != TITLE or project.get("public") is not False or project.get("closed") is not False:
        raise RuntimeError("Wrong, public, or closed Project; no issue content added")
    print("Project:", project["url"], flush=True)
    project_cmd("link", number, "--repo", REPO, parse=False)
    def fields():
        result = project_cmd("field-list", number, "--limit", "100", "--format", "json")
        if result.get("totalCount", 0) > len(result["fields"]):
            raise RuntimeError("Incomplete field list")
        return {f["name"]: f for f in result["fields"]}
    current = fields()
    for name, spec in FIELDS.items():
        datatype = "SINGLE_SELECT" if isinstance(spec, list) else spec
        if name not in current:
            opts = ["--single-select-options", ",".join(spec)] if isinstance(spec, list) else []
            project_cmd("field-create", number, "--name", name, "--data-type", datatype,
                        *opts, "--format", "json")
    current = fields()
    for name, spec in FIELDS.items():
        f = current[name]
        expected = "SINGLE_SELECT" if isinstance(spec, list) else spec
        if f.get("dataType") != expected:
            raise RuntimeError(f"Incompatible field: {name}")
        if isinstance(spec, list) and not set(spec) <= {o["name"] for o in f["options"]}:
            raise RuntimeError(f"Missing field options: {name}")
    listing = project_cmd("item-list", number, "--limit", "1000", "--format", "json")
    if listing.get("totalCount", 0) > len(listing["items"]):
        raise RuntimeError("Incomplete item list")
    items = {i.get("content", {}).get("url"): i for i in listing["items"] if i.get("content")}
    for n, seed in SEEDS.items():
        url = issues[n]["html_url"]
        item = items.get(url)
        if item is None:
            item = project_cmd("item-add", number, "--url", url, "--format", "json")
        for name, value in zip(("Business Type","Stage","Execution","Module","Executor"), seed[1:]):
            if existing_value(item["id"], name) is not None:
                continue  # Preserve any existing human-set value.
            f = current[name]
            option = next(o["id"] for o in f["options"] if o["name"] == value)
            project_cmd("item-edit", None, "--id", item["id"], "--project-id", project["id"],
                        "--field-id", f["id"], "--single-select-option-id", option)
            if existing_value(item["id"], name) is None:
                raise RuntimeError(f"Missing persisted field {name} on #{n}")
    ids = {n: record["id"] for n, record in issues.items()}
    for p, c in PARENTS:
        ensure_link(p, c, ids)
    for b, p in DEPENDENCIES:
        ensure_dependency(b, p, ids)
    print("Seed items, fields and relations provisioned. Complete UI/workflow checks in docs/SELF-HOSTING.md.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--project-number", type=int)
    args = parser.parse_args()
    run(args.apply, args.project_number)
