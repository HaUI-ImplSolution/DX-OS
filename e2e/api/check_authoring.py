# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
"""Checks of what the token of the model authoring service may call, with a token obtained the way
the service obtains it: standard token exchange of a token issued for it.

The two Keycloak clients the exchange needs are created for the run and removed afterwards; a client
that already exists is used as it is.

Run after check_users.py on the same stack, or alone on an empty stack:
    python3 e2e/api/check_authoring.py
"""
import base64
import json
import sys

import check_api as rt
import check_browser
import kc

SERVICE = "dxos-authoring"
AGENT = "dxos-check-agent"
TOKEN_URL = f"{kc.BASE}/realms/dxos/protocol/openid-connect/token"
NOTES = "backend/dx-engine/src/main/resources/templates/notes.yaml"


def audience(name, value):
    return {"name": name, "protocol": "openid-connect", "protocolMapper": "oidc-audience-mapper",
            "config": {"included.custom.audience": value, "access.token.claim": "true",
                       "id.token.claim": "false"}}


def ensure(client_id, representation):
    status, found = kc.kc("GET", f"/clients?clientId={client_id}")
    if found:
        return found[0]["id"], False
    status, _ = kc.kc("POST", "/clients", dict(representation, clientId=client_id, protocol="openid-connect"))
    assert status == 201, (client_id, status)
    status, found = kc.kc("GET", f"/clients?clientId={client_id}")
    return found[0]["id"], True


def exchanged_token(user, created):
    uuid, new = ensure(SERVICE, {
        "publicClient": False, "standardFlowEnabled": False, "directAccessGrantsEnabled": False,
        "fullScopeAllowed": False, "attributes": {"standard.token.exchange.enabled": "true"},
        "protocolMappers": [audience("dxos-api-audience", "dxos-api")]})
    if new:
        created.append(uuid)
        status, role = kc.kc("GET", "/roles/ADMIN")
        status, _ = kc.kc("POST", f"/clients/{uuid}/scope-mappings/realm", [role])
        assert status == 204, status
    agent, new = ensure(AGENT, {
        "publicClient": True, "standardFlowEnabled": False, "directAccessGrantsEnabled": True,
        "protocolMappers": [audience("authoring-audience", SERVICE)]})
    if new:
        created.append(agent)
    status, secret = kc.kc("GET", f"/clients/{uuid}/client-secret")
    subject = kc.login(TOKEN_URL, {"grant_type": "password", "client_id": AGENT,
                                   "username": user, "password": "Test1234!"})
    return kc.login(TOKEN_URL, {
        "grant_type": "urn:ietf:params:oauth:grant-type:token-exchange",
        "client_id": SERVICE, "client_secret": secret["value"], "subject_token": subject,
        "subject_token_type": "urn:ietf:params:oauth:token-type:access_token"})


def claims(token):
    payload = token.split(".")[1]
    return json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))


def authoring_calls(notes):
    return [("GET", "/models", None), ("GET", "/models/schema", None), ("GET", "/models/families", None),
            ("GET", "/models/templates", None), ("GET", "/models/notes/versions", None),
            ("GET", "/models/notes/versions/1", None), ("POST", "/models/plan", notes),
            ("POST", "/models/merge", notes), ("POST", "/models/diagram", notes),
            ("GET", "/model-drafts", None)]


# Rollback, resume and abandon name a model that does not exist, so a token that is let through
# changes nothing.
def other_calls(notes):
    return [("POST", "/models/apply", notes), ("POST", "/models/zz_none/rollback", None),
            ("POST", "/models/zz_none/rollback/plan", None), ("POST", "/models/zz_none/resume", None),
            ("POST", "/models/zz_none/abandon", None), ("GET", "/models/notes/runs", None),
            ("GET", "/models/notes/data-catalog", None), ("GET", "/data/notes/note", None),
            ("POST", "/data/notes/note", {"title": "x"}), ("GET", "/users", None),
            ("POST", "/users", {"username": "zz_authoring"}), ("GET", "/audit-logs", None),
            ("POST", "/model-drafts/0/apply?revision=1", None),
            ("GET", "/meta/models", None)]


def run(token, calls):
    answers = {}
    for method, path, body in calls:
        kind = rt.YAML if isinstance(body, str) else None
        answers[f"{method} {path}"] = kc.api(token, method, path, body, kind)
    return answers


def refused(answer):
    status, body = answer
    return status == 403 and isinstance(body, dict) and body.get("errorCode") == "ERR_FORBIDDEN"


