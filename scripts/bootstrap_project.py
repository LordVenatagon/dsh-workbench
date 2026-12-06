#!/usr/bin/env python3
"""Preview or provision the private DSH Workbench Projects v2 reference environment."""
import argparse
from collections import Counter
from datetime import date
import json
import os
import shutil
import subprocess
import time
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

OWNER = "LordVenatagon"
REPO = f"{OWNER}/dsh-workbench"
BASE = f"/repos/{REPO}"
TITLE = "DSH Workbench Development"
PROJECT = "id number title url public closed viewerCanUpdate owner { ... on User { login } }"
FIELD = """... on ProjectV2FieldCommon { id name dataType }
           ... on ProjectV2SingleSelectField { options { id name } }"""
FIELDS = {
    "Business Type": "Requirement Task Defect Research".split(),
    "Stage": "Intake Analysis Design Review Planning Development Verification Delivery Acceptance".split(),
    "Execution": ["Proposed", "Ready", "In Progress", "Blocked", "Review Ready", "Accepted", "Superseded"],
    "Health": ["Normal", "At Risk", "Blocked", "Unknown"],
    "Priority": "P0 P1 P2 P3".split(),
    "Module": "Governance Adapter Core UI Skill Agent".split(),
    "Executor": "Human ChatGPT Codex DSH Multiple".split(),
    **dict.fromkeys(("Planned Start", "Planned End", "Actual Start", "Actual End"), "DATE"),
}
SEEDS = {
    1: ("WB-REQ-001", {"Business Type": "Requirement", "Module": "Governance"}),
    2: ("WB-REQ-002", {"Business Type": "Requirement", "Module": "Adapter"}),
    3: ("WB-TASK-001", {"Business Type": "Task", "Stage": "Development", "Execution": "In Progress", "Module": "Governance", "Executor": "Codex"}),
    4: ("WB-TASK-002", {"Business Type": "Task", "Stage": "Development", "Execution": "In Progress", "Module": "Adapter", "Executor": "Codex"}),
    5: ("WB-TASK-003", {"Business Type": "Task", "Execution": "Proposed", "Module": "Adapter"}),
}
PARENTS = ((1, 3), (1, 5), (2, 4))
DEPENDENCIES = ((5, 3), (5, 4))
ACTIVE = "-execution:Accepted,Superseded"
VIEWS = {
    "Requirements": ("TABLE_LAYOUT", f'business-type:Requirement {ACTIVE}', ("Title", "Stage", "Execution", "Health", "Priority", "Planned Start", "Planned End", "Actual Start", "Actual End", "Assignees", "Milestone")),
    "Execution": ("BOARD_LAYOUT", f'business-type:Task,Defect {ACTIVE}', ("Title", "Execution", "Stage", "Health", "Priority", "Module", "Assignees")),
    "Roadmap": ("ROADMAP_LAYOUT", f'business-type:Requirement {ACTIVE}', ("Title", "Planned Start", "Planned End", "Stage", "Execution")),
    "Agent Queue": ("TABLE_LAYOUT", 'executor:ChatGPT,Codex,DSH,Multiple execution:Ready,"In Progress",Blocked,"Review Ready"', ("Title", "Executor", "Execution", "Stage", "Health", "Priority")),
    "Acceptance": ("TABLE_LAYOUT", 'execution:"Review Ready",Accepted', ("Title", "Execution", "Stage", "Health", "Actual End")),
    "Attention": ("TABLE_LAYOUT", f"label:attention {ACTIVE}", ("Title", "Health", "Execution", "Stage", "Priority", "Labels")),
}
ATTENTION = {"name": "attention", "color": "b60205", "description": "Recorded blocker, risk, exception, or decision needed"}


class ApiError(RuntimeError):
    def __init__(self, operation, status, kinds=()):
        self.status = status
        super().__init__(f"{operation}: {status}" + (f" ({', '.join(kinds)})" if kinds else ""))


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


