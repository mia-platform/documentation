---
id: connectors-overview
title: Connectors Overview
sidebar_label: Overview
---

# Connectors Overview

Most catalogs are not populated by hand: they are kept in sync with the systems where the entities already live — source-code hosting, the Mia-Platform Console, cloud providers, artifact registries, and security tools. **Connectors** are what keep the Catalog in step with those systems automatically, so the picture of your platform stays current.

Connectors are powered by an open-source (AGPL-3.0) engine called **`ibdm`** (International Berthing and Docking Mechanism), developed at [github.com/mia-platform/ibdm](https://github.com/mia-platform/ibdm). A single connector talks to one upstream system, reads the entities that live there, and writes them into the Catalog as items.

## What connectors give you

- **Automatic population.** Entities are ingested from their systems of record — you don't recreate or maintain them by hand in the Catalog.
- **Up to date.** Connectors can react to changes as they happen, so a new repository, a new image, or a new cloud resource is reflected shortly after the creation.
- **Provenance.** Every item written by a connector is associated to that connector, so you can always tell which integration ingested a given entity.
- **Relationships out of the box.** Beyond the entities themselves, connectors can emit the [relationships](/products/catalog/basic-concepts/60_relationships.md) that wire them together, feeding the Catalog graph rather than a flat list.

## Two ways to ingest

Each connector supports one or both of two complementary ingestion styles:

| Style | What it does |
| :---- | :----------- |
| **Pull** | Enumerates the supported entities currently in the upstream system in one pass via the source's REST APIs and exits. Run it manually or on a schedule. |
| **Push** | Starts a long-running process that reacts to events pushed by the source (inbound webhooks, message-queue subscriptions, or similar mechanisms) and updates the Catalog in near real time. |

Not every source supports every mode — see the per-source pages below for details.

There is no built-in "incremental sync" loop: incremental behavior is achieved by combining periodic `sync` runs with event-driven `run` mode.

## What you can connect

Connectors are available for eleven upstream systems, grouped below by the kind of context they bring into the Catalog. Each link points to the source's setup and configuration reference.

### Source-code hosting

| Source | Entities brought into the Catalog |
| :----- | :-------------------------------- |
| [GitHub](/requirements/installation-guidelines/catalog/connectors/github.md) | Repositories, workflow runs, access-token requests, workflow dispatches |
| [GitLab](/requirements/installation-guidelines/catalog/connectors/gitlab.md) | Projects, pipelines, access tokens |
| [Bitbucket](/requirements/installation-guidelines/catalog/connectors/bitbucket.md) | Repositories, pipelines |
| [Microsoft Azure DevOps](/requirements/installation-guidelines/catalog/connectors/azure-devops.md) | Repositories, teams |

### Continuous integration

| Source | Entities brought into the Catalog |
| :----- | :-------------------------------- |
| [Jenkins](/requirements/installation-guidelines/catalog/connectors/jenkins.md) | Controller, folders, multibranch projects, pipelines with their stages, shared libraries, credentials metadata, plugins |

### Cloud providers

| Source | Entities brought into the Catalog |
| :----- | :-------------------------------- |
| [Microsoft Azure](/requirements/installation-guidelines/catalog/connectors/azure.md) | Cloud resources (compute, networking, storage, …) |
| [Google Cloud](/requirements/installation-guidelines/catalog/connectors/google-cloud.md) | Cloud resources (compute, networking, storage, DNS, GKE, Cloud Run, Cloud SQL, …) |

### Container platforms

| Source | Entities brought into the Catalog |
| :----- | :-------------------------------- |
| [Kubernetes](/requirements/installation-guidelines/catalog/connectors/kubernetes.md) | Cluster, namespaces, workloads, pods, services, network policies, Helm releases, Traefik ingress routes, cert-manager certificates |

### Mia-Platform Console

| Source | Entities brought into the Catalog |
| :----- | :-------------------------------- |
| [Mia-Platform Console](/requirements/installation-guidelines/catalog/connectors/mia-platform-console.md) | Projects, revisions, services, clusters |

### Artifact registries

| Source | Entities brought into the Catalog |
| :----- | :-------------------------------- |
| [Sonatype Nexus](/requirements/installation-guidelines/catalog/connectors/nexus.md) | Docker images |

### Security

| Source | Entities brought into the Catalog |
| :----- | :-------------------------------- |
| [Sysdig Secure](/requirements/installation-guidelines/catalog/connectors/sysdig.md) | Container-image vulnerabilities |

## Shaping what lands in the Catalog

The shape of the items a connector produces isn't fixed by the connector itself: what a source's data becomes in the Catalog is decided by **mappings**. There are two ways to get there:

- **Use the ready-made mappings.** Each connector ships **internal mappings** built for the Catalog's [built-in Item Types](/products/catalog/basic-concepts/20_item-types.md), ready to use out of the box. They are part of `ibdm` itself, one set per source, and you choose which ones run by name, with `--include-internal-mappings` and `--exclude-internal-mappings`: no mapping file is needed. The [Internal Mappings](https://github.com/mia-platform/ibdm/blob/main/docs/reference/20_internal-mappings.md) reference lists them all.
- **Map to your own Item Types.** Every source exposes a defined set of *data types* (for example, GitHub's `repository` and `workflow_run`). Starting from the data a source delivers, you can define [custom Item Types](/products/catalog/basic-concepts/20_item-types.md) and write your own mapping files, passed to `ibdm` with `--mapping-file`. They can run alongside the internal mappings, but they cannot write the built-in Item Types.

Selecting mappings, the mapping-file format and the full setup are covered in the [configuration reference](/requirements/installation-guidelines/catalog/connectors/00_overview.md#mappings).

## Authenticating a connector

Each connector authenticates to the Catalog as a **service account**, registered separately from the *Connector* item you create in the Catalog App — see [Connectors configuration & installation](/requirements/installation-guidelines/catalog/connectors/00_overview.md#wiring-ibdm-to-the-catalog) for the full setup.

## Where to go next

- [Connectors configuration & installation](/requirements/installation-guidelines/catalog/connectors/00_overview.md) — how to deploy `ibdm`, wire it to the Catalog, and write mapping files, plus the per-source configuration references.
- [Items](/products/catalog/basic-concepts/10_items.md) — the shape of the entities produced by connectors.
- [Item Types](/products/catalog/basic-concepts/20_item-types.md) — how to register custom kinds a connector can populate.
- [Relationships](/products/catalog/basic-concepts/60_relationships.md) — the graph connectors can feed.
- [Catalog App → Connectors](/products/catalog/usage/catalog-app.md#connectors) — how to create and inspect a connector record from the UI.
