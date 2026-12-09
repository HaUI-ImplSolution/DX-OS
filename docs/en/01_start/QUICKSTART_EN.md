# Quick start

Follow this page and you have a working approval workflow in the DX-OS web interface: the submitter creates a record, and the approver approves or rejects it.
The example is the approval of purchase orders with two roles: `REQUESTER` (the submitter) and `APPROVER`.
To connect DX-OS to an application you already have, see [`CONNECT_EN.md`](./CONNECT_EN.md).

## Step 1. Install and run

You need a Linux machine (or Windows with WSL2) with Docker and Docker Compose v2.

```bash
curl -fsSL https://github.com/HaUI-ImplSolution/DX-OS/releases/latest/download/dxos-install.sh | bash
dxos start
```

`dxos start` prints the temporary password of the `admin` account; if you lose it, run `dxos admin`.
Open `http://localhost:9080/console`, sign in as `admin` and change the password.

## Step 2. Apply the model

The model is a YAML file that describes which fields a record has, who may do what, and how the approval goes.
Save the text below as `dxos.yaml` in a working folder of your own (or download the sample file: `curl -fsSLO https://raw.githubusercontent.com/HaUI-ImplSolution/DX-OS/main/examples/order_approval/dxos.yaml`):

```yaml
format: 1
name: order_approval
roles:
  - {name: REQUESTER, description: Người nộp đơn}
  - {name: APPROVER, description: Người duyệt đơn, staff: true}
entities:
  order_request:
    label: Đơn đặt hàng
    fields:
      title: {type: text, label: Tiêu đề, required: true}
      amount: {type: number, label: Số tiền, required: true}
    access: {REQUESTER: own, APPROVER: all}
    process: {family: approval, handler: APPROVER}
```

- `access`: `own` sees only the records of the user, `all` sees every record.
- `process`: the built-in approval workflow; `APPROVER` picks `approve`, `reject` or `return` (rejecting and returning need a reason).

Apply it in one of two ways:

- **Console:** the **Models** page, **Write your own**, paste the text, **Preview the plan**, then **Apply**.
- **CLI:** in the folder with the file, run `dxos plan dxos.yaml` to preview, then `dxos apply dxos.yaml`.
  If the plan reports a change of level `MIGRATION` or `LOSS`, add `--accept MIGRATION` or `--accept LOSS`.

If you do not want to write it yourself, choose **From a ready-made template** on the **Models** page, or let AI draft it ([Connect an Agent](../../04_operate/OPERATIONS.md#kết-nối-agent-soạn-mô-hình)).
How to write a model in full is in [`MODEL_EN.md`](../02_build/MODEL_EN.md).

## Step 3. Create users and assign roles

On the **Users** page, click **Create user** and enter the username and the full name.
The temporary password shows only once; the person must change it at the first sign-in.
Open the user you just created and assign a role under **Order approval**: `REQUESTER` for the submitter, `APPROVER` for the approver.

## Step 4. Use it

The submitter opens `http://localhost:9080/`, signs in, goes to **Purchase orders**, clicks **Create**, fills in the form and saves.
The approver signs in, opens the record in the **Inbox** and clicks **Approve**, **Reject** or **Request more information**.
The history records who did what, and when.

Only want a look: `dxos demo` applies the one-stop student services model with sample accounts and records.

## When it fails

| Sign | Fix |
|---|---|
| `dxos apply` is refused | Read `dxos plan`; accept the level of change with `--accept`; for a wrong file, `dxos lint` names the line and column |
| `/console` returns 404 | DX-OS runs in core-only mode: `dxos start --full` |
| `dxos start` was cut off or reports a busy port | Run `dxos start` again; `dxos doctor` names the key to change in `deploy/.env` |
| Not sure which service is broken | `dxos status`, then `dxos logs <service>` |

For the rest see [incident response](../../04_operate/OPERATIONS.md#ứng-phó-sự-cố); every `dxos` command is in [`OPERATIONS.md`](../../04_operate/OPERATIONS.md#cài-đặt-và-lệnh-dxos).

## Read next

- [`CONNECT_EN.md`](./CONNECT_EN.md): connect DX-OS to an application you already have.
- [`MODEL_EN.md`](../02_build/MODEL_EN.md): write a model of your own.
- [`INTEGRATIONS_EN.md`](../03_integrate/INTEGRATIONS_EN.md#event-webhooks): get notified when a record changes.