def main():
    kc.ensure_client()
    kc.ensure_user("admin1", ["ADMIN"])
    admin = kc.token("admin1")
    notes = rt.read(NOTES)
    status, body = kc.api(admin, "GET", "/models")
    if "notes" not in [m["model"] for m in body["data"]]:
        status, body = kc.api(admin, "POST", "/models/apply", notes, rt.YAML)
        assert status == 200, (status, body)

    created = []
    try:
        token = exchanged_token("admin1", created)
        held = claims(token)
        rt.check("T16-01 the exchanged token is of the authoring client and still holds ADMIN",
                 held.get("azp") == SERVICE and "ADMIN" in held.get("realm_access", {}).get("roles", []),
                 f"{held.get('azp')} {held.get('realm_access')}")

        versions = kc.api(admin, "GET", "/models/notes/versions")[1]["data"]
        wrong = {call: status for call, (status, _) in run(token, other_calls(notes)).items()
                 if not refused((status, _))}
        rt.check("T16-01 apply, rollback, resume, abandon, records, users and audit answer 403", not wrong, str(wrong))
        rt.check("T16-01 and the model keeps its versions",
                 kc.api(admin, "GET", "/models/notes/versions")[1]["data"] == versions)

        status, body = kc.api(admin, "GET", "/audit-logs?action=ACCESS_DENIED&size=200")
        logged = [e for e in body["data"]["items"]
                  if e.get("clientId") == SERVICE and e.get("path") == "/api/v1/models/apply"]
        rt.check("T16-01 the refused apply is in the audit log", status == 200 and bool(logged), f"{status}")

        answers = run(token, authoring_calls(notes))
        wrong = {call: status for call, (status, _) in answers.items() if status != 200}
        rt.check("T16-01 the same token reads and checks model files", not wrong, str(wrong))

        status, body = kc.api(token, "POST", "/model-drafts", {"content": notes, "source": "agent"})
        draft = body["data"]["id"] if status == 200 else 0
        kept = [status, kc.api(token, "GET", f"/model-drafts/{draft}")[0],
                kc.api(token, "PUT", f"/model-drafts/{draft}", {"content": notes, "revision": 1})[0]]
        applying = kc.api(token, "POST", f"/model-drafts/{draft}/apply?revision=2")
        discarding = kc.api(token, "DELETE", f"/model-drafts/{draft}")
        rt.check("T16-01 the same token saves, reads and changes a draft", kept == [200] * 3, str(kept))
        rt.check("T16-01 and can neither apply nor discard it", refused(applying) and refused(discarding),
                 f"{applying} {discarding}")
        kc.api(admin, "DELETE", f"/model-drafts/{draft}")

        # Core mode runs no assistant.
        assistant = f"{kc.BASE}/assistant-api/v1/me"
        if kc.ENV.get("DXOS_MODE", "full") != "core":
            status, body = kc.http("GET", assistant, headers={"Authorization": f"Bearer {token}"})
            rt.check("T16-01 the assistant turns the same token away", refused((status, body)), f"{status} {body}")

        # The browser sign-in of the web app, and the service account of the command line tool.
        web = check_browser.authorization_code("dxos-web", f"{kc.BASE}/", "admin1")
        cli = kc.login(TOKEN_URL, {"grant_type": "client_credentials", "client_id": "dxos-cli",
                                   "client_secret": kc.ENV["DXOS_CLI_SECRET"]})
        for name, other in (("web", web), ("command line", cli)):
            answers = run(other, authoring_calls(notes) + other_calls(notes))
            wrong = {call: status for call, (status, _) in answers.items() if status in (401, 403)
                     and call not in ("GET /data/notes/note", "POST /data/notes/note")}
            rt.check(f"T16-02 the {name} token of an administrator is not limited", not wrong, str(wrong))
            rt.check(f"T16-02 the {name} token applies a model",
                     answers["POST /models/apply"][0] == 200, str(answers["POST /models/apply"]))
        if kc.ENV.get("DXOS_MODE", "full") != "core":
            status, body = kc.http("GET", assistant, headers={"Authorization": f"Bearer {web}"})
            rt.check("T16-02 the assistant still answers the web token", status == 200, f"{status} {body}")
    finally:
        for uuid in created:
            kc.kc("DELETE", f"/clients/{uuid}")

    failed = [case for case, ok in rt.results if not ok]
    print(f"\n{len(rt.results) - len(failed)}/{len(rt.results)} passed", failed)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
