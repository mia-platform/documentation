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

## What stays the same and what changes

Centralized User Management changes **where** the Console identities and roles are managed, not **how** the Console protects its resources.

What stays the same:

- **The Console resource hierarchy**: Company, Project and Environment.
- **The built-in Console roles** and what they grant: Company Owner, Project Administrator, Maintainer, Developer, Reporter and Guest.
- **The role assignment flow in the Console**: you still assign a Console role to a user, group or service account on a Company, a Project or an Environment, with the role hierarchy checks of the Console.
- **The existing access**: the migration carries over the users, groups, service accounts and role bindings of every Company, so nobody loses or gains access when you turn the feature on.

### At a glance

| Topic | Before (default) | After (Centralized User Management) |
|---|---|---|
| Users, groups and service accounts | Managed by the Console, separately from the rest of the Suite | Managed in Administration, shared with the other products of the Suite |
| Companies | A Console entity, separate from the tenants of the other products | Each Company is migrated into a tenant of its own: a Company is a tenant |
| SCIM provisioning | Not supported by the Console | Users and groups provisioned via SCIM apply to the Console too |
| User Management sections of the Console CMS | Available: bindings created by hand, custom Console roles built from a subset of the Console permissions | Removed: the same actions are done in Administration |
| Installation-wide CMS groups | Groups such as `console_cms` or `manage_users` | System roles in Administration |
| Custom Console roles | Created in the CMS at installation level, then bound to users or groups on specific Console resources | Created in Administration by a tenant, organization or super admin, for a single tenant |
| Company creation | **Create Company** in the Console and in the CMS | Removed: you create a tenant in Administration |
| Company level of the Console | **IAM**, **Users**, **Groups** and **Service Accounts** sections | **Users**, **Groups** and **Service Accounts** sections only, to assign and unassign Console roles |
| Project level of the Console | **IAM** section | **Users**, **Groups** and **Service Accounts** sections, to assign and unassign Console roles on the Project and its Environments |
| Adding users to a Company | Invite or add them from the Company **Users** section | Add them to the tenant in Administration |
| Authorization services | Console authorization services, with a `rond` sidecar that evaluates the policies | New services that use the same authorization as the other products of the Suite |

### Identities and Companies

Before, the Console kept its own users, groups, service accounts and Companies, apart from the rest of the Suite: for this reason the Console could not support [SCIM](/products/mia-platform-suite/scim_provisioning.md).

After, users, groups and service accounts are centralized in [Platform Administration](/products/mia-platform-suite/rbac_management.md), and each Console Company is migrated into a tenant of its own. On-premises installations have a single organization, `default`, and every Company becomes a tenant in it. The users and groups that your Identity Provider provisions via SCIM reach the Console too.

### Console CMS

The **User Management** sections of the Console CMS are removed. Before, they let you create role bindings by hand and create custom Console roles from a subset of the Console permissions. After, users, groups, service accounts, roles, permissions and role assignments are all managed from Administration.