class GitHub:
    def __init__(self, token):
        self.headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "Content-Type": "application/json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "dsh-workbench-project-bootstrap",
        }
        self.opener = build_opener(NoRedirect())
        self.scopes = set()
        self.mutations = Counter()

    def request(self, path, body=None, *, read=True):
        req = Request(f"https://api.github.com{path}", headers=self.headers,
                      data=None if body is None else json.dumps(body).encode())
        for attempt in range(3 if read else 1):
            try:
                with self.opener.open(req, timeout=20) as response:
                    if path == "/user":
                        scopes = response.headers.get("X-OAuth-Scopes", "")
                        self.scopes = {s.strip() for s in scopes.split(",") if s.strip()}
                    return json.load(response)
            except HTTPError as error:
                if not read or error.code not in {429, 502, 503, 504} or attempt == 2:
                    raise ApiError(path, error.code) from None
                delay = error.headers.get("Retry-After", "")
                if delay and (not delay.isascii() or not delay.isdigit() or int(delay) > 10):
                    raise ApiError(path, error.code) from None
                time.sleep(max(attempt + 1, int(delay or "0")))
            except (URLError, TimeoutError, ConnectionError) as error:
                if not read or attempt == 2:
                    raise ApiError(path, type(error).__name__) from None
                time.sleep(attempt + 1)

    def get(self, path, *, missing_ok=False):
        try:
            return self.request(path)
        except ApiError as error:
            if missing_ok and error.status == 404:
                return None
            raise

    def post(self, path, body):
        result = self.request(path, body, read=False)
        self.mutations[path] += 1
        return result

    def graphql(self, query, variables=None, *, read=True):
        result = self.request("/graphql", {"query": query, "variables": variables or {}}, read=read)
        if result.get("errors") or not result.get("data"):
            classifications = {error.get("type") or error.get("extensions", {}).get("code") or "UNCLASSIFIED"
                               for error in result.get("errors", [])}
            raise ApiError("GraphQL", "rejected", sorted(classifications))
        return result["data"]

    def mutate(self, name, kind, data, selection):
        try:
            result = self.graphql(
                f"mutation($input:{kind}!){{ {name}(input:$input){{ {selection} }} }}",
                {"input": data}, read=False,
            )[name]
        except ApiError as error:
            raise RuntimeError(f"{name}: {error}") from None
        if not result:
            raise ApiError(name, "no mutation result")
        self.mutations[name] += 1
        return result

    def rest_pages(self, path):
        for page in range(1, 101):
            rows = self.get(f"{path}?per_page=100&page={page}")
            yield from rows
            if len(rows) < 100:
                return
        raise RuntimeError(f"Pagination safety limit reached at {path}")

    def graphql_pages(self, query, variables, *keys):
        cursor = None
        for _ in range(100):
            data = self.graphql(query, {**variables, "cursor": cursor})
            for key in keys:
                data = data[key]
            yield from data["nodes"]
            if not data["pageInfo"]["hasNextPage"]:
                return
            next_cursor = data["pageInfo"]["endCursor"]
            if not next_cursor or next_cursor == cursor:
                raise RuntimeError("Invalid GitHub pagination cursor")
            cursor = next_cursor
        raise RuntimeError("GraphQL pagination safety limit reached")


def credential():
    if os.environ.get("GH_TOKEN"):
        return os.environ["GH_TOKEN"]
    if shutil.which("gh"):
        process = subprocess.run(["gh", "auth", "token", "--hostname", "github.com"],
                                 capture_output=True, text=True, timeout=15)
        if process.returncode == 0 and process.stdout.strip():
            return process.stdout.strip()
    process = subprocess.run(
        ["git", "credential", "fill"], input=f"protocol=https\nhost=github.com\nusername={OWNER}\n\n",
        capture_output=True, text=True, timeout=15,
        env={**os.environ, "GIT_TERMINAL_PROMPT": "0", "GCM_INTERACTIVE": "never"},
    )
    for line in process.stdout.splitlines() if process.returncode == 0 else ():
        if line.startswith("password=") and line[9:]:
            return line[9:]
    raise RuntimeError("No non-interactive GitHub credential; see docs/SELF-HOSTING.md")


def verify_repository(api):
    user = api.get("/user")
    repo = api.get(BASE)
    if user["login"].casefold() != OWNER.casefold():
        raise RuntimeError("Wrong authenticated account")
    if repo["full_name"].casefold() != REPO.casefold() or repo["private"] is not True:
        raise RuntimeError("Unexpected repository or public visibility")
    if repo.get("permissions", {}).get("admin") is not True:
        raise RuntimeError("Repository admin permission was not verified")
    issues = {n: api.get(f"{BASE}/issues/{n}") for n in SEEDS}
    for number, issue in issues.items():
        marker = f"<!-- workbench-id: {SEEDS[number][0]} -->"
        if ("pull_request" in issue or issue.get("number") != number
                or marker not in (issue.get("body") or "")
                or issue["html_url"] != f"https://github.com/{REPO}/issues/{number}"):
            raise RuntimeError(f"Unexpected seed issue #{number}")
    return user, repo, issues


