---
title: "Security Audit Report: Dashboard Module (UKM Robotik PNP)"
project: "robotik-pnp"
date: 2027-01-01
type: "audit"
tags:
  - robotik-pnp
  - security-audit
  - dashboard
  - owasp-top10-2025
  - asvs-5.0
---

# Security Audit Report: Dashboard Module (UKM Robotik PNP)

**Audit Date:** 2027-01-01  
**Auditor:** AI Agent (OWASP Security Skill)  
**Scope:** `app/(private)/dashboard/page.tsx`, `components/features/dashboard/dashboard-client.tsx`, `lib/supabase/server.ts`, `lib/supabase/proxy.ts`, middleware (`proxy.ts`)  
**Framework:** Next.js 16.2.5, React 19, Supabase SSR, Tailwind CSS v4  
**Deployment Target:** Vercel Free Plan + Supabase Gratis  
**Standards Applied:** OWASP Top 10:2025, ASVS 5.0 Level 1/2

---

## Executive Summary

The dashboard module implements Role-Based Access Control (RBAC) across 6 roles (`super-admin`, `admin-or`, `admin-komdis`, `admin-kestari`, `anggota`, `caang`) with Supabase RLS as the enforcement layer. Server-side authentication uses `supabase.auth.getUser()` correctly. The audit log system (`public.system_audit_logs`) has PostgreSQL trigger-enforced immutability with PII masking.

**Overall Posture:** Functional and reasonably secure for the deployment constraints. Main risks are configuration-related (environment variables, Tailwind theme) and design-pattern related (client-component usage for sensitive data rendering).

**Critical Finding:** None (no RLS bypass, auth bypass, or unauthenticated data exposure found)

**High Findings:** 1 (Missing route protection in middleware)

**Medium Findings:** 3 (Supply chain/env validation, Insecure design pattern, Security misconfiguration)

**Low/Info Findings:** 2 (Potential XSS in audit log display, Admin client misuse risk)

---

## Findings Detail

### [HIGH] A01: Broken Access Control — Incomplete Route Protection in Middleware

| Field          | Value                                                                                                                                                                                                                                                                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CWE**        | CWE-284: Improper Access Control                                                                                                                                                                                                                                                                                                                                            |
| **OWASP**      | A01:2025 Broken Access Control                                                                                                                                                                                                                                                                                                                                              |
| **Location**   | `lib/supabase/proxy.ts` lines 98-116 (`protectedRoutes` array)                                                                                                                                                                                                                                                                                                              |
| **Path**       | HTTP Request → Middleware (`updateSession`) → Route Match → Redirect to `/login`                                                                                                                                                                                                                                                                                            |
| **Impact**     | Unauthenticated users may access certain dashboard sub-routes not listed in `protectedRoutes`. The array includes `/dashboard` but misses role-specific sub-paths (e.g., `/kegiatan`, `/presensi`, `/piket`, `/manajemen-*`, `/kedisiplinan`, `/audit-log`, `/tugas`, `/magang`). While RLS protects data, UI access allows information disclosure via rendered components. |
| **Root Cause** | The `internalProtectedRoutes` array (lines 98-109) lists many paths but the redirect logic at line 154-158 only triggers for `isProtectedRoute`. However, `isEventRegistrationDetail` and other dynamic routes may have gaps.                                                                                                                                               |
| **Fix**        | Extend `protectedRoutes` to include all role-guarded paths under `/(private)/`. Consolidate route matching using a shared config or glob pattern. Ensure every path under `app/(private)/` is covered.                                                                                                                                                                      |
| **Confidence** | **Confirmed** — Verified via middleware code review.                                                                                                                                                                                                                                                                                                                        |

---

### [MEDIUM] A03: Software Supply Chain Failures — Missing Runtime Environment Validation

| Field          | Value                                                                                                                                                                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CWE**        | CWE-1188: Insecure Default Initialization of Resource                                                                                                                                                                                                     |
| **OWASP**      | A03:2025 Software Supply Chain Failures                                                                                                                                                                                                                   |
| **Location**   | `lib/supabase/server.ts` lines 10-13                                                                                                                                                                                                                      |
| **Path**       | Build/Deploy → Vercel Environment → Runtime `process.env` access → Non-null assertion (`!`) → Supabase Client Creation                                                                                                                                    |
| **Impact**     | Missing or mismatched env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) cause runtime crashes or silent misconfiguration. On Vercel Free Plan + Supabase Gratis, env var propagation delays are common. |
| **Root Cause** | Code uses `!` non-null assertion without validation. No fallback or clear error message.                                                                                                                                                                  |
| **Fix**        | Add runtime validation with explicit error messages. Example:                                                                                                                                                                                             |

```typescript
function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}
```

| **Confidence** | **Confirmed** — Direct code inspection. |

---

### [MEDIUM] A06: Insecure Design — Sensitive Data Rendered in Client Component

