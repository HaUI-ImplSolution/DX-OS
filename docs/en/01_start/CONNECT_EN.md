# Connect your application to DX-OS

This page is for an application that already runs in Docker Compose and needs to create, read and approve records through the API of DX-OS.
You install DX-OS next to the application, then add a few variables so that the application can call it.
To connect with a webhook or your own interface, see [choosing how to connect](../03_integrate/README_EN.md).
A working example: [`examples/order_approval`](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/examples/order_approval/README.md).

## Preparation

Install DX-OS and apply the model by [`QUICKSTART_EN.md`](./QUICKSTART_EN.md), steps 1 and 2, on the machine that runs the application.
The example below uses the `order_approval` model of that page.
If the application is on another machine, set `PUBLIC_HOST` in `~/.dxos/deploy/.env` to an IP or a host name before the first `dxos start`; see [`OPERATIONS.md`](../../04_operate/OPERATIONS.md#biến-cấu-hình-env).

## Step 1. Give the application a machine account

Each machine account (client) holds exactly one role.
Run it in the folder that has the `docker-compose.yml` of the application:

```bash
dxos connect order_approval --role REQUESTER --role APPROVER
```

`order_approval` is the `name` of the model that was applied, and `--role` is the name of a role in that model.
The command registers one client for each role and writes three kinds of variable into the `.env` of the current folder: `DXOS_BASE_URL`, `DXOS_<ROLE>_CLIENT_ID` and `DXOS_<ROLE>_CLIENT_SECRET`.
Then it signs in and calls the API to make sure the client works.

- The secret shows only once, so the command writes it straight into `.env` and does not print it.
  Keep `.env` out of git.
- Run it again and the secrets that exist are kept.
  If you lose a secret, add `--rotate` to issue a new one; the old one stops working.
- `DXOS_BASE_URL` is `http://host.docker.internal:9080` by default; if the application is on another machine, add `--base-url`.
- In WSL2, keep the application folder on the drive of WSL (for example under `~`), not under `/mnt/c`, because a Windows drive cannot keep the `600` permission of `.env`.

To register from the interface: **Integrations** → **External applications** → **Register an application** in the Console, then copy the `clientId` and the secret into `.env` yourself.

## Step 2. Pass the variables to the container

In `docker-compose.yml`, add this to the service of the application:

```yaml
services:
  my-app:
    image: my-app:latest
    env_file: .env
    extra_hosts:
      - "host.docker.internal:host-gateway"
```

`env_file` passes the variables to the container, and `extra_hosts` lets a container on Linux call `host.docker.internal`.
The names of the variables are yours to choose; DX-OS does not read them.

Check:

```bash
# the container reaches DX-OS: must print 200
docker run --rm --add-host host.docker.internal:host-gateway curlimages/curl -s -o /dev/null -w "%{http_code}\n" http://host.docker.internal:9080/realms/dxos/.well-known/openid-configuration

# the client signs in and calls the API: must print "works"
dxos client test order_approval-requester
```

## Step 3. Call DX-OS from the code of the application

Get a token with the client of the role you need.
A token lives about 5 minutes; keep it for reuse and get a new one on `401`.

```bash
curl -fsS \
  --data-urlencode grant_type=client_credentials \
  --data-urlencode "client_id=$DXOS_REQUESTER_CLIENT_ID" \
  --data-urlencode "client_secret=$DXOS_REQUESTER_CLIENT_SECRET" \
  "$DXOS_BASE_URL/realms/dxos/protocol/openid-connect/token"
```

Take `access_token` from the JSON that comes back, then call the API with `Authorization: Bearer <token>`.

**Create a record** with the token of `REQUESTER`:

```bash
curl -fsS -X POST "$DXOS_BASE_URL/api/v1/data/order_approval/order_request" \
  -H "Authorization: Bearer $REQUESTER_TOKEN" \
  -H "Idempotency-Key: order-0001" \
  -H "Content-Type: application/json" \
  -d '{"title": "Mua 10 màn hình", "amount": 50000000}'
```

The result has `data.id`, the id of the record, and the status `submitted`.
`Idempotency-Key` is a key you choose for each business request; send the same key again and no second record is created.

**Approve** with the token of `APPROVER`:

```bash
curl -fsS -X POST "$DXOS_BASE_URL/api/v1/data/order_approval/order_request/<id>/actions/approve" \
  -H "Authorization: Bearer $APPROVER_TOKEN" \
  -H "Content-Type: application/json" -d '{}'
```

To reject or return, call `reject` or `return` with a reason: `-d '{"note": "Thiếu báo giá"}'`.
The status changes only through `actions`; never edit the `status` field directly.

Read a record: `GET .../order_request/<id>`; its history: `GET .../order_request/<id>/events`.
The fields and actions of the model are in its own OpenAPI, `GET /api/v1/meta/models/order_approval/openapi`; use it to generate a client instead of writing one by hand.

## Step 4. Know when a record changes (optional)

- **Ask again:** call `GET` on the record or the list, for example `?filter.status=approved`; the simplest way.
- **Webhook:** DX-OS calls the address of the application each time a record changes, with a signature.
  How to declare it is in [`INTEGRATIONS_EN.md`](../03_integrate/INTEGRATIONS_EN.md#event-webhooks).

## When it fails

| Sign | Fix |
|---|---|
| The container cannot reach DX-OS (`curl` prints `000`) | Add `extra_hosts` as in step 2 and use `http://host.docker.internal:9080`; if the application is on another machine, set `PUBLIC_HOST` and change `DXOS_BASE_URL` to `http://<PUBLIC_HOST>:9080` |
| Sign-in reports `401` or "Invalid client credentials" | `clientId` must look like `dxos-app-<name>`; check it with `dxos client test <name>`; if the secret is lost, `dxos client rotate <name>` |
| An API call reports `401` | The token has expired: get a new one and call again |
| An API call reports `400` | A required field is missing, or `reject` and `return` came without `note` |
| An API call reports `403` | The client of this role may not do that: use the client of the right role, and do not retry the same call |
| An API call reports `409` | The record is not in a state that allows this action, or the `Idempotency-Key` was used for other content: read the record again, and use a new key for a new request |

The client commands (`dxos client list`, `test`, `rotate`, `remove`) are in [`OPERATIONS.md`](../../04_operate/OPERATIONS.md#cài-đặt-và-lệnh-dxos).

## Read next

- [`EXTENSIONS_EN.md`](../03_integrate/EXTENSIONS_EN.md#a-separate-service-that-calls-the-api): test, package and upgrade an application that calls the API.
- [`API_EN.md`](../03_integrate/API_EN.md): the paths of the API.
