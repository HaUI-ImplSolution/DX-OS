# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
"""Checks of changing the process of a model while records are open: the open records finish under
the rules they started with, new records take the new rules, and what applies at once reaches both.

Run on any stack that is up:
    python3 e2e/api/check_rules.py
"""
import sys

import check_api as rt
import kc

YAML = rt.YAML
ORDER = "/data/ruleprobe/order"
V1 = """format: 1
name: ruleprobe
roles:
  - {name: REQUESTER}
  - {name: AGENT, staff: true}
entities:
  order:
    label: Order
    fields:
      title: {type: text, required: true}
    access: {REQUESTER: own, AGENT: all}
    process: {family: approval, handler: AGENT, deadline: 48h}
"""
V2 = V1.replace(
    "process: {family: approval, handler: AGENT, deadline: 48h}",
    "process: {family: approval, handler: AGENT, deadline: 8h, states: {checked: {label: Checked}},"
    " actions: {check: {label: Check, from: [submitted], to: checked}, approve: {from: [checked]}}}",
)


def apply(admin, content, accept=None):
    status, body = kc.api(admin, "POST", "/models/plan", content, YAML)
    if status != 200:
        return status, body
    return kc.api(admin, "POST", f"/models/apply?base={body['data']['fromVersion']}" + (f"&accept={accept}" if accept else ""), content, YAML)


def create(token, title):
    return kc.api(token, "POST", ORDER, {"title": title})


def act(token, record, action):
    return kc.api(token, "POST", f"{ORDER}/{record}/actions/{action}", {})


def main():
    rt.wait_api()
    kc.ensure_client()
    kc.ensure_user("rules_admin", ["ADMIN"])
    admin = kc.token("rules_admin")
    kc.api(admin, "POST", "/models/ruleprobe/remove?confirm=ruleprobe")

    status, body = apply(admin, V1)
    rt.check("RULES-01 the first version applies", status == 200, f"{status} {body}")
    kc.ensure_user("rules_requester", ["ruleprobe/REQUESTER"])
    kc.ensure_user("rules_agent", ["ruleprobe/AGENT"])
    requester, agent = kc.token("rules_requester"), kc.token("rules_agent")

    status, body = create(requester, "old")
    old = body["data"]["id"]
    first = body["data"]["process_version"]
    rt.check("RULES-02 a record carries the version of its rules", status in (200, 201) and isinstance(first, int), str(body))

    status, plan = kc.api(admin, "POST", "/models/plan", V2, YAML)
    rt.check("RULES-03 the plan allows the change and counts the open record",
             status == 200 and plan["data"]["action"] != "rejected" and plan["data"]["openRecords"].get("order") == 1, str(plan)[:400])
    status, body = apply(admin, V2)
    rt.check("RULES-04 the new process applies while a record is open", status == 200, f"{status} {body}")

    status, body = kc.api(agent, "GET", f"{ORDER}/{old}")
    rt.check("RULES-05 the open record keeps its version", status == 200 and body["data"]["process_version"] == first, str(body))
    status, body = create(requester, "new")
    new = body["data"]["id"]
    rt.check("RULES-06 a new record takes the new version", status in (200, 201) and body["data"]["process_version"] > first, str(body))

    rt.check("RULES-07 the old record is approved at once, as its rules say", act(agent, old, "approve")[0] == 200)
    status, body = act(agent, new, "approve")
    rt.check("RULES-08 the new record must be checked first", status in (400, 403, 409), f"{status} {body}")
    rt.check("RULES-09 the new record is checked", act(agent, new, "check")[0] == 200)
    status, body = act(agent, new, "approve")
    rt.check("RULES-10 and then approved", status == 200 and body["data"]["status"] == "approved", str(body))

    status, body = kc.api(agent, "GET", "/meta/models/ruleprobe/entities/order")
    entity = body["data"] if status == 200 else {}
    rt.check("RULES-11 the metadata names the version of new records", isinstance(entity.get("processVersion"), int) and len(entity.get("processVersions", {})) == 1, str(entity)[:300])

    status, body = create(requester, "left open")
    left = body["data"]["id"]
    status, body = apply(admin, V1.replace("    process: {family: approval, handler: AGENT, deadline: 48h}\n", ""), "MIGRATION")
    rt.check("RULES-12 a record cannot lose its process while it is open", status == 409 and "DROP_PROCESS" in str(body), f"{status} {body}")
    act(agent, left, "check")
    act(agent, left, "approve")

    status, body = kc.api(admin, "GET", "/history/verify")
    rt.check("RULES-13 the history chain is intact", status == 200 and body["data"].get("intact", True) is True, str(body))
    kc.api(admin, "POST", "/models/ruleprobe/remove?confirm=ruleprobe")

    failed = [case for case, ok in rt.results if not ok]
    print(f"\n{len(rt.results) - len(failed)}/{len(rt.results)} passed", failed)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