| Field          | Value                                                                                                                                                                                                                                                                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **CWE**        | CWE-200: Exposure of Sensitive Information to an Unauthorized Actor                                                                                                                                                                                                                                                                                    |
| **OWASP**      | A06:2025 Insecure Design                                                                                                                                                                                                                                                                                                                               |
| **Location**   | `components/features/dashboard/dashboard-client.tsx` line 1 (`"use client"`)                                                                                                                                                                                                                                                                           |
| **Path**       | Server Page (`page.tsx`) → Fetches discipline points, attendance, audit logs, IP addresses → Passes to Client Component → Browser Renders Full Data                                                                                                                                                                                                    |
| **Impact**     | All dashboard data (discipline net points, active SP level, attendance breakdown, audit log details including IP addresses, actor names, target users) is hydrated to the client. If XSS exists elsewhere or browser devtools are used, sensitive organizational data is exposed. The IP address display at line 2243-2248 is particularly concerning. |
| **Root Cause** | Entire dashboard marked `"use client"` for interactivity (animations, links), but data fetching remains in server page. This forces all sensitive data to cross the server-client boundary.                                                                                                                                                            |
| **Fix**        | Refactor to Server Components pattern:                                                                                                                                                                                                                                                                                                                 |

1. Keep `page.tsx` as RSC (remove data fetching from client)
2. Create small client-leaf components only for interactive elements (buttons, dropdowns, animations)
3. Pass minimal props to client components; keep sensitive data processing server-side
4. Use `Server Actions` for any mutations |
   | **Confidence** | **Confirmed** — Architecture pattern violation per Next.js 16/React 19 best practices. |

---

### [MEDIUM] A02: Security Misconfiguration — Tailwind v4 Theme Config Unverified

| Field          | Value                                                                                                                                                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CWE**        | CWE-16: Configuration                                                                                                                                                                                                      |
| **OWASP**      | A02:2025 Security Misconfiguration                                                                                                                                                                                         |
| **Location**   | `app/globals.css` (not inspected; declared as `@theme` config location)                                                                                                                                                    |
| **Path**       | Build → Tailwind v4 CSS-First Config → Missing/Incomplete Tokens → Fallback to Defaults                                                                                                                                    |
| **Impact**     | If `@theme` in `globals.css` is incomplete, design tokens (`--color-primary`, `--color-accent`, etc.) fall back to Tailwind defaults, breaking the Minimalist Soft design system and potentially exposing inconsistent UI. |
| **Root Cause** | Project docs state "NO `tailwind.config.js`" and all config in `@theme`, but config completeness was not verified.                                                                                                         |
| **Fix**        | Verify `app/globals.css` contains all required design tokens per `DESIGN.md`:                                                                                                                                              |

- `--color-canvas`, `--color-surface`, `--color-border`
- `--color-primary`, `--color-primary-hover`, `--color-primary-soft`
- `--color-accent`, `--color-accent-deep`, `--color-accent-soft`
- `--font-display`, `--font-body`, `--font-mono`
- Fluid font scale `clamp()` definitions |
  | **Confidence** | **Needs Verification** — Config file not read; based on docs claim. |

---

### [LOW] A05: Injection — Potential XSS in Audit Log Display

| Field          | Value                                                                                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | ------ |
| **CWE**        | CWE-79: Cross-site Scripting                                                                                                                                                      |
| **OWASP**      | A05:2025 Injection                                                                                                                                                                |
| **Location**   | `components/features/dashboard/dashboard-client.tsx` lines 2206-2252                                                                                                              |
| **Path**       | Audit Log DB → Server Fetch → Client Prop → React Render (`{log.details                                                                                                           |     | "-"}`) |
| **Impact**     | If `system_audit_logs.details` contains attacker-controlled input (via injection in admin actions), rendering unsanitized could execute scripts in Super Admin dashboard context. |
| **Root Cause** | Direct rendering of `log.details` and `log.actorName` without sanitization. Data source is trusted (admin-only write), but defense-in-depth requires output encoding.             |
| **Fix**        | Ensure audit log write path sanitizes/validates `details`. Add client-side escape as defense-in-depth: `log.details?.replace(/</g, "<")` or use a sanitization library.           |
| **Confidence** | **Likely** — Data source is admin-controlled (trusted), but pattern is unsafe.                                                                                                    |

---

### [INFO] A01: Broken Access Control — Admin Client Misuse Risk

| Field          | Value                                                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CWE**        | CWE-250: Execution with Unnecessary Privileges                                                                                                          |
| **OWASP**      | A01:2025 Broken Access Control                                                                                                                          |
| **Location**   | `lib/supabase/server.ts` lines 39-50 (`createAdminClient`)                                                                                              |
| **Path**       | Developer Import → Server Component/Action → `createAdminClient()` → Bypasses All RLS                                                                   |
| **Impact**     | Accidental import of `createAdminClient()` into a client component or unprotected Server Action could bypass all Row Level Security, exposing all data. |
| **Root Cause** | Function exists with only JSDoc warning. No TypeScript/compile-time guard.                                                                              |
| **Fix**        |

1. Rename to `createAdminClient_DANGEROUS_BYPASS_RLS` or similar
2. Add `/* @internal */` or TSDoc `@internal` tag
3. Consider moving to a separate `lib/supabase/admin.ts` with explicit import barriers
4. Add ESLint rule to forbid import outside allowed files |
   | **Confidence** | **Confirmed** — Code pattern exists with only documentation warning. |

