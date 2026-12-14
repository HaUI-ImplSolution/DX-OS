# Integrating your application with DX-OS

You already have your own software and want DX-OS to keep the records, permissions, approval workflow and history for it.
DX-OS runs next to your software; your software connects through the API and events, and you do not change the core code.
This page helps you choose how to connect and lists the work that falls on your side; the details of each way are in the documents it points to.

## Choose how to connect

| You want to | How | Code needed | Read |
|---|---|---|---|
| Have your software create and read records and move their status | A machine account that holds exactly one role and calls the shared API | Get a token, call the API | [Connect your application](../01_start/CONNECT_EN.md), [A separate service that calls the API](./EXTENSIONS_EN.md#a-separate-service-that-calls-the-api) |
| Know when a record changes | Poll the API, or a signed webhook | A webhook receiver, if you use webhooks | [A webhook receiver](./EXTENSIONS_EN.md#a-webhook-receiver), [Event webhooks](./INTEGRATIONS_EN.md#event-webhooks) |
| Block an action by a rule of your software | The `check` key of the action | A service that answers allow or deny | [Checking before a status change](./INTEGRATIONS_EN.md#checking-before-a-status-change) |
| Your own interface on your own domain, users sign in with DX-OS accounts | Public client, Authorization Code and PKCE | OIDC sign-in in the interface | [An outside interface](./EXTENSIONS_EN.md#an-outside-interface) |
| Send approvers to the DX-OS web interface | A link to the `webUrl` of the record | None | [Links to the DX-OS web interface](./EXTENSIONS_EN.md#links-to-the-dx-os-web-interface) |
| Load data you already have | `dxos import` from a CSV file | None | [Importing records from a CSV file](../../04_operate/OPERATIONS.md#nhập-hồ-sơ-từ-tệp-csv) (Vietnamese) |
| Receive readings from devices | The optional MQTT bridge | Devices publish to the broker | [The MQTT bridge](./INTEGRATIONS_EN.md#the-mqtt-bridge-optional) |
| Send data to a warehouse or a reporting tool | The data lake, or a read-only connection | None | [The data lake](./INTEGRATIONS_EN.md#the-data-lake), [`REPORTING_EN.md`](./REPORTING_EN.md) |
| Check that the history was not edited | Read the event stream and keep the `hash` outside | A script that reads and compares | [Tamper-evident history](./INTEGRATIONS_EN.md#tamper-evident-history) |
| Let existing users sign in and have their own permissions | DX-OS accounts, or an outside provider through Keycloak | Depends on the situation | [Connecting to your existing users and identity system](#connecting-to-your-existing-users-and-identity-system) |
| Write no code | Users work in the DX-OS web interface | None | [Quick start](../01_start/QUICKSTART_EN.md) |

The ways can be combined.
The most common case is the first two rows together: your software calls the API to create a record and receives a webhook when the record is approved.

## What falls on your side

For the common way (your software calls the API, and optionally receives webhooks):

1. **Turn the business into a model file.**
   List what fields a record has, who may do what and what steps a record goes through, then write it as a model file or let AI draft it.
   How to write it is in [`MODEL_EN.md`](../02_build/MODEL_EN.md).
2. **Install DX-OS next to your software and apply the model:** `dxos start`, then `dxos plan` and `dxos apply`.
3. **Give your software a machine account:** `dxos connect <model> --role <ROLE>`.
   The command writes `DXOS_BASE_URL`, the client id and the secret into the `.env` of your software.
4. **Pass the `.env` to the container of your software** with `env_file` and `extra_hosts`.
5. **Write the code that calls the API:** get a token, then create records and call actions with it.
   The names of the variables are yours to choose; DX-OS does not read them.
   If you need a client for a language, generate it from the OpenAPI of the model: `GET /api/v1/meta/models/<model>/openapi`.
6. **Handle errors correctly:** get a new token on `401`, do not retry on `403`, read the record again on `409`, wait and call again on `429`.
   The full table is in [Call the data and the workflow](./EXTENSIONS_EN.md#3-call-the-data-and-the-workflow).
7. **Receive events (optional):** declare a webhook target, write a receiver that checks the `X-Dxos-Signature` signature and removes duplicates by `eventId`.
8. **Test and package:** the cases to test are in [Run locally and test](./EXTENSIONS_EN.md#4-run-locally-and-test), and how to upgrade in [Package and upgrade](./EXTENSIONS_EN.md#5-package-and-upgrade).

Steps 3 and 4 come with commands and examples line by line in [Connect your application](../01_start/CONNECT_EN.md).

## Decide before you write code

- **Who acts.**
  A machine account holds exactly one role of one model, which suits software that works automatically in one role.
  When each real person must have their own permissions and leave their own trail, they sign in with a DX-OS account (the DX-OS interface, or your interface through a public client).
  Details are in [Connecting to your existing users and identity system](#connecting-to-your-existing-users-and-identity-system).
- **Where the truth of a record lives.**
  The record lives in DX-OS; your software reads and writes it through the API, never writes into PostgreSQL directly and never changes the `status` column outside `actions`.
  If your old software keeps a copy, treat that copy as derived data and fill it from events.
- **A model change means checking the integration again.**
  The OpenAPI is generated from the running version of the model; generate the client again and rerun the tests after every new model you apply.

## Connecting to your existing users and identity system

Identity lives in Keycloak (realm `dxos`); passwords are stored only there.
The roles and units of a model are given to each account on the **Users** page of the Console.
Your old software is in one of three situations:

| Situation | What to do |
|---|---|
| The software works on its own, and DX-OS need not know each person | Use a machine account. DX-OS sees one actor, the client of that role. To record the real person of the old software, declare a `text` field in the model that holds the user id of the old software; that is your data, and DX-OS does not check it |
| Each real person must have their own permissions and trail | Create a DX-OS account for each person and give roles and units. They sign in on the DX-OS interface, or on your interface through a [public client](./EXTENSIONS_EN.md#an-outside-interface). The owner of a record is the `sub` of the token |
| Users already sign in with an existing system (OIDC, SAML, LDAP) | Configure an outside provider in the Keycloak Admin Console; password policy and MFA are managed by Keycloak ([`OPERATIONS.md`](../../04_operate/OPERATIONS.md#quản-trị-người-dùng)) |

Keep in mind:

- Accounts are created in the Console, or with `POST /api/v1/users`; the user API needs an `ADMIN` token, and a client of an application that calls it gets `403`.
  A script that syncs users from the old software must use an `ADMIN` account.
- The platform role `ADMIN` cannot be given on the **Users** page; give it in the Keycloak Admin Console ([`OPERATIONS.md`](../../04_operate/OPERATIONS.md#keycloak-admin-console)).
- With an outside provider, DX-OS ships no configuration and no test of its own; configuring and checking it is up to the person who deploys.
  The roles and units of a model are still given on the **Users** page.
- A change of group (unit) of a person takes effect only when they get a new token.

## Rules that apply to every way of connecting

- One client holds one role; keep secrets out of images, repositories, URLs and logs.
- Send `Idempotency-Key` when creating a record and when calling an action that may be retried.
- An interface that runs in the browser never holds a secret and never uses `client_credentials`.
- Pass `X-Request-Id` so the logs of the parties can be matched.

The full list is in [General principles](./EXTENSIONS_EN.md#general-principles).

## Examples that run

| Example | Shows |
|---|---|
| [`examples/order_approval`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/examples/order_approval/README.md) | A small application in Docker Compose: get a token, create a record, approve it |
| [`examples/appliance-store`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/examples/appliance-store/README.md) | A real sales application, most steps done in the Console |
| [`examples/itot-simulator`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/examples/itot-simulator/README.md) | An outside service that creates records from readings, through the API or MQTT |
| [`examples/history-witness`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/examples/history-witness/README.md) | An outside party reads the event stream and checks the tamper-evident history |

## Current limits

- There is no packaged SDK; a client is generated from the OpenAPI of the model.
- A custom page or form component in the DX-OS web app means changing the source and building the frontend image again.
- The level of support of each extension point is in [the first table of `EXTENSIONS_EN.md`](./EXTENSIONS_EN.md#current-level-of-support).
