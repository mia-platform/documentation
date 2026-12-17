---
id: versions
title: Overview
sidebar_label: Overview
image: "img/release-note-link-preview.png"
---

import Changelog from '@site/src/components/Changelog';

<Changelog>

## [v15.2.3](/release-notes/v15.2.3.mdx)

*Dec 16th, 2026*

Mia-Platform v15.2.3 brings small bug fixes and improvements across the components of the Mia-Platform Suite.

In particular, many **Runtime Components** have new versions that fix security vulnerabilities (CVEs): check the changelog of each component to learn more.

[Read the release notes](/release-notes/v15.2.3.mdx)

## [v15.2.2](/release-notes/v15.2.2.mdx)

*Dec 17th, 2026*

Mia-Platform v15.2.2 includes improvements to the Mia-Platform Suite, in particular:

- **AI Foundry**: AI Foundry resources now have a **Lifecycle**: track the state of agents, playbooks, prompts, skills and tools, and move them along the transitions defined in the Catalog.

[Read the release notes](/release-notes/v15.2.2.mdx)

## [v15.2.1](/release-notes/v15.2.1.mdx)

*Nov 19th, 2026*

Mia-Platform v15.2.1 includes improvements across the Mia-Platform Suite, in particular:

- **Catalog**: item **Lifecycles** with built-in and custom states and transitions, and an auto-generated **API Reference** for every item and Item Type.
- **AI Foundry**: **Item Versioning** for AI Foundry resources, always on by default, and the new **MCP Gateway**, a single governed endpoint that lets Claude Code and VS Code use the tools of every MCP server granted to a virtual key.

[Read the release notes](/release-notes/v15.2.1.mdx)

## [v15.2.0](/release-notes/v15.2.0.mdx)

*Sep 21st, 2026*

Mia-Platform v15.2.0 includes improvements across all Mia-Platform Suite, in particular:

- **Data Catalog**: the new **Business Glossary**, a shared, business-friendly vocabulary that lets you define terms and link them to the data assets, bridging the gap between business language and technical metadata.
- **Catalog**: full **Item Versioning** with revision history and rollback, tenant-wide and per-Item-Type **Audit Logs**, outbound **Webhooks** on item changes, and typed **Custom Fields** to extend items without touching their schema.
- **AI Foundry**: a new **Agentic Workflow Orchestration** engine to automate multi-step, event-triggered processes, **multi-agent** support on the Agentic Flow canvas with sequential and parallel agent patterns, per-user and team-shared **Playbook Memory**, and richer **token usage** data in AI Traces.
- Additional improvements and bug fixes across **Homepage & RBAC** and **Console**.

[Read the release notes](/release-notes/v15.2.0.mdx)

## [v15.1.1](/release-notes/v15.1.1.mdx)

*Oct 14th, 2026*

Mia-Platform v15.1.1 introduces form-based editing in the **Console** for Infrastructure Resources created from Marketplace items that define a JSON schema: the form and its validation are now available on every edit, not only at creation.

[Read the release notes](/release-notes/v15.1.1.mdx)

## [v15.1.0](/release-notes/v15.1.0.mdx)

*Sep 17th, 2026*

Mia-Platform v15.1.0 includes improvements across all Mia-Platform Suite, in particular:

- **Suite Home**: Platform Administration now supports configuring permissions and inviting users directly from the UI, plus assigning **item-level** granular permissions to roles.
- **Catalog**: campaign reminders and editing, Scorecard rule drill-down, saving filters as views, and a new **Azure connector**.
- Additional improvements and bug fixes across **Fast Data**, **Console**, and **Data Catalog**.

[Read the release notes](/release-notes/v15.1.0.mdx)

## [v15.0.2](/release-notes/v15.0.2.mdx)

*Oct 13th, 2026*

Mia-Platform v15.0.2 introduces form-based editing in the **Console** for Infrastructure Resources created from Marketplace items that define a JSON schema: the form and its validation are now available on every edit, not only at creation.

[Read the release notes](/release-notes/v15.0.2.mdx)

## [v15.0.1](/release-notes/v15.0.1.mdx)

*Sep 8th, 2026*

Mia-Platform v15.0.1 fixes a bug in brand-new on-prem installations where built-in roles would not be automatically available to the default tenant.

[Read the release notes](/release-notes/v15.0.1.mdx)

## [v15.0.0](/release-notes/v15.0.0.mdx)

*Jul 23rd, 2026*

Mia-Platform v15 expands the platform with **three brand-new components**:

- **Catalog**, the single place to record, classify, and govern any entity that exists in your organization, with a built-in compliance layer and a growing set of connectors
- **AI Foundry**, the new home for building, deploying, and governing AI-powered experiences, with agents, models, prompts, tools, skills, playbooks, and a live AI Playground.
- **Flow**, a visual workflow orchestrator to design, execute, and monitor end-to-end processes across services, data pipelines, and human-in-the-loop steps

The release also introduces a dedicated **Charts** section in the Console Design Area for managing Helm chart configurations alongside the existing design and deploy workflows.

[Read the release notes](/release-notes/v15.0.0.mdx)

</Changelog>
