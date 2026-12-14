---
slug: /intro
---

# Introduction

This site holds the documentation of [DX-OS](https://github.com/HaUI-ImplSolution/DX-OS): a dynamic core for record-and-workflow systems.
The core takes a model file that declares entities, fields, roles, permissions and workflows, and builds the data tables, the sign-in roles, an API with row-level permissions, the approval workflow and the interface.

Part of the documentation is available in English and part only in Vietnamese; pages without an English version open in Vietnamese, and the table below marks them.

## Where the documentation is {#tài-liệu-nằm-ở-đâu}

| Content | Where to look |
|---|---|
| Connecting your software to DX-OS: install, model, API, webhooks | [For developers](/docs/nha-phat-trien) in the top bar |
| Using the system by role: submit, handle, deploy | [User guides](/docs/huong-dan/nguoi-nop) in the sidebar of this site |
| Introduction, install, the table of contents of the documents | [README](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/README_EN.md) in the repository |
| The three tiers and how services call each other | [Architecture](/docs/tai-lieu/kien-truc) |
| Backend modules, build, configuration | [backend/README.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/backend/README.md) (Vietnamese) |
| Install, the `dxos` commands, backup, virus scanning | [Install and operations](/docs/tai-lieu/van-hanh) (Vietnamese) |
| The SeaweedFS attachment store | [Attachment storage](/docs/tai-lieu/luu-tep) |
| Concurrent users and the smallest configuration | [Sizing and concurrent load](/docs/tai-lieu/cau-hinh-va-tai) |
| Logs, rate limits, sign-in events, audit, monitoring | [Monitoring and logs](/docs/tai-lieu/giam-sat) |
| Event webhooks, tamper-evident history, the data lake | [DX-OS reports to outside systems](/docs/tai-lieu/tich-hop) |
| Connecting a reporting tool through `report_ro` | [Connecting a reporting tool](/docs/tai-lieu/bao-cao) |
| Building services, webhooks and custom interfaces | [Writing extensions](/docs/tai-lieu/mo-rong) |
| API reference | The OpenAPI specification `/v3/api-docs` of the running backend; the table of paths in the [API](/docs/tai-lieu/api) page |
| Changes by version | [CHANGELOG.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/CHANGELOG.md) (Vietnamese) and [Releases](https://github.com/HaUI-ImplSolution/DX-OS/releases) |
| What DX-OS can do, in plain words | [Features](/docs/tai-lieu/tinh-nang) |
| Writing a model file | [Writing a model file](/docs/tai-lieu/viet-mo-hinh) |
| Hard words and terms | [Glossary](/docs/tai-lieu/thuat-ngu) |
| Testing guide | [docs/06_contest/TESTING.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/docs/06_contest/TESTING.md) (Vietnamese) |
| Contributing, security, code of conduct | [CONTRIBUTING.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/CONTRIBUTING.md), [SECURITY.md](https://github.com/HaUI-ImplSolution/DX-OS/blob/main/SECURITY.md) (Vietnamese) |
| Evaluation and the contest dossier | The sections in the sidebar of this site (Vietnamese) |

## Sections on this site {#các-mục-trên-trang-này}

The sidebar of the **Documentation** section follows the reading journey:

- **Getting started:** the quick start, the features, the glossary and the guides for the people who submit and handle records.
- **Build and integrate:** artificial intelligence, with a line pointing to **Developers** for the model file, connecting an application, the API and webhooks.
- **Deploy and operate:** the guide for deployers, install and operations, deploying to a server, attachment storage, sizing and concurrent load, monitoring, and compatibility between versions.
- **Architecture.**
- **Contest dossier:** the page for judges, the demo script, the evidence matrix, the PoF audit, the council Q&A, and the components chosen and not chosen.
- **Phase document templates:** templates to use when opening a new phase of work.

The product pages are copied from `docs/` and `deploy/` every time the site is built, so they always match the repository.
The **Images** section has screenshots of the product and two short videos.
