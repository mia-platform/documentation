---
id: centralized-user-management
title: Centralized User Management (Preview)
sidebar_label: Centralized User Management (Preview)
---

Centralized User Management moves the users, groups, service accounts and roles of the Console to [Platform Administration](/products/mia-platform-suite/rbac_management.md), the same place that already manages identities and access for the other products of the Mia-Platform Suite. Once enabled, Administration becomes the single place for user management across the whole Suite, and the users and groups that your Identity Provider provisions through [SCIM](/products/mia-platform-suite/scim_provisioning.md) apply to the Console too.

:::caution Preview, disabled by default
Centralized User Management is a **Preview** feature, protected by feature flags in the Helm charts. **The flags are disabled by default.**

If you do not enable them, nothing changes: the Console keeps managing its own users, groups, service accounts and roles as it always did, and Administration keeps managing only the other products of the Suite, without the Console. You can keep this setup and upgrade as usual.

The centralized model becomes the default in Mia-Platform v16. The flags let you adopt it earlier.
:::

:::danger Home and Administration are required
Centralized User Management is available only to installations that run the Mia-Platform Home and its Administration, that is the [Services chart](/requirements/installation-guidelines/shared-services/services/10_overview.md), with the `authz` product enabled in the Keycloak realm. Administration, through RBAC Management, becomes the only place where the Console users, groups, service accounts and roles live, and the Keycloak clients of the Console reach it through the `mia:authz` client scopes, which the realm declares only with the `authz` product.

**Installations that run only the Console cannot enable it**: they keep the Console user management, with the flags disabled.
:::

## What changes when you enable it

- **Console CMS**: the User Management sections of the CMS are turned off.
- **Console, Users, Groups and Service Accounts sections**: they show the identities of the tenant that the Company is linked to in Administration. Users are no longer invited to or removed from the Company in the Console: you only assign and unassign the Console roles, scoped to the Company, its Projects or its Environments.
- **Administration**: you view and manage the Console identities and roles, custom roles included, from the Administration section of the tenant.
- **SCIM**: users and groups provisioned via SCIM are also applied to the Console.
- **Companies**: each Company is linked to a tenant in Administration. On-premises installations have a single organization, `default`, and each Company gets its own tenant in it. The old installation-wide CMS groups become system roles, and the custom Console roles are created in the tenants that use them.
- **Company creation**: the Create Company function of the Console is turned off, because a new Company follows the creation of a new tenant in Administration.

## Requirements

- The Mia-Platform Home and Administration installed: the [Services chart](/requirements/installation-guidelines/shared-services/services/10_overview.md) (Homepage & RBAC), with RBAC Management and its PostgreSQL database.
- Mia-Platform v15.2.3 or later: the Services chart `0.6.0-preview.1` or later, the Console chart `15.2.3-beta.2` or later and the [Keycloak Realm Management chart](/requirements/installation-guidelines/shared-services/authn/keycloak-realm-management/10_overview.md) `0.1.59` or later.
- The `authz` and `console` products enabled in the Keycloak realm (`products.authz: true` and `products.console: true` in the Keycloak Realm Management values). With them, the realm already declares the Keycloak clients the Console uses in centralized mode, `console-iam`, `console-access-control` and `console-token-exchange`, and their `mia:authz` client scopes: no new Keycloak client is needed. They authenticate with signed JWTs, whose public keys the Console publishes at `<consoleUrl>/.well-known/jwks.json`.
- The seed hooks of the Services chart enabled, because they seed the Console roles and the Console service accounts into RBAC Management.
- A migration of the existing Console users, groups, service accounts and role bindings to RBAC Management, run with the `002-console-authz` migration script before you enable the flag in the Console chart.

The organization migration script (`001-organizations`) is not needed on on-premises installations: it moves the Keycloak organizations of the Mia-Platform PaaS into RBAC Management. On-premises installations have only the `default` organization, which that script never changes, and the system roles are seeded by the Services chart.

## How to enable it

You enable the feature chart by chart, in this order:

1. **Services**: set `consoleCentralizedUserManagement: true`. With the seed hooks enabled, the chart seeds the Console permissions, the built-in Console roles and the Console system roles into RBAC Management. The `console-iam` service account, which the Console uses to read identities and manage role assignments, is part of the default `hooks.seedServiceAccounts.data`: do not add it to `hooks.seedServiceAccounts.extraData`, where an entry already in `data` is rejected.
2. **Data migration**: back up the RBAC Management database and the Console `tenants` collection, then run the `002-console-authz` migration. It writes the Console users, groups, service accounts and role bindings into RBAC Management, then links each Console Company to its tenant.
3. **Console**: set `centralizedUserManagement.enabled: true` and `centralizedUserManagement.authzUrl` to the URL of the Services homepage, and provide the private keys of the `console-access-control` and `console-iam` clients. The chart deploys the `access-control` and `console-bff` services, stops deploying the previous Console authorization services, and the Console version upgrader turns on the Centralized User Management feature of the Console instance.

The values to set, the commands to run and the checks to make at each step are described in the [Console Centralized User Management guide](https://github.com/mia-platform/on-prem-charts/blob/release/15.2.x/docs/85-console-centralized-user-management.md) of the `on-prem-charts` reference repository.

See the [Services Helm values](/requirements/installation-guidelines/shared-services/services/helm-values/00_overview.md#console-centralized-user-management-preview) and the [Console Helm values](/requirements/installation-guidelines/console/self-hosted/helm-values/30_service-specific-configurations.md#centralized-user-management-preview) for all the keys.

## Rollback

1. Restore the backup of the RBAC Management database and of the Console `tenants` collection taken before the migration.
2. Release the Console chart again with `centralizedUserManagement.enabled: false`. The Console version upgrader removes the Centralized User Management feature of the Console instance, and the chart deploys the previous Console authorization services again.
3. Release the Services chart again with `consoleCentralizedUserManagement: false`.