def read_until(read, ready, message):
    for delay in (0, 0.5, 1, 2, 3, 4):
        if delay:
            time.sleep(delay)
        value = read()
        if ready(value):
            return value
    raise RuntimeError(message)


def has_relation(api, path, issue_id):
    return any(item["id"] == issue_id for item in api.rest_pages(path))


def inspect_relations(api, issues, apply=False):
    # Check every parent and reverse dependency before changing any link.
    for parent, child in PARENTS:
        current = api.get(f"{BASE}/issues/{child}/parent", missing_ok=True)
        if current and current["id"] != issues[parent]["id"]:
            raise RuntimeError(f"Issue #{child} already has a different native parent")
    checks = []
    for parent, child in PARENTS:
        checks.append((f"{BASE}/issues/{parent}/sub_issues", issues[child]["id"],
                       {"sub_issue_id": issues[child]["id"], "replace_parent": False}, f"#{parent} -> #{child}"))
    for blocked, blocker in DEPENDENCIES:
        reverse = f"{BASE}/issues/{blocker}/dependencies/blocked_by"
        if has_relation(api, reverse, issues[blocked]["id"]):
            raise RuntimeError(f"Reverse dependency for #{blocked} -> #{blocker}")
        checks.append((f"{BASE}/issues/{blocked}/dependencies/blocked_by", issues[blocker]["id"],
                       {"issue_id": issues[blocker]["id"]}, f"#{blocked} blocked by #{blocker}"))
    result = {}
    for path, issue_id, payload, label in checks:
        found = has_relation(api, path, issue_id)
        if apply and not found:
            api.post(path, payload)
            found = read_until(lambda: has_relation(api, path, issue_id), bool,
                               f"Native link did not read back: {label}")
        result[label] = found
    return result


PAGE = "pageInfo { endCursor hasNextPage }"


def find_project(api, explicit_number):
    query = f"""query($cursor:String){{ viewer {{ projectsV2(first:100, after:$cursor) {{
        {PAGE} nodes {{ {PROJECT} }}
    }} }} }}"""
    projects = list(api.graphql_pages(query, {}, "viewer", "projectsV2"))
    matches = [p for p in projects if p["title"] == TITLE]
    if explicit_number is not None:
        matches = [p for p in matches if p["number"] == explicit_number]
        if not matches:
            raise RuntimeError("The specified project number does not identify the expected title")
    if len(matches) > 1:
        raise RuntimeError("Duplicate Project title; inspect and select --project-number")
    return matches[0] if matches else None


def project_pages(api, project_id, connection, fields):
    q = f"""query($id:ID!, $cursor:String){{ node(id:$id) {{ ... on ProjectV2 {{
        {connection}(first:50, after:$cursor) {{ {PAGE} nodes {{ {fields} }} }}
    }} }} }}"""
    return list(api.graphql_pages(q, {"id": project_id}, "node", connection))


def named(rows, key="name"):
    result = {}
    for row in rows:
        name = row[key]
        if name in result:
            raise RuntimeError(f"Ambiguous duplicate GitHub name: {name}")
        result[name] = row
    return result


def validate_fields(current):
    for name, spec in FIELDS.items():
        if name not in current:
            continue
        field = current[name]
        data_type = "SINGLE_SELECT" if isinstance(spec, list) else spec
        if field["dataType"] != data_type:
            raise RuntimeError(f"Incompatible field type: {name}")
        if isinstance(spec, list) and not set(spec) <= named(field["options"]).keys():
            raise RuntimeError(f"Missing field options: {name}")


