# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
"""Checks of the model drafts: saving a model file, reading it and applying it by the API and by
dxos, and what keeps a draft from being applied. They use a model of their own.

    python3 e2e/api/check_drafts.py
Settings: DXOS_ENV_FILE, DXOS_BASE_URL; dxos is the one beside the env file.
"""
import os
import subprocess
import sys
import time

import check_api as rt
import kc

DXOS = os.path.join(os.path.dirname(kc.ENV_FILE), "dxos")
MODEL = """format: 1
name: {name}
roles:
  - name: KEEPER
entities:
  item:
    label: Item
    fields:
      title: {{type: text, required: true}}
{fields}    access: {{KEEPER: all}}
"""
NOTE = "      note: {type: text}\n"
PLACE = "      place: {type: text}\n"


def reason(answer):
    status, body = answer
    data = body.get("data") if isinstance(body, dict) else None
    return status, data.get("reason") if isinstance(data, dict) else None


def dxos(*args):
    done = subprocess.run([DXOS, "model", "draft", *args], cwd=kc.REPO, capture_output=True, text=True, timeout=120)
    return done.returncode, done.stdout + done.stderr


def main():
    kc.ensure_client()
    kc.ensure_user("admin1", ["ADMIN"])
    kc.ensure_user("req1", [])
    admin = kc.token("admin1")
    name = f"dr{int(time.time())}"
    first = MODEL.format(name=name, fields="")
    second = MODEL.format(name=name, fields=NOTE)
    third = MODEL.format(name=name, fields=PLACE)

    def save(content, **more):
        return kc.api(admin, "POST", "/model-drafts", dict(more, content=content))

    def read(draft):
        return kc.api(admin, "GET", f"/model-drafts/{draft}")[1]["data"]

    def apply(draft, revision, accept=""):
        return kc.api(admin, "POST", f"/model-drafts/{draft}/apply?revision={revision}{accept}")

    status, body = save("format: 1\nname: " + name + "\nentities:\n  item: [\n")
    problems = body.get("data") if isinstance(body, dict) else None
    rt.check("T16-04 a file with a syntax error is answered by line and column",
             status == 400 and body["errorCode"] == "ERR_MODEL_INVALID" and problems and problems[0].startswith("line "),
             f"{status} {body}")
    status, body = kc.api(admin, "GET", f"/model-drafts?model={name}")
    rt.check("T16-04 and nothing is saved", status == 200 and body["data"]["totalElements"] == 0, f"{status} {body}")

    status, body = save(first, source="agent", request="a list of items")
    draft = body["data"]
    rt.check("T16-03 a draft of a new model is saved",
             status == 200 and draft["model"] == name and draft["baseVersion"] == 0 and draft["source"] == "agent"
             and draft["status"] == "open" and not draft["stale"], f"{status} {draft}")
    rt.check("T16-03 it is read back with its content", read(draft["id"])["content"] == first)
    status, body = kc.api(admin, "GET", "/models")
    rt.check("T16-03 saving it applies nothing", name not in [m["model"] for m in body["data"]])

    user = kc.token("req1")
    refused = [kc.api(user, method, path, payload)[0] for method, path, payload in (
        ("GET", "/model-drafts", None), ("POST", "/model-drafts", {"content": first}),
        ("GET", f"/model-drafts/{draft['id']}", None), ("DELETE", f"/model-drafts/{draft['id']}", None),
        ("GET", f"/model-drafts/{draft['id']}/review", None),
        ("PUT", f"/model-drafts/{draft['id']}/ai-review", {}),
        ("POST", f"/model-drafts/{draft['id']}/apply?revision=1", None))]
    rt.check("T16-04 a user without ADMIN is refused every draft call", refused == [403] * 7, str(refused))

    def keep_review(saved, compared, findings=()):
        return kc.api(admin, "PUT", f"/model-drafts/{saved}/ai-review",
                      {"revision": 1, "comparedWith": compared, "reviewer": "check", "findings": list(findings)})

    def reviewed(saved):
        return kc.api(admin, "GET", f"/model-drafts/{saved}/review")[1]["data"]["aiReview"]

    keep_review(draft["id"], 0)
    status, body = apply(draft["id"], 1)
    done = read(draft["id"])
    rt.check("T16-03 applying the draft runs the model",
             status == 200 and body["data"]["version"] == 1 and done["status"] == "applied" and done["appliedVersion"] == 1,
             f"{status} {body} {done['status']}")
    rt.check("T16-13 an applied draft keeps the review it was applied with", reviewed(draft["id"])["current"])
    rt.check("T16-04 an applied draft is not applied again", reason(apply(draft["id"], 1)) == (409, "DRAFT_CLOSED"))
    status, body = kc.api(admin, "GET", "/audit-logs?action=MODEL_DRAFT_APPLIED&size=50")
    rt.check("T16-03 the apply of a draft is in the audit log",
             status == 200 and any(e["targetId"] == str(draft["id"]) for e in body["data"]["items"]), f"{status}")

    older = save(second)[1]["data"]
    newer = save(third)[1]["data"]
    keep_review(older["id"], 1)
    before = reviewed(older["id"])["current"]
    status, body = apply(newer["id"], 1)
    rt.check("T16-03 a change of a running model is applied from its draft", status == 200 and body["data"]["version"] == 2,
             f"{status} {body}")
    rt.check("T16-04 the other draft of the earlier version is marked out of date", read(older["id"])["stale"])
    rt.check("T16-13 its review is out of date once the running version changes",
             before and not reviewed(older["id"])["current"])
    rt.check("T16-04 and is refused", reason(apply(older["id"], 1)) == (409, "DRAFT_STALE"))

    # Written again on the running version, it removes the field the other draft added.
    status, body = kc.api(admin, "PUT", f"/model-drafts/{older['id']}", {"content": second, "base": 2, "revision": 1})
    rt.check("T16-03 a draft is written again on the running version",
             status == 200 and body["data"]["revision"] == 2 and not body["data"]["stale"], f"{status} {body}")
    rt.check("T16-04 the revision read before the change is not applied",
             reason(apply(older["id"], 1)) == (409, "DRAFT_CHANGED"))
    status, body = kc.api(admin, "GET", f"/model-drafts/{older['id']}/review")
    seen = body["data"] if status == 200 else {}
    rt.check("T16-05 the review lists the dropped field, the plan, the facts and the running version with its facts",
             status == 200 and [(r["kind"], r["name"], r["losesData"]) for r in seen["removed"]] == [("FIELD", "place", True)]
             and seen["plan"]["level"] == "LOSS" and seen["previous"]["version"] == 2
             and [f["name"] for f in seen["previous"]["facts"]["entities"][0]["fields"]] == ["title", "place"]
             and [f["name"] for f in seen["facts"]["entities"][0]["fields"]] == ["title", "note"], f"{status} {body}")

    status, body = apply(older["id"], 2)
    rt.check("T16-04 a change that loses data is not applied without accept=LOSS, and the draft stays open",
             status == 409 and read(older["id"])["status"] == "open", f"{status} {body}")

    code, out = dxos("list")
    rt.check("T16-03 dxos lists the open draft", code == 0 and f"{older['id']}  {name}  open" in out, out[-300:])
    code, out = dxos("show", str(older["id"]))
    rt.check("T16-03 dxos shows its content, its plan and the command that applies it",
             code == 0 and "note: {type: text}" in out and "Level: LOSS" in out
             and f"dxos model draft apply {older['id']} --revision 2 --accept LOSS" in out, out[-600:])
    code, out = dxos("apply", str(older["id"]), "--revision", "2")
    rt.check("T16-04 dxos does not raise the level on its own", code == 1 and "accept=LOSS" in out, out[-300:])
    code, out = dxos("apply", str(older["id"]), "--revision", "2", "--accept", "LOSS")
    rt.check("T16-03 dxos applies the draft", code == 0 and f"Applied model {name}: version 3" in out
             and read(older["id"])["status"] == "applied", out[-300:])

    last = save(third)[1]["data"]
    warning = {"kind": "request", "entity": "item", "message": "The note is not there"}
    rt.check("T16-13 a draft that nobody had reviewed has no warnings", reviewed(last["id"]) is None)
    status, body = keep_review(last["id"], last["currentVersion"], [warning])
    kept = reviewed(last["id"])
    rt.check("T16-13 the warnings of a review are kept with the draft",
             status == 200 and kept["current"] and kept["findings"] == [warning], f"{status} {body} {kept}")
    kc.api(admin, "PUT", f"/model-drafts/{last['id']}", {"content": third, "request": "a note", "revision": 1})
    rt.check("T16-13 they are out of date once the draft changes", reviewed(last["id"])["current"] is False)
    rt.check("T16-13 a review of the earlier revision is not kept",
             reason(keep_review(last["id"], last["currentVersion"])) == (409, "DRAFT_CHANGED"))
    status, body = kc.api(admin, "DELETE", f"/model-drafts/{last['id']}")
    rt.check("T16-03 a draft is discarded and kept",
             status == 200 and body["data"]["status"] == "discarded" and read(last["id"])["content"] == third, f"{status} {body}")
    rt.check("T16-04 a discarded draft is not applied", reason(apply(last["id"], 1)) == (409, "DRAFT_CLOSED"))

    failed = [case for case, ok in rt.results if not ok]
    print(f"\n{len(rt.results) - len(failed)}/{len(rt.results)} passed", failed)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
