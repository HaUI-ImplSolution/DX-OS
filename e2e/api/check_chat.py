# SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
# SPDX-License-Identifier: Apache-2.0
"""Checks of the chat of the console: the web app reaches model authoring with its own session, and the chat is offered
only when a language model is configured.

    python3 e2e/api/check_chat.py
Settings: DXOS_ENV_FILE, DXOS_BASE_URL. The gateway address of the env file must be the one of DXOS_BASE_URL.
No language model is called.
"""
import sys
import time

import check_agent as agent
import check_api as rt
import check_browser as browser
import kc

REDIRECT = f"{kc.BASE}/"
CHAT = f"{kc.BASE}/authoring-api/v1/chat"
REVIEW = f"{kc.BASE}/authoring-api/v1/drafts/1/review"
MESSAGE = {"messages": [{"role": "user", "content": "a list of items"}]}


def call(token, url, body=None):
    return agent.send(url, body, {"Authorization": f"Bearer {token}", "Content-Type": "application/json"})


def main():
    kc.ensure_client()
    kc.ensure_user("admin1", ["ADMIN"])
    kc.ensure_user("req1", [])
    # The audience of the web client is set by a job that ends after the backend answers.
    for _ in range(60):
        web = agent.client_of("dxos-web")
        if "dxos-authoring-audience" in [mapper["name"] for mapper in web.get("protocolMappers", [])]:
            break
        time.sleep(5)
    token = browser.login_tokens("dxos-web", REDIRECT, "admin1")["access_token"]
    audience = agent.claims(token)["aud"]
    rt.check("T16-12 the token of the web app names model authoring and the core",
             agent.SERVICE in audience and "dxos-api" in audience, str(audience))
    status, _ = kc.api(token, "GET", "/models")
    rt.check("T16-12 the core still takes the token of the web app", status == 200, str(status))
    status, _, text = call(token, f"{kc.BASE}/authoring-api/v1/me")
    rt.check("T16-12 model authoring reaches the core for the web app", status == 200 and '"console"' in text,
             f"{status} {text}"[:200])

    configured = bool(kc.ENV.get("AUTHORING_LLM_BASE_URL") and kc.ENV.get("AUTHORING_LLM_MODEL"))
    status, _, text = call(token, CHAT)
    rt.check("T16-12 the chat is offered only with a language model",
             status == 200 and f'"enabled":{"true" if configured else "false"}' in text, f"{status} {text}"[:200])
    key = kc.ENV.get("AUTHORING_LLM_API_KEY")
    rt.check("T16-12 the key of the language model is not shown", not key or key not in text)
    if not configured:
        status, _, text = call(token, CHAT, MESSAGE)
        rt.check("T16-12 without a language model a turn is refused", status == 503 and "ERR_CHAT_OFF" in text,
                 f"{status} {text}"[:200])
        status, _, text = call(token, REVIEW, {})
        rt.check("T16-13 without a language model a review is refused", status == 503 and "ERR_CHAT_OFF" in text,
                 f"{status} {text}"[:200])
    person = browser.login_tokens("dxos-web", REDIRECT, "req1")["access_token"]
    status, _, _ = call(person, CHAT)
    rt.check("T16-12 a person without ADMIN does not chat", status == 403, str(status))
    status, _, _ = call(person, REVIEW, {})
    rt.check("T16-13 a person without ADMIN does not ask for a review", status == 403, str(status))

    failed = [case for case, ok in rt.results if not ok]
    print(f"\n{len(rt.results) - len(failed)}/{len(rt.results)} passed", failed)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