def ensure_fields(api, project_id):
    current = named(project_pages(api, project_id, "fields", FIELD))
    validate_fields(current)
    for name, spec in FIELDS.items():
        if name in current:
            continue
        data = {"projectId": project_id, "name": name, "dataType": spec}
        if isinstance(spec, list):
            data["dataType"] = "SINGLE_SELECT"
            data["singleSelectOptions"] = [
                {"name": option, "color": color, "description": ""} for option, color in
                zip(spec, ["GRAY", "BLUE", "PURPLE", "ORANGE", "YELLOW", "GREEN", "RED", "PINK", "GRAY"])
            ]
        api.mutate("createProjectV2Field", "CreateProjectV2FieldInput", data,
                   "projectV2Field { ... on ProjectV2FieldCommon { id } }")
    current = read_until(lambda: named(project_pages(api, project_id, "fields", FIELD)),
                         lambda rows: FIELDS.keys() <= rows.keys(),
                         "A required Project field did not read back")
    validate_fields(current)
    return current


def issue_items(api, project_id):
    rows = project_pages(api, project_id, "items", "id isArchived content { ... on Issue { id } }")
    return named([{"issue": row["content"]["id"], **row} for row in rows
                  if row["content"] and row["content"].get("id")], key="issue")


def read_values(api, item_id, fields):
    aliases = " ".join(f"v{i}:fieldValueByName(name:{json.dumps(name)}) {{ __typename "
                       "... on ProjectV2ItemFieldSingleSelectValue { optionId name } "
                       "... on ProjectV2ItemFieldDateValue { date } }"
                       for i, name in enumerate(fields))
    query = f"query($id:ID!){{ node(id:$id){{ ... on ProjectV2Item {{ {aliases} }} }} }}"
    node = api.graphql(query, {"id": item_id})["node"]
    return {name: node[f"v{i}"] for i, name in enumerate(fields)}


def ensure_items(api, project_id, issues, fields, actual_start):
    expected = {issue["node_id"] for issue in issues.values()}
    items = issue_items(api, project_id)
    for number, issue in issues.items():
        issue_id = issue["node_id"]
        if issue_id in items and items[issue_id]["isArchived"]:
            raise RuntimeError(f"Issue #{number} is archived; preserve its state and resolve manually")
    for number, issue in issues.items():
        issue_id = issue["node_id"]
        if issue_id not in items:
            api.mutate("addProjectV2ItemById", "AddProjectV2ItemByIdInput",
                       {"projectId": project_id, "contentId": issue_id}, "item { id }")
    if not expected <= items.keys():
        items = read_until(lambda: issue_items(api, project_id), lambda rows: expected <= rows.keys(),
                           "Imported Project items did not read back")
    for number, issue in issues.items():
        item_id = items[issue["node_id"]]["id"]
        seeds = dict(SEEDS[number][1])
        if actual_start and number in (3, 4):
            seeds["Actual Start"] = actual_start
        for field, value in seeds.items():
            # Re-read the field immediately before its update. Projects exposes no CAS for this value.
            if read_values(api, item_id, [field])[field] is not None:
                continue
            spec = fields[field]
            desired = {"date": value} if spec["dataType"] == "DATE" else {
                "singleSelectOptionId": named(spec["options"])[value]["id"]
            }
            api.mutate("updateProjectV2ItemFieldValue", "UpdateProjectV2ItemFieldValueInput",
                       {"projectId": project_id, "itemId": item_id, "fieldId": spec["id"], "value": desired},
                       "projectV2Item { id }")
            value_key = "date" if "date" in desired else "name"
            read_until(lambda: read_values(api, item_id, [field])[field] or {},
                       lambda persisted: persisted.get(value_key) == value,
                       f"Field did not read back: #{number} / {field}")


def inspect_views(api, project_id):
    return named(project_pages(api, project_id, "views", "id number name layout filter"))


def ensure_views(api, project_id, fields):
    views = inspect_views(api, project_id)
    for name, (layout, query_filter, visible_fields) in VIEWS.items():
        view = views.get(name)
        if not view:
            data = {"projectId": project_id, "name": name, "layout": layout}
            if layout != "ROADMAP_LAYOUT":
                data["configuration"] = {"visibleFieldIds": [fields[n]["id"] for n in visible_fields if n in fields]}
            view = api.mutate("createProjectV2View", "CreateProjectV2ViewInput", data,
                              "projectV2View { id layout filter }")["projectV2View"]
        if view["layout"] != layout:
            raise RuntimeError(f"Unexpected layout in existing view: {name}; inspect manually")
        if not view.get("filter"):
            api.mutate("updateProjectV2View", "UpdateProjectV2ViewInput", {"viewId": view["id"], "filter": query_filter},
                       "projectV2View { id filter }")
    read_until(lambda: inspect_views(api, project_id), lambda rows: VIEWS.keys() <= rows.keys(),
               "A required Project view did not read back")


