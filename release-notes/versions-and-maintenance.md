---
id: versions-and-maintenance
title: Mia-Platform versions and maintenance
sidebar_label: Versions and maintenance
---

import GanttChart from "@site/src/components/Gantt/";
import VersionsMaintenance from "@site/src/config/versions-maintenance.json";

:::info
Starting from **November 19th, 2026**, Mia-Platform follows the release and maintenance process described in this page, which replaces the previous stable versions.

**Exception for v15.2**: v15.2.3 is the last planned v15 release for production, on both PaaS and On-Premises. See [Patches after v15.2.3](#patches-after-v1523).
:::

Mia-Platform releases two main versions every year:

- the **Major** release (for example v16.0), announced in May and generally available in June;
- the **Fall** release (for example v16.5), announced in October and generally available in November.

Every release reaches General Availability on PaaS and On-Premises at the same time.

## Release lifecycle

Each Major and Fall release goes through the following stages:

| Stage | What it means |
| --- | --- |
| **Preview** | The release is published with its official documentation, marked with a *Preview* badge. Use it to explore new features, not in production. After v15.2.3, v15.2 patches with bug fixes, improvements and small features are also released in Preview only. |
| **GA (General Availability)** | The release is promoted to production and becomes the default version of the documentation. It is the version we recommend for production installations and upgrades. |

After GA, a release receives patch versions (for example v16.0.1, v16.0.2, ...) for as long as it is in maintenance, as described below.

## Maintenance phases

### Active

The **latest GA release**, Major or Fall, is in the **Active** phase.

During this phase it receives continuous updates through patch versions, released potentially every two weeks. Patches include bug fixes, improvements and small features with a limited impact. v15.2 is an exception: see [Patches after v15.2.3](#patches-after-v1523).

The Active phase moves from one release to the next:

- when the Fall release reaches GA, the Major of the same year leaves the Active phase (for example, v16.0 moves to Maintenance when v16.5 reaches GA);
- when the next Major reaches GA, the Fall release leaves the Active phase (for example, v16.5 moves to Maintenance when v17.0 reaches GA).

When a release leaves the Active phase, it enters Maintenance.

:::tip
Always keep your production installation on the latest GA patch of the release in the Active phase. For v15.2, this is v15.2.3 or, if available, a later GA security patch.
:::

### Patches after v15.2.3

v15.2.3 is the last planned v15 release for production, on both PaaS and On-Premises. The next planned production release is v16.0, expected on June 17, 2027.

Until then, v15.2 patches are released as follows:

- **Bug fixes, improvements and small features** are released in Preview only. Use them to try out upcoming changes, not in production environments.
- **Critical security fixes** are still released as GA patches, for both PaaS and On-Premises.

From v16.0 onwards, the standard patch process applies again.

### Maintenance

A release enters **Maintenance** when it leaves the Active phase. The following versions are in Maintenance:

- the **Major of the current year**, once the Fall release reaches GA, until the next Major reaches GA (for example, v16.0 from the GA of v16.5 to the GA of v17.0);
- the **two previous Major versions**, each on the latest patch of its latest release (for example, when v16 is the current Major, v15 and v14).

A Major version in Maintenance phase means the latest patch of its latest release.

During this phase these versions receive **security patches** only, as stated in the [Version policy](/release-notes/info/version_policy).

When a new Major reaches GA, the oldest Major in Maintenance leaves it and no longer receives updates. In practice, a Fall release stays in Maintenance until the third Major after it reaches GA (for example, v15.2 until the GA of v18.0).

### Example

| Moment | Active | Maintenance | Out of maintenance |
| --- | --- | --- | --- |
| GA of v16.0 | v16.0 | v15, v14 | v13 and older |
| GA of v16.5 | v16.5 | v16.0, v15, v14 | v13 and older |
| GA of v17.0 | v17.0 | v16, v15 | v14 and older |

## Supported versions

The chart shows the phases of the currently supported and planned versions over time. Dates shown as a month only are not planned yet and may change.

<GanttChart config={VersionsMaintenance} />

The table reports the same versions with their dates.

<GanttChart config={VersionsMaintenance} renderAs="table" />

v15.2.x stays Active until v16.0 reaches GA. After v15.2.3, only critical security fixes are released as GA patches.

:::info
Dates may change. More precise dates will be reported in this page as each transition approaches.
:::

## What changed from stable versions

Until November 19th, 2026, Mia-Platform published a stable version every quarter, each with a Maintenance Time Window of about three months.

The concept of stable version has been replaced by **GA**: the latest GA is the version we recommend and the one you see by default in the documentation. Instead of a single quarterly window, maintenance now follows the phases described above: **Active** for the latest GA release, **Maintenance** for the Major of the current year after the Fall GA and for the two previous Major versions.

If you are currently on a stable version, upgrade to the latest GA patch of the release in the Active phase.
