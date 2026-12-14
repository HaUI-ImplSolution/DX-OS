# Verifying the target metrics

This document records how the four target metrics in [`docs/dynamic-core/README.md`](../../dynamic-core/README.md) (Vietnamese) are measured and what the results are, together with the infrastructure cost of a self-installed core.
The figures were taken on 2026-11-12 on a 12-core Linux machine with 30 GB of RAM, with the images already present.
No real person has tried it yet; the newcomer part is a simulation and is marked as such.

## System levels

A level says what a system built on DX-OS has to write besides the model file.

| Level | The system consists of | Code to write |
|---|---|---|
| 1 | Entities, fields, roles, permissions and one of the built-in process families, with only parameters set such as deadline, handling role and interface | None |
| 2 | As level 1, plus a self-declared or extended process: states, actions, `when` conditions, escalation, auto-close, completion actions | None |
| 3 | Logic outside the core: a service that calls the API, a self-written webhook receiver, an action with `check`, a custom interface or page ([`EXTENSIONS.md`](../03_integrate/EXTENSIONS_EN.md)) | Yes |

## Rules for counting own code

- Own code is every line of source code (Java, Kotlin, Python, JavaScript, TypeScript, SQL, shell, Go, Ruby, PHP, C#, HTML, CSS) in the folder of the system.
- Blank lines and lines that only hold a comment are not counted.
- Model files and configuration files (YAML, JSON, `.env`) are declarations, not code, and are counted separately.
- The level of a model file follows from the keys it uses: `check` is level 3; `states`, `actions`, `when`, `escalate`, `auto_close`, `after`, `require` or `role` is level 2; anything else is level 1.
- The `webhook` key does not raise the level by itself; a self-written receiver, service or interface counts as own code when it sits in the folder of the system.

To run it: `python3 tools/count_own_code.py <folder>` (add `--json` for the machine-readable form).

## Own code

The ten bundled model templates ([`templates/`](https://github.com/HaUI-ImplSolution/DX-OS/tree/main/backend/dx-engine/src/main/resources/templates)) hold 285 lines of declaration and 0 lines of own code.
Seven templates are at level 1 and three at level 2.

| Template | Level | Declaration lines |
|---|---|---|
| `notes` | 1 | 12 |
| `plant_incident` | 1 | 20 |
| `itaccess` | 2 | 23 |
| `support_desk` | 1 | 25 |
| `asset_register` | 1 | 26 |
| `retail_return` | 1 | 26 |
| `room_booking` | 1 | 28 |
| `equipment` | 1 | 33 |
| `clinic_appointment` | 2 | 39 |
| `onestop` | 2 | 53 |

The system built in the simulated trial below is at level 2, 23 lines of declaration and 0 lines of code.
The count does not give 0 for everything: `examples/history-witness` (111 lines of Python) and `examples/itot-simulator` (205 lines of Python) are own code, both at level 3.

For comparison, the hand-written Lab part from before consists of 5,792 lines of Java, 4,524 lines of interface and 8 migrations for one system.
For a single flow, the comparison of 347 hand-written lines of Java with 28 lines of declaration is in `examples/effort-benchmark/README.md`; that is one flow, not a whole system.

## Time to build and to change

Measured on a machine that already has the images, from an empty install folder (no data yet):

| Task | Time |
|---|---|
| `dxos start <model file>`: all services up, `admin` account created, file applied | 71 seconds |
| `dxos plan` of a changed model file | 0.3 seconds |
| `dxos apply` adding a field and renaming a field, the table already holds 2 cases | 0.7 seconds |

The target "under 10 minutes" is met when the machine already has the images; the first time also needs the time to pull the images, which has not been measured.
Renaming a field is a `MIGRATION` plan, so `dxos apply` asks for `--accept MIGRATION`; after the change both cases are still there, and the total amount and the status are unchanged.

## A newcomer builds the first system

### Guided trial

For a person who does not know the system yet, with a Linux machine that has Docker; the observer does not help unless asked and records every time they do.

- **Task:** build a "Purchase request" system: a staff member submits a request with a title and an amount; a team lead approves requests up to 5 million dong, and a larger request must be forwarded to the director for approval.
- **Documents allowed:** `README.md`, `docs/02_build/MODEL.md`, `docs/04_operate/OPERATIONS.md`, and the pages of the control panel.
- **Done when:** the system runs; there are three accounts in three roles; a 3 million request is approved by the team lead; a 20 million request is refused for direct approval by the team lead, forwarded, and then approved by the director.
- **Record:** the start and finish times, every error met (message and how it was overcome), every time help was needed, the time spent reading documents, and whether the person believes they could do it alone.

### Simulation of 2026-11-12

A Claude session played the newcomer, using only `README.md` and `docs/02_build/MODEL.md`, and did the task above on a separate stack.
That session already knew the system, so its reading and writing times do not represent a real person and are not counted; only the command run time and the sticking points are real figures.

The final model file:

```yaml
format: 0
name: purchase
roles:
  - {name: STAFF}
  - {name: LEAD, staff: true}
  - {name: DIRECTOR, staff: true}
entities:
  request:
    label: Đề nghị mua sắm
    fields:
      title: {type: text, required: true}
      amount: {type: number, required: true, min: 1}
      reason: {type: text}
    access: {STAFF: own, LEAD: all, DIRECTOR: all}
    process:
      family: approval
      handler: [LEAD, DIRECTOR]
      states:
        lead_approved: {label: Chờ giám đốc}
      actions:
        approve: {from: lead_approved, to: approved, role: DIRECTOR}
        lead_approve: {from: submitted, to: approved, role: LEAD, when: "amount <= 5000000"}
        lead_forward: {from: submitted, to: lead_approved, role: LEAD, when: "amount > 5000000"}
```

Result: the 3 million request was approved by the team lead; the 20 million request was refused for direct approval (409, `CONDITION_NOT_MET`), forwarded, and approved by the director; the history records `created`, `lead_forward`, `approve`.

Sticking points met:

- The first apply failed because the multi-level approval example in `MODEL.md` used the state `lead_approved` without declaring it.
  The error message pointed to the exact line and column, so it could be fixed; the example has since gained the `states` part.
- The second apply failed because the `approve` action was overridden without `from` and `to`, so the state `lead_approved` had no way out.
  The message said which state and at which line.
- Renaming a field asks for `--accept MIGRATION`; the message states the level and the parameter to add.
- Creating the accounts for the three roles and trying the login were done by script, not through the control panel, so the path through the interface has not been tried.

The simulation does not prove "within one session" for a real person: it only shows that the technical steps take a few tens of seconds and that every error met had a message that points to the fix.

## Infrastructure cost of a self-installed core

The reference configuration is one virtual machine that runs the whole stack with Docker Compose.
Load measurements on 2, 4, 8 and 12 cores ([`SIZING.md`](../04_operate/SIZING_EN.md)) show that 4 cores serve 100 concurrent users with a p95 under 500 ms, and 2 cores serve 75; the real RAM use of the main services peaks at about 2 GB.
The measurement pins separate cores to the stack, while the shared vCPUs of a provider may give lower performance, so the reference configuration is only an estimate that has not been tested on a real virtual machine.
The reference configuration is 4 vCPU, 8 GB of RAM and an SSD of 80 GB or more; 2 vCPU and 4 GB for a small group.

Monthly rental prices were looked up on 2026-11-12 from price aggregator sites, have not been checked against the providers' own price pages and may have changed, so check them again before relying on them:

| Provider and plan | Price per month | Per year |
|---|---|---|
| Hetzner CX33, 4 shared vCPU, 8 GB | about 6.5 to 7 EUR ([bitdoze](https://www.bitdoze.com/md/hetzner-cloud-cost-optimized-plans.md), [costgoat](https://costgoat.com/pricing/hetzner)) | about 78 to 84 EUR |
| DigitalOcean Basic, 4 shared vCPU, 8 GB | about 48 USD ([getdeploying](https://getdeploying.com/digitalocean)) | about 576 USD |

- Not counted: off-machine backup, a domain name, tax, and the operator's work.
- The operator's work has not been measured; the periodic tasks are in [`docs/04_operate/OPERATIONS.md`](../../04_operate/OPERATIONS.md) (Vietnamese): updating the release, backing up, checking the history.
- For 100 users over a year, the per-seat subscription solutions in `docs/dynamic-core/README.md` (Vietnamese) cost from 12,000 to 26,400 USD; a self-installed core adds only the server cost in the table above and the operating work.

## Not done yet

- A real person who does not know the system yet takes the guided trial and the result is written into the table above.
- Measuring the operator's work per month.
- The time of a first install that pulls the images.
- Building the sample system through the control panel instead of a script.