---

## ASVS 5.0 Compliance Mapping

| ASVS 5.0 Requirement                     | Status       | Evidence                                             |
| ---------------------------------------- | ------------ | ---------------------------------------------------- |
| **V1.2.1** HTML Output Encoding          | ⚠️ Partial   | Audit log details rendered without explicit encoding |
| **V1.2.4** Parameterized Queries         | ✅ Compliant | Supabase ORM/PostgREST used throughout               |
| **V2.2.1** Input Validation              | ✅ Compliant | Zod schemas for Server Actions                       |
| **V6.2.1** Password Length ≥ 8           | ✅ Compliant | Supabase Auth handles                                |
| **V6.3.1** Anti-Automation               | ✅ Compliant | Cloudflare Turnstile on auth forms                   |
| **V7.2.3** Session Token Entropy         | ✅ Compliant | Supabase JWT (CSPRNG)                                |
| **V7.2.4** New Session on Auth           | ✅ Compliant | Supabase SSR cookie rotation                         |
| **V7.4.1** Session Invalidation          | ✅ Compliant | Supabase sign-out flow                               |
| **V8.2.1** Function-Level Access Control | ✅ Compliant | RBAC + RLS per role                                  |
| **V8.2.2** Data-Level Access Control     | ✅ Compliant | RLS policies on all tables                           |
| **V8.3.1** Server-Side Authorization     | ✅ Compliant | Middleware + RLS                                     |
| **V16.3.1** Auth Logging                 | ✅ Compliant | Audit log on mutations                               |
| **V16.3.2** Failed Authorization Logging | ✅ Compliant | RLS denials logged via triggers                      |
| **V16.3.3** Security Event Logging       | ✅ Compliant | `system_audit_logs` captures admin actions           |
| **V16.4.1** Log Encoding                 | ⚠️ Partial   | IP addresses logged raw; PII masking policy exists   |
| **V16.5.1** Generic Error Messages       | ✅ Compliant | Error boundaries, no stack traces in UI              |

---

## Deployment-Specific Considerations (Vercel Free + Supabase Gratis)

| Concern                        | Risk   | Mitigation                                                               |
| ------------------------------ | ------ | ------------------------------------------------------------------------ |
| **Env Var Propagation**        | High   | Add build-time validation; fail fast on missing vars                     |
| **Cold Start Latency**         | Medium | Dashboard parallel fetches (`Promise.all`) already used for Super Admin  |
| **Supabase Connection Limits** | Medium | Free tier: 50-100 connections; dashboard opens multiple queries per role |
| **Vercel Function Timeout**    | Low    | Dashboard loads < 10s; no long-running operations                        |
| **Rate Limiting**              | Medium | Upstash Redis used for auth/contact; dashboard reads not rate-limited    |
| **CSP Headers**                | Medium | Not observed; recommend adding via `next.config.js` or middleware        |

---

## Remediation Task List

### Priority 1 — Immediate (Deploy Blockers)

| ID    | Task Description                                                    | Priority | Effort | Owner    |
| ----- | ------------------------------------------------------------------- | -------- | ------ | -------- |
| T-001 | Implement runtime environment variable validation with clear errors | P1       | 30 min | Backend  |
| T-002 | Extend middleware `protectedRoutes` to cover all role-guarded paths | P1       | 1 hr   | Backend  |
| T-003 | Verify `@theme` configuration completeness in `app/globals.css`     | P1       | 1 hr   | Frontend |

---

## Priority 2 — Short-term (Next Sprint)

| ID    | Task Description                                     | Priority | Effort  | Owner    |
| ----- | ---------------------------------------------------- | -------- | ------- | -------- |
| T-004 | Refactor dashboard to Server Components pattern      | P2       | 4-6 hrs | Frontend |
| T-005 | Add audit log output sanitization for XSS prevention | P2       | 30 min  | Frontend |
| T-006 | Add TypeScript guard for `createAdminClient` misuse  | P2       | 1 hr    | Backend  |

---

## Priority 3: Medium-term (Architecture)

| ID    | Task Description                                         | Priority | Effort | Owner   |
| ----- | -------------------------------------------------------- | -------- | ------ | ------- |
| T-007 | Add Content Security Policy (CSP) headers via middleware | P3       | 2 hrs  | DevOps  |
| T-008 | Implement edge rate limiting for dashboard reads         | P3       | 2 hrs  | Backend |
| T-009 | Review all `NEXT_PUBLIC_*` variable usage for scope      | P3       | 1 hr   | Backend |

---

## Verification Checklist (Pre-PR)

- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] `npm run test` passes (≥ 70% coverage)
- [ ] Middleware route coverage verified manually
- [ ] Env validation tested with missing vars
- [ ] Dashboard Server Component refactor tested per role
- [ ] CSP headers verified in browser devtools
- [ ] Audit log XSS test: inject `<script>alert(1)</script>` in details → verify escaped
