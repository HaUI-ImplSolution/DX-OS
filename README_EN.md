# DX-OS

![DX-OS: an open-source core for record-and-workflow systems](website/static/img/banner-en.png)

🇻🇳 [Tiếng Việt](./README.md) | 🇬🇧 **English**

> **An open-source dynamic core for record-and-workflow systems.**
> Declare a business in one model file; DX-OS builds the database, the accounts and roles, a permissioned API, the approval workflow and the screens.
> Changing the business means changing the file, not the code.

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](./LICENSE)
[![Release](https://img.shields.io/github/v/release/HaUI-ImplSolution/DX-OS)](https://github.com/HaUI-ImplSolution/DX-OS/releases)
[![SBOM](https://img.shields.io/badge/SBOM-CycloneDX-informational.svg)](./sbom/README.md)
[![REUSE status](https://api.reuse.software/badge/github.com/HaUI-ImplSolution/DX-OS)](https://api.reuse.software/info/github.com/HaUI-ImplSolution/DX-OS)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/16682/badge)](https://www.bestpractices.dev/projects/16682)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/HaUI-ImplSolution/DX-OS/badge)](https://scorecard.dev/viewer/?uri=github.com/HaUI-ImplSolution/DX-OS)<br>
[![Platform](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-platform.yml/badge.svg)](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-platform.yml)
[![Backend](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-backend.yml/badge.svg)](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-backend.yml)
[![Frontend](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-frontend.yml/badge.svg)](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-frontend.yml)
[![Compliance](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-compliance.yml/badge.svg)](https://github.com/HaUI-ImplSolution/DX-OS/actions/workflows/ci-compliance.yml)

**[Try it](#try-it)** · **[Quick start](./docs/en/01_start/QUICKSTART_EN.md)** · **[Docs](https://haui-implsolution.github.io/DX-OS/en/)** · **[Features](./docs/en/01_start/FEATURES_EN.md)** · **[Changelog](./CHANGELOG.md)**

Entry of the **OLP Open Source Software 2026** contest, DX-OS track (VFOSSA), by team **HaUI-ImplSolution**, School of Information and Communication Technology, Hanoi University of Industry.

## Overview

Every school, department and small business has the same kind of process: one person sends a request, another reviews it, approves or returns it, and every step must leave a trace.
Each new business need usually means building login, permissions, file storage and the approval flow from scratch.

DX-OS builds that shared part once, as a core that is not tied to any business.
The person deploying it only describes the business in one model file; changing the business means changing the file, not the code.
How to write the file and the ready templates are in [`docs/en/02_build/MODEL_EN.md`](./docs/en/02_build/MODEL_EN.md).

The whole system is assembled from open-source software under OSI-approved licenses, installs on your own machine, and the data stays there.

## Vision

DX-OS wants organizations and small businesses to dare to hand work to AI: the process is written down, the system enforces it as written, and people keep the right to decide.

Once a process is a file, the team aims for three steps:

1. **Reuse:** a shared repository where the next adopter takes a process and adjusts it to fit.
2. **Connect:** each place keeps its own knowledge, and an Agent knows where to ask.
3. **Become a standard:** enough places describe their processes the same way.

The model file and reusable templates exist today; the shared repository and the connections between places are not built yet.
Details are in [`ROADMAP.md`](./ROADMAP.md) (Vietnamese).

## Highlights

- **One file builds the whole system:** data tables, accounts, roles, workflow, screens and API documentation are all generated from the model file.
- **AI drafts, people decide:** describe the need in words or connect your own AI assistant to write a draft; the AI can only save a draft, and the right to apply always stays with a person.
- **Change the business while it runs:** preview the impact and the risk level, keep the existing data, go back to the previous version.
- **A workflow and permissions that cannot be bypassed:** a status changes only through the workflow, nobody approves their own record, an overdue record is reported and escalated; each person sees only the rows that belong to their own work.
- **History that cannot be edited quietly:** if anyone edits, deletes or inserts a row, one command points to that exact row.
- **Connect to other systems:** every change is reported outside with a signature, and each model has its own API documentation.
- **A business assistant that runs on site:** an AI model trained by the team suggests how to fill in a record, with the evidence; the user confirms before anything is saved.
- **Installs with two commands, with the everyday tools included:** it runs on one machine with Docker and the data never leaves it; Vietnamese PDF documents, spreadsheet import, archiving, virus scanning and encrypted backup come ready.

The full list is in [`docs/en/01_start/FEATURES_EN.md`](./docs/en/01_start/FEATURES_EN.md); each feature is matched with its test in the [evidence matrix](https://haui-implsolution.github.io/DX-OS/docs/evidence-matrix).

## How it works

![DX-OS architecture diagram: users, applications and agents call in through the APISIX gateway, and the dx-engine core connects Keycloak, PostgreSQL, SeaweedFS and ClamAV, with the business assistant and the AI model authoring service beside it](website/docs/images/video/architecture.gif)

The system has three tiers:

| Tier | Role |
|---|---|
| Core | A service with no interface: reads models, applies them, the common API, workflows, history, events |
| Applications | The web interface, the control panel, the business assistant and the AI model authoring service, built from the core's data |
| Models | The files that describe a business; adding a business is adding a file |

How a business enters the system:

1. **Declare.** Write or pick a model file.
2. **Apply.** Preview the plan, then apply it; the core builds the database, the roles, the API and the workflow, and records each step.
3. **Use.** People work in an interface built from the same file; every change leaves history and is reported outside.

A record from the moment it is filed to its approval and printout:

![An officer opens a record in the inbox, approves it and prints the result](website/docs/images/video/request-flow.gif)

The core is assembled from open-source software as it is, with no change to upstream code: APISIX, Keycloak, PostgreSQL, SeaweedFS, Flowable and ClamAV.
The version and license of each component are in [`DEPENDENCIES.txt`](./DEPENDENCIES.txt) and [`sbom/`](./sbom/README.md).
The detailed diagrams are in [`docs/en/ARCHITECTURE_EN.md`](./docs/en/ARCHITECTURE_EN.md); how to write a model file is in [`docs/en/02_build/MODEL_EN.md`](./docs/en/02_build/MODEL_EN.md).

## Quick start

You need a Linux machine (or WSL2 on Windows) with Docker and Compose v2; no source code is needed.

```bash
curl -fsSL https://github.com/HaUI-ImplSolution/DX-OS/releases/latest/download/dxos-install.sh | bash
dxos start
```

The installer downloads the latest release, checks its SHA-256 and installs it into `~/.dxos`.

1. On the first run `dxos start` pulls the images, waits for every service and creates the `admin` account with a temporary password printed on screen.
2. Sign in at `http://localhost:9080/console` as `admin` and change the password.
3. Open **Model**, click **From a template**, pick one, preview the plan and apply it.

- **Connect your own application:** [connect your application](./docs/en/01_start/CONNECT_EN.md) and [choose how to connect](./docs/en/03_integrate/README_EN.md).
- **Only the API platform:** `dxos start --core`, see [Core-only mode](./docs/04_operate/OPERATIONS.md#chế-độ-chỉ-lõi) (Vietnamese).
- **Build from source:** see [`CONTRIBUTING.md`](./CONTRIBUTING.md) (Vietnamese).
- **Deploy to a server with a domain:** [`docs/04_operate/DEPLOY.md`](./docs/04_operate/DEPLOY.md) (Vietnamese).
- **Machine requirements, the `dxos` commands, backup and troubleshooting:** [`docs/04_operate/OPERATIONS.md`](./docs/04_operate/OPERATIONS.md) (Vietnamese).

## Try it

A public instance runs at <https://khuongdev.io.vn/> with the student one-stop model and sample records in several states.
Pick a role to sign in; the shared password and the 15-minute demo script are in [`docs/06_contest/DEMO.md`](./docs/06_contest/DEMO.md#phương-án-dự-phòng-bản-công-khai) (Vietnamese).

| To see | Sign in as |
|---|---|
| A student filing a record | `judge_student` |
| An officer handling the records of one office | `judge_officer` or `judge_officer2` |
| A supervisor reading every record, with statistics | `judge_supervisor` |

On a self-hosted install, `dxos demo` creates the same four accounts with 40 sample records.

## For judges

The [For judges](https://haui-implsolution.github.io/DX-OS/docs/danh-cho-giam-khao) page (Vietnamese) gathers three ways to check for yourself, a table matching each requirement of the brief with its evidence, and the automated checks that run.
The shortest way to check DX-OS:

1. Open the running instance at <https://khuongdev.io.vn/>, sign in as described in [Try it](#try-it), then follow the [15-minute demo script](./docs/06_contest/DEMO.md) (Vietnamese).
2. Or install it yourself with the two commands in [Quick start](#quick-start).
3. Match each feature with its test in the [evidence matrix](https://haui-implsolution.github.io/DX-OS/docs/evidence-matrix), and the repository against the scoring scale in the [PoF audit](https://haui-implsolution.github.io/DX-OS/docs/pof-audit) (both Vietnamese).

## Known limits

**Product**

- The business assistant only suggests a value for one field, and the user confirms before saving; it works for a few of the shipped templates, a new business needs its own data and training, its accuracy was measured on sentences the team wrote and not on real cases, and there is no question answering over internal knowledge.
- Authoring a model with AI needs an AI service or the agent of the user, and the platform ships neither; a draft can miss the intent, so whoever applies it has to read it, and a draft cannot be tried out before applying.
- An install runs on one machine with Docker Compose and the core does not run as several replicas; Windows users run the Linux version in WSL2 with Docker Desktop.
- Some model changes, such as deadlines, states and actions, can be applied only when the entity has no case in progress; the plan says so beforehand and refuses the change otherwise.
- The tamper-evident history detects edits and does not prevent them; someone who can edit both the database and the file store is exposed only by comparing with the hash a webhook receiver has kept.
- Search covers the text fields of a case only, not the content of attached files.
- A change to the role of a signed-in user takes effect after about 5 minutes at most.
- Some documents, such as the operations and testing guides, are in Vietnamese only.

**Left out on purpose**

- Digital signatures, a secret vault, masking of single fields and multi-tenancy across organizations: they lie outside the four services the brief requires, and the deployer attaches them at the edge of the core; isolation today is per model.
- A digital twin of devices: a reading becomes an incident case with the same process and permissions as any other case, and the core keeps no real-time state.

The full list and the reasons are in [`BACKLOG.md`](./docs/dynamic-core/BACKLOG.md) (Vietnamese); where the project goes next is in [`ROADMAP.md`](./ROADMAP.md) (Vietnamese).

## Documentation

Docs site: <https://haui-implsolution.github.io/DX-OS/en/>, in English for the features, the quick start, the model file, the API, the architecture, monitoring, integrations, extension points, reporting, storage, sizing, the glossary and the guides by role; each of these has an English file with the suffix `_EN` in `docs/en/`, in the same folders as the Vietnamese one; the other documents are in Vietnamese only, and the full table of contents by folder is in [`docs/README.md`](./docs/README.md).

| You need | See |
|---|---|
| From a clean machine to a working process | [`docs/en/01_start/QUICKSTART_EN.md`](./docs/en/01_start/QUICKSTART_EN.md) |
| Connecting your own application: machine accounts, the API, webhooks, existing users | [`docs/en/01_start/CONNECT_EN.md`](./docs/en/01_start/CONNECT_EN.md), [`docs/en/03_integrate/README_EN.md`](./docs/en/03_integrate/README_EN.md), [the Developers area](https://haui-implsolution.github.io/DX-OS/en/docs/nha-phat-trien) |
| Using the system by role, screenshots and videos | [submitters](https://haui-implsolution.github.io/DX-OS/en/docs/huong-dan/nguoi-nop), [handlers](https://haui-implsolution.github.io/DX-OS/en/docs/huong-dan/nguoi-xu-ly), [deployers](https://haui-implsolution.github.io/DX-OS/en/docs/huong-dan/nguoi-trien-khai), [the gallery page](https://haui-implsolution.github.io/DX-OS/en/docs/hinh-anh) |
| Writing a model file | [`docs/en/02_build/MODEL_EN.md`](./docs/en/02_build/MODEL_EN.md) |
| AI in DX-OS: the business assistant and AI model authoring | [`docs/02_build/AI.md`](./docs/02_build/AI.md), [`authoring/README.md`](./authoring/README.md) (both Vietnamese) |
| Calling the API, building extension services and webhooks | [`docs/en/03_integrate/API_EN.md`](./docs/en/03_integrate/API_EN.md), [`docs/en/03_integrate/EXTENSIONS_EN.md`](./docs/en/03_integrate/EXTENSIONS_EN.md); and the OpenAPI specification (`/v3/api-docs`) of the running backend |
| Deploy, the `dxos` commands, backup, troubleshooting, monitoring | [`docs/04_operate/DEPLOY.md`](./docs/04_operate/DEPLOY.md) (Vietnamese), [`docs/04_operate/OPERATIONS.md`](./docs/04_operate/OPERATIONS.md) (Vietnamese), [`docs/en/04_operate/MONITORING_EN.md`](./docs/en/04_operate/MONITORING_EN.md) |
| Architecture, testing and the glossary | [`docs/en/ARCHITECTURE_EN.md`](./docs/en/ARCHITECTURE_EN.md), [`docs/06_contest/TESTING.md`](./docs/06_contest/TESTING.md) (Vietnamese), [`docs/en/01_start/GLOSSARY_EN.md`](./docs/en/01_start/GLOSSARY_EN.md) |
| Third-party components and licenses | [`DEPENDENCIES.txt`](./DEPENDENCIES.txt), [`NOTICE`](./NOTICE), [`sbom/`](./sbom/README.md) |

## Contributing

- **Report a bug:** [open a bug report](https://github.com/HaUI-ImplSolution/DX-OS/issues/new?template=bug_report.yml).
- **Suggest a feature:** [open a feature request](https://github.com/HaUI-ImplSolution/DX-OS/issues/new?template=feature_request.yml).
- **Send code:** read [`CONTRIBUTING.md`](./CONTRIBUTING.md), which also holds the structure of the repository, and follow [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md).
- **Security vulnerability:** do not post it in public, follow [`SECURITY.md`](./SECURITY.md).

## Team

| Name | GitHub |
|---|---|
| Phạm Minh Khương | [@KhuongSpring](https://github.com/KhuongSpring) |
| Nguyễn Đình Duy Khánh | [@nddKhanh](https://github.com/nddKhanh) |
| Trần Quang Tùng | [@tung51652-alt](https://github.com/tung51652-alt) |

## License

DX-OS is released under the [Apache License 2.0](./LICENSE), including the source code, documents, screenshots, videos and diagrams.
Third-party components keep their own licenses, all approved by the OSI except a few small exceptions such as data (including the data of the record classifier, CC-BY-4.0), fonts and build tools; each exception is named with its reason in [`DEPENDENCIES.txt`](./DEPENDENCIES.txt) and [`NOTICE`](./NOTICE).
ClamAV (GPL-2.0) runs as a separate service and talks over the network, with no code linked to DX-OS.

## References

[Contest topic](https://vfossa.vn/tin-tuc/gioi-thieu-mo-hinh-dx-os-va-chu-de-cuoc-thi-phan-mem-nguon-mo-olp-2026-761.html) · [DX-OS textbook](https://opendigitransform.gitbook.io/dx-os)