def report_project(api, project, repo, issues):
    project_id = project["id"]
    fields = named(project_pages(api, project_id, "fields", FIELD))
    validate_fields(fields)
    views = inspect_views(api, project_id)
    items = issue_items(api, project_id)
    fields_to_show = list(FIELDS)
    return {
        "project": project["url"],
        "private": project["public"] is False,
        "linked_repository": any(r["id"] == repo["node_id"]
                                 for r in project_pages(api, project_id, "repositories", "id")),
        "fields": {name: fields[name]["dataType"] for name in fields_to_show if name in fields},
        "items": {number: {name: (value.get("name") or value.get("date")) if value else None
                           for name, value in read_values(api, items[issue["node_id"]]["id"], fields_to_show).items()}
                  for number, issue in issues.items() if issue["node_id"] in items},
        "views": {name: {key: v[key] for key in ("number", "layout", "filter")} for name, v in views.items()},
        "workflows": project_pages(api, project_id, "workflows", "name enabled number"),
    }


def run(api, *, apply, project_number=None, actual_start=None, relations_only=False):
    user, repo, issues = verify_repository(api)
    if relations_only:
        return {"relations": inspect_relations(api, issues, apply), "mutations": dict(api.mutations)}
    if apply and api.scopes and "project" not in api.scopes:
        raise RuntimeError("OAuth credential lacks the project write scope")
    project = find_project(api, project_number)
    if project is None and apply:
        project = api.mutate("createProjectV2", "CreateProjectV2Input",
                             {"ownerId": user["node_id"], "title": TITLE}, f"projectV2 {{ {PROJECT} }}")["projectV2"]
    if project is None:
        return {"project": None, "relations": inspect_relations(api, issues), "mutations": {}}
    if (project["title"] != TITLE or project["public"] is not False or project["closed"] is not False
            or (project["owner"] or {}).get("login", "").casefold() != OWNER.casefold()):
        raise RuntimeError("Project must be open, private and owned by the expected account")
    if apply:
        if project["viewerCanUpdate"] is not True:
            raise RuntimeError("Project update permission could not be verified")
        relations = inspect_relations(api, issues)
        fields = ensure_fields(api, project["id"])
        if not any(r["id"] == repo["node_id"] for r in project_pages(api, project["id"], "repositories", "id")):
            api.mutate("linkProjectV2ToRepository", "LinkProjectV2ToRepositoryInput",
                       {"projectId": project["id"], "repositoryId": repo["node_id"]}, "repository { id }")
        ensure_items(api, project["id"], issues, fields, actual_start)
        relations = inspect_relations(api, issues, apply=True) if not all(relations.values()) else relations
        if api.get(f"{BASE}/labels/attention", missing_ok=True) is None:
            api.post(f"{BASE}/labels", ATTENTION)
        ensure_views(api, project["id"], fields)
    else:
        relations = inspect_relations(api, issues)
    report = report_project(api, project, repo, issues)
    if apply and (not report["linked_repository"] or set(report["items"]) != set(issues)):
        raise RuntimeError("Required repository link or seed issue items did not read back")
    return {**report, "relations": relations, "mutations": dict(api.mutations)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--apply", action="store_true")
    modes.add_argument("--inspect", action="store_true")
    parser.add_argument("--project-number", type=int)
    parser.add_argument("--actual-start", type=lambda value: date.fromisoformat(value).isoformat())
    parser.add_argument("--relations-only", action="store_true")
    args = parser.parse_args()
    if args.apply or args.inspect:
        try:
            result = run(GitHub(credential()), apply=args.apply, project_number=args.project_number,
                         actual_start=args.actual_start, relations_only=args.relations_only)
        except (RuntimeError, subprocess.TimeoutExpired) as error:
            parser.exit(1, f"{error}. Inspect current state before attempting further writes.\n")
    else:
        result = {"mode": "offline preview", "repository": REPO, "title": TITLE,
                  "fields": FIELDS, "seeds": SEEDS, "parents": PARENTS,
                  "dependencies": DEPENDENCIES, "views": VIEWS, "attention_label": ATTENTION}
    print(json.dumps(result, indent=2, ensure_ascii=True))


if __name__ == "__main__":
    main()
