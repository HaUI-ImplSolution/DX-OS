# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
"""Measures how well the configured language model authors models by conversation, on the samples of
authoring/eval/cases.json. It saves drafts, checks them and discards them; nothing is applied. It stops when the
service has no capacity left, since the samples that follow would fail the same way.

    python3 e2e/api/eval_authoring.py [--keep] [case ...]
Settings: DXOS_ENV_FILE, DXOS_BASE_URL, and a stack with AUTHORING_LLM_BASE_URL and AUTHORING_LLM_MODEL set. It signs
in with test accounts, so run it on a development stack only. A turn of every case calls the language model several
times, which a paid service charges for.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

import check_browser as browser
import kc

CASES = os.path.join(kc.REPO, "authoring", "eval", "cases.json")
REDIRECT = f"{kc.BASE}/"
CHAT = f"{kc.BASE}/authoring-api/v1/chat"


def signed_in():
    return browser.login_tokens("dxos-web", REDIRECT, "admin1")["access_token"]


def turn(messages, draft):
    """One turn: the last event of the stream and the tools used."""
    body = {"messages": messages, **({"draft": draft} if draft else {})}
    request = urllib.request.Request(CHAT, data=json.dumps(body).encode(), headers={
        "Authorization": f"Bearer {signed_in()}", "Content-Type": "application/json"})
    tools, last = [], None
    try:
        with urllib.request.urlopen(request, timeout=660) as response:
            for line in response:
                event = json.loads(line)
                if event["type"] == "step":
                    tools.append(event["tool"])
                elif event["type"] != "ping":
                    last = event
    except urllib.error.HTTPError as error:
        last = {"type": "error", **json.loads(error.read() or b"{}")}
    return last or {"type": "error", "errorCode": "no answer"}, tools


def problems_of(expect, draft, admin):
    """Why the outcome of a case is not the expected one; empty when it is."""
    if not expect["draft"]:
        return [] if draft is None else [f"saved draft #{draft} where none was expected"]
    if draft is None:
        return ["no draft was saved"]
    status, body = kc.api(admin, "GET", f"/model-drafts/{draft}/review")
    if status != 200:
        return [f"the review answers {status}"]
    review = body["data"]
    found = []
    facts = review.get("facts") or {}
    entities = facts.get("entities") or []
    if review.get("problems"):
        found.append(f"problems: {review['problems']}")
    if (review.get("plan") or {}).get("rejections"):
        found.append(f"the plan is refused: {review['plan']['rejections']}")
    if len(facts.get("roles") or []) < expect.get("roles", 0):
        found.append(f"fewer than {expect['roles']} roles")
    if len(entities) < expect.get("entities", 0):
        found.append(f"fewer than {expect['entities']} entities")
    if "process" in expect and bool(review.get("processes")) != expect["process"]:
        found.append("a process is " + ("missing" if expect["process"] else "not wanted"))
    if "choices" in expect and not any(len(field.get("options") or []) == expect["choices"]
                                       for entity in entities for field in entity["fields"]):
        found.append(f"no field with {expect['choices']} choices")
    if "model" in expect and review["draft"]["model"] != expect["model"]:
        found.append(f"the model is {review['draft']['model']}")
    if expect.get("nothing_removed") and review.get("removed"):
        found.append(f"removed: {review['removed']}")
    return found


def main():
    keep = "--keep" in sys.argv
    wanted = [name for name in sys.argv[1:] if name != "--keep"]
    with open(CASES, encoding="utf-8") as handle:
        cases = [case for case in json.load(handle) if not wanted or case["id"] in wanted]
    kc.ensure_client()
    kc.ensure_user("admin1", ["ADMIN"])
    request = urllib.request.Request(CHAT, headers={"Authorization": f"Bearer {signed_in()}"})
    with urllib.request.urlopen(request, timeout=30) as response:
        service = json.loads(response.read())["data"]
    if not service["enabled"]:
        sys.exit("No language model is configured: set AUTHORING_LLM_BASE_URL and AUTHORING_LLM_MODEL in deploy/.env.")
    print(f"model {service['model']} at {service['service']}")

    passed, ran = 0, 0
    for case in cases:
        admin = kc.token("admin1")
        if "requires" in case:
            running = [item["model"] for item in kc.api(admin, "GET", "/models")[1]["data"]]
            if case["requires"] not in running:
                print(f"SKIP {case['id']}: the model {case['requires']} is not applied")
                continue
        ran += 1
        started = time.time()
        messages, draft, tools, last = [], None, [], None
        for text in case["turns"]:
            messages.append({"role": "user", "content": text})
            last, used = turn(messages, draft)
            tools += used
            draft = (last.get("draft") or {}).get("id") or draft
            if last["type"] != "done":
                break
            messages.append({"role": "assistant", "content": last["reply"] or "Saved."})
        admin = kc.token("admin1")
        found = ([f"{last.get('errorCode')}: {last.get('message')}"] if last["type"] != "done"
                 else problems_of(case["expect"], draft, admin))
        passed += not found
        print(f"{'PASS' if not found else 'FAIL'} {case['id']} {time.time() - started:.0f}s, {len(tools)} tool calls"
              + (f": {'; '.join(found)}" if found else ""))
        if last["type"] == "done" and (found or keep):
            print("     reply: " + " ".join(last["reply"].split())[:400])
        if draft and not keep:
            kc.api(admin, "DELETE", f"/model-drafts/{draft}")
        if last.get("errorCode") == "ERR_LLM_BUSY":
            print("Stopped: the service of the language model has no capacity left.")
            break
    print(f"\n{passed}/{ran} passed")
    sys.exit(0 if passed == ran else 1)


if __name__ == "__main__":
    main()
