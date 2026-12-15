---
id: centralized-user-management
title: Centralized User Management (Preview)
sidebar_label: Centralized User Management (Preview)
---

# Centralized User Management (Preview)

Centralized User Management moves the users, groups, service accounts and roles of the Console to [Platform Administration](/products/mia-platform-suite/rbac_management.md), the same place that already manages identities and access for the other products of the Mia-Platform Suite. Once enabled, Administration becomes the single place for user management across the whole Suite, and the users and groups that your Identity Provider provisions through [SCIM](/products/mia-platform-suite/scim_provisioning.md) apply to the Console too.

:::caution Preview, disabled by default
Centralized User Management is a **Preview** feature, protected by feature flags in the Helm charts. **The flags are disabled by default.**

If you do not enable them, nothing changes: the Console keeps managing its own users, groups, service accounts and roles as it always did, and Administration keeps managing only the other products of the Suite, without the Console. You can keep this setup and upgrade as usual.

The centralized model becomes the default in Mia-Platform v16. The flags let you adopt it earlier.
:::

## What changes when you enable it

- **Console CMS**: the User Management sections of the CMS are turned off.
- **Console, Users, Groups and Service Accounts sections**: they show the identities of the tenant that the Company is linked to in Administration. Users are no longer invited to or removed from the Company in the Console: you only assign and unassign the Console roles, scoped to the Company, its Projects or its Environments.
- **Administration**: you view and manage the Console identities and roles, custom roles included, from the Administration section of the tenant.
- **SCIM**: users and groups provisioned via SCIM are also applied to the Console.
- **Companies**: each Company is linked to a tenant in Administration. The old installation-wide CMS groups become system roles, and the custom Console roles are created in the tenants that use them.
- **Company creation**: the Create Company function of the Console is turned off, because a new Company follows the creation of a new tenant in Administration.

## Requirements

- The [Services chart](/requirements/installation-guidelines/shared-services/services/10_overview.md) (Homepage & RBAC Layer) installed, because RBAC Management becomes the source of identities and roles for the Console.
- The preview (beta) versions of the Console chart (15.2.3) and of the Services chart (0.6.0), and the [Keycloak Realm Management chart](/requirements/installation-guidelines/shared-services/authn/keycloak-realm-management/10_overview.md) 0.1.57 or later.
- A migration of the existing Console users, groups, roles and role bindings to RBAC Management. Contact Mia-Platform to plan it before you enable the feature.

## How to enable it

The feature is enabled chart by chart, in this order.

### 1. Keycloak Realm Management

With the Console product enabled, the chart declares the Keycloak clients the Console needs in centralized mode: `console-access-control`, `console-iam` and `console-token-exchange`. Enable the flag in the `keycloak-realm-management` values:

```yaml
options:
  consoleCentralizedUserManagement: true
products:
  console: true
urls:
  console: "https://console.your-domain.com"
```

### 2. Services

Enable the flag and the seed hooks. With the flag, the hooks seed the Console permissions, the built-in Console roles and the Console system roles into RBAC Management. Add the `console-iam` system service account, which the Console uses to read identities and manage role assignments:

```yaml
consoleCentralizedUserManagement: true

products:
  console:
    enabled: true

hooks:
  seedAuthzResources:
    enabled: true
  seedSystemRoles:
    enabled: true
  seedBuiltinGroups:
    enabled: true
  seedServiceAccounts:
    enabled: true
    products:
      console:
        url: "https://console.your-domain.com"
    extraData:
      console-iam:
        clientName: "Console IAM"
        product: console
        systemRoles:
          - name: "urn:mia-platform-internal:role:authz:iam:manager"
            applied_to_scopes:
              - "/products/console"
          - name: "urn:mia-platform-internal:role:authz:identities:viewer"
        defaultClientScopes:
          - "mia:authz"
          - service_account
```

See the [Services Helm values](/requirements/installation-guidelines/shared-services/services/helm-values/00_overview.md#console-centralized-user-management-preview) for details.

### 3. Migrate the Console data

Run the migration of the Console users, groups, roles and role bindings to RBAC Management, together with Mia-Platform.

### 4. Console

Enable `centralizedUserManagement` in the Console values and point it to RBAC Management. The chart then deploys two new services, `access-control` and `console-bff`, and stops deploying the previous Console authorization services:

```yaml
centralizedUserManagement:
  enabled: true
  # RBAC Management gRPC endpoint, used by access-control
  authzUrl: "http://rbac-management.<services namespace>.svc.cluster.local:50051"
  consoleBff:
    config:
      # RBAC Management REST base URL
      authzBaseUrl: "http://rbac-management.<services namespace>.svc.cluster.local"
  secrets:
    accessControlKeys:
      privateKey: "<private key of the console-access-control client>"
    consoleBffKeys:
      privateKey: "<private key of the console-iam client>"
```

The Console version upgrader receives the flag and turns on the Centralized User Management feature activation of the Console instance.

See the [Console Helm values](/requirements/installation-guidelines/console/self-hosted/helm-values/30_service-specific-configurations.md#centralized-user-management-preview) for all the keys.

## Rollback

1. Restore the RBAC Management database backup taken before the migration.
2. Disable the Centralized User Management feature activation of the Console.
3. Release the Console chart again with `centralizedUserManagement.enabled: false`.
4. Release the Services chart again with `consoleCentralizedUserManagement: false`.
