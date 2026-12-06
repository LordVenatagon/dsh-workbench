import contextlib
import io
import json
from unittest import TestCase, mock

from scripts import bootstrap_project as bootstrap


class BootstrapTests(TestCase):
    def test_offline_preview_does_not_resolve_credentials(self):
        output = io.StringIO()
        with mock.patch("sys.argv", ["bootstrap_project.py"]), mock.patch.object(
                bootstrap, "credential", side_effect=AssertionError("unexpected network")), contextlib.redirect_stdout(output):
            bootstrap.main()
        result = json.loads(output.getvalue())
        self.assertEqual(result["mode"], "offline preview")
        self.assertEqual(len(result["fields"]), 11)
        self.assertEqual(len(result["views"]), 6)

    def test_scope_failure_precedes_any_mutation(self):
        api = mock.Mock(scopes={"repo", "read:project"})
        with mock.patch.object(bootstrap, "verify_repository", return_value=({}, {}, {})):
            with self.assertRaisesRegex(RuntimeError, "project write scope"):
                bootstrap.run(api, apply=True)
        api.mutate.assert_not_called()
        api.post.assert_not_called()

    def test_delayed_readback_does_not_retry_a_write(self):
        read = mock.Mock(side_effect=[[], [], [3]])
        with mock.patch.object(bootstrap.time, "sleep"):
            self.assertEqual(bootstrap.read_until(read, bool, "not found"), [3])
        self.assertEqual(read.call_count, 3)

    def test_roadmap_creation_omits_incompatible_visible_field_config(self):
        api = mock.Mock()
        api.mutate.return_value = {"projectV2View": {"id": "road", "layout": "ROADMAP_LAYOUT", "filter": None}}
        spec = {"Roadmap": ("ROADMAP_LAYOUT", "business-type:Requirement", ("Title",))}
        with mock.patch.object(bootstrap, "VIEWS", spec), mock.patch.object(
                bootstrap, "inspect_views", side_effect=[{}, {"Roadmap": {}}]):
            bootstrap.ensure_views(api, "project", {"Title": {"id": "title"}})
        self.assertEqual(api.mutate.call_args_list[0].args[2],
                         {"projectId": "project", "name": "Roadmap", "layout": "ROADMAP_LAYOUT"})

    def test_validate_fields_rejects_mismatch_and_missing_options(self):
        for data in ({"dataType": "DATE"}, {"dataType": "SINGLE_SELECT", "options": []}):
            with self.subTest(data=data), self.assertRaises(RuntimeError):
                bootstrap.validate_fields({"Execution": data})
        field = {"dataType": "SINGLE_SELECT", "options": [
            {"name": option} for option in bootstrap.FIELDS["Execution"] + ["Manual extra"]
        ]}
        bootstrap.validate_fields({"Execution": field})

    def test_item_rerun_keeps_an_existing_value(self):
        api = mock.Mock()
        items = {"workbench-issue": {"id": "project-item", "isArchived": False}}
        issues = {3: {"node_id": "workbench-issue"}}
        with mock.patch.object(bootstrap, "issue_items", return_value=items), mock.patch.object(
                bootstrap, "read_values", side_effect=lambda _api, _id, fields: {fields[0]: {"name": "Manual"}}):
            bootstrap.ensure_items(api, "p", issues, {}, "2026-12-06")
        api.mutate.assert_not_called()

    def test_archived_issue_fails_before_any_item_add(self):
        api = mock.Mock()
        items = {"archived-issue": {"id": "project-item", "isArchived": True}}
        issues = {1: {"node_id": "absent"}, 3: {"node_id": "archived-issue"}}
        with mock.patch.object(bootstrap, "issue_items", return_value=items):
            with self.assertRaisesRegex(RuntimeError, "archived"):
                bootstrap.ensure_items(api, "p", issues, {}, None)
        api.mutate.assert_not_called()

    def test_conflicting_existing_parent_is_never_replaced(self):
        api = mock.Mock()
        api.get.return_value = {"id": 99}
        with self.assertRaisesRegex(RuntimeError, "different native parent"):
            bootstrap.inspect_relations(api, {1: {"id": 100}}, apply=True)
        api.post.assert_not_called()

    def test_relationships_resume_after_partial_failure(self):
        api = mock.Mock()
        api.get.return_value = None
        numbers = {i: {"id": i} for i in bootstrap.SEEDS}
        saved = {f"{bootstrap.BASE}/issues/1/sub_issues": [3]}
        api.rest_pages.side_effect = lambda path: ({"id": n} for n in saved.get(path, []))
        def persist(path, payload):
            saved.setdefault(path, []).append(payload.get("sub_issue_id") or payload["issue_id"])
        api.post.side_effect = persist
        first = bootstrap.inspect_relations(api, numbers, apply=True)
        self.assertTrue(all(first.values()))
        self.assertEqual(api.post.call_count, 4)
        api.post.reset_mock()
        self.assertEqual(first, bootstrap.inspect_relations(api, numbers, apply=True))
        api.post.assert_not_called()

    def test_ambiguous_project_title_requires_confirmed_number(self):
        api = mock.Mock()
        api.graphql_pages.return_value = [
            {"title": bootstrap.TITLE, "number": 7}, {"title": bootstrap.TITLE, "number": 8},
        ]
        with self.assertRaisesRegex(RuntimeError, "Duplicate"):
            bootstrap.find_project(api, None)
        self.assertEqual(bootstrap.find_project(api, 8)["number"], 8)