The installation-wide CMS groups become **system roles** of the Console, which the Services chart seeds into RBAC Management and the migration assigns to the users who held the groups. You find them in the **Suite** section of Administration (see [System roles](/products/mia-platform-suite/rbac_management.md#suite-system-roles)):

| CMS group | System role |
|---|---|
| `console_cms` | Console CMS (`urn:mia-platform-internal:role:console:console-cms`): access to the Console CMS |
| `cmsmenu_admin` | CMS menu admin (`urn:mia-platform-internal:role:console:cmsmenu-admin`) |
| `manage_projects_configurations` | Manage projects configurations (`urn:mia-platform-internal:role:console:manage-projects-configurations`) |
| `manage_user_feedback` | Manage user feedback (`urn:mia-platform-internal:role:console:manage-user-feedback`) |
| `marketplace_admin` | Marketplace admin (`urn:mia-platform-internal:role:console:marketplace-admin`) |
| `manage_users` | Manage users (`urn:mia-platform-internal:role:console:manage-users`) |

The Console super user becomes the **Console Super User** system role (`urn:mia-platform-internal:role:console:console-super-user`).

### Custom Console roles

Before, only a user in the `manage_users` group or a Console super user could create custom roles, in the CMS. A custom role was defined once for the whole installation, and then bound to specific users or groups on specific Console resources of a Company.

After, custom Console roles belong to a single tenant and are created and assigned in Administration, as the custom roles of every other product of the Suite (see [How to assign roles and permissions](/products/mia-platform-suite/rbac_management.md#how-to-assign-roles-and-permissions)). A Company Owner cannot create or edit custom Console roles: in the Console they can only see which users have one.

The migration creates every custom role that had bindings in the CMS in each tenant where those bindings existed, and carries over the bindings.

### Creating a new Company

The **Create Company** button and flow are removed from the Console and from the CMS. When you open the Console, the list of Companies shows exactly the tenants where you have at least one Console role, so a new Company starts as a new tenant in Administration:

1. An **Organization Admin** or a **Super Admin** creates the tenant in Administration and adds you to it as a user.
2. An admin of the tenant in Administration (an Administration tenant admin, an Organization Admin or a Super Admin) assigns you the **Company Owner** Console role on the tenant (scope **Entire tenant**).
3. You open the Console: the new Company is in your list of Companies, with you as its Company Owner.
4. The other users of the organization are always added to the tenant from Administration, by an admin of the tenant: the Console cannot invite or add users.
5. From the **Users**, **Groups** and **Service Accounts** sections of the Company and of its Projects, you assign the Console roles to the identities of the tenant, on the Company, on its Projects or on their Environments, with the role hierarchy checks you already know.

### Where to assign the Console roles

You can assign the Console roles in two places:

- **In the Console (recommended)**: from the **Users**, **Groups** and **Service Accounts** sections of the Company and of the Project. The Console applies the hierarchy of its roles: on a Project you see the roles that the identities inherit from the Company, and you can give them a higher role on that Project or on one of its Environments, as before.
- **In Administration**: an Administration tenant admin can assign the Console roles to users, groups and service accounts of the tenant. Administration does not check the hierarchy of the Console roles, so use it mainly for roles on the whole Company.

In Administration, the scope of a Console role assignment says which Console resource it applies to:

| Scope in Administration | Console resource |
|---|---|
| **Entire tenant** | The whole Company, as when you assign a role at Company level in the Console |
| `/project/<projectId>` | A Project of the Company |
| `/project/<projectId>/environment/<environmentId>` | An Environment of a Project |

A group can currently be assigned a role only on the **Entire tenant** scope (see the [current limitations](/products/mia-platform-suite/rbac_management.md#current-limitations-v1522) of Administration).

### Console sections at Company and Project level

| Section | Before (default) | After (Centralized User Management) |
|---|---|---|
| Company **IAM** | Assign the roles of the Company identities | Removed |
| Company **Users**, **Groups**, **Service Accounts** | Create, invite, manage and remove the identities of the Company (see [Identity and Access Management](/products/console/identity-and-access-management/index.md)) | List only the identities of the tenant of the Company. You cannot add or remove identities, which are added to the tenant in Administration: you assign and unassign the Console roles, and you also see the custom Console roles that are assigned to them |
| Project **IAM** | Assign the roles of the identities on the Project and its Environments | Removed |
| Project **Users**, **Groups**, **Service Accounts** | Not available | List the identities of the tenant of the Company, with the roles they inherit from the Company. You assign and unassign the Console roles on the Project and on its Environments, with the same role hierarchy checks as before |

### Authorization services

Before, the Console evaluated its policies with its own authorization services: `authorization-service`, `rbac-standalone` and a `rond` sidecar (`rbac-service`) next to the Console services.

After, the Console uses the same authorization as the other products of the Suite: the Console chart deploys the `access-control` and `console-bff` services, which read identities and roles from RBAC Management, and stops deploying `authorization-service`, `rbac-standalone` and the `rond` sidecar.

## Requirements

- The Mia-Platform Home and Administration installed: the [Services chart](/requirements/installation-guidelines/shared-services/services/10_overview.md) (Homepage & RBAC), with RBAC Management and its PostgreSQL database.
- Mia-Platform v15.2.3 or later: the Services chart `0.6.0-preview.1` or later, the Console chart `15.2.3-beta.2` or later and the [Keycloak Realm Management chart](/requirements/installation-guidelines/shared-services/authn/keycloak-realm-management/10_overview.md) `0.1.59` or later.
- The `authz` and `console` products enabled in the Keycloak realm (`products.authz: true` and `products.console: true` in the Keycloak Realm Management values). With them, the realm already declares the Keycloak clients the Console uses in centralized mode, `console-iam`, `console-access-control` and `console-token-exchange`, and their `mia:authz` client scopes: no new Keycloak client is needed. They authenticate with signed JWTs, whose public keys the Console publishes at `<consoleUrl>/.well-known/jwks.json`.
- The seed hooks of the Services chart enabled, because they seed the Console roles and the Console service accounts into RBAC Management.
- A migration of the existing Console users, groups, service accounts and role bindings to RBAC Management, run with the migration scripts before you enable the flag in the Console chart. The [Console Centralized User Management guide](https://github.com/mia-platform/on-prem-charts/blob/release/15.2.x/docs/85-console-centralized-user-management.md) of the `on-prem-charts` reference repository says which scripts to run and how.

## How to enable it

You enable the feature chart by chart, in this order:

1. **Services**: set `consoleCentralizedUserManagement: true`. With the seed hooks enabled, the chart seeds the Console permissions, the built-in Console roles and the Console system roles into RBAC Management. The `console-iam` service account, which the Console uses to read identities and manage role assignments, is part of the default `hooks.seedServiceAccounts.data`: do not add it to `hooks.seedServiceAccounts.extraData`, where an entry already in `data` is rejected.
2. **Data migration**: back up the RBAC Management database and the Console `tenants` collection, then run the migration scripts. They write the Console users, groups, service accounts and role bindings into RBAC Management, then link each Console Company to its tenant.
3. **Console**: set `centralizedUserManagement.enabled: true` and `centralizedUserManagement.authzUrl` to the URL of the Services homepage, and provide the private keys of the `console-access-control` and `console-iam` clients. The chart deploys the `access-control` and `console-bff` services, stops deploying the previous Console authorization services, and the Console version upgrader turns on the Centralized User Management feature of the Console instance.

The values to set, the commands to run and the checks to make at each step are described in the [Console Centralized User Management guide](https://github.com/mia-platform/on-prem-charts/blob/release/15.2.x/docs/85-console-centralized-user-management.md) of the `on-prem-charts` reference repository.

See the [Services Helm values](/requirements/installation-guidelines/shared-services/services/helm-values/00_overview.md#console-centralized-user-management-preview) and the [Console Helm values](/requirements/installation-guidelines/console/self-hosted/helm-values/30_service-specific-configurations.md#centralized-user-management-preview) for all the keys.

## Rollback

1. Restore the backup of the RBAC Management database and of the Console `tenants` collection taken before the migration.
2. Release the Console chart again with `centralizedUserManagement.enabled: false`. The Console version upgrader removes the Centralized User Management feature of the Console instance, and the chart deploys the previous Console authorization services again.
3. Release the Services chart again with `consoleCentralizedUserManagement: false`.
