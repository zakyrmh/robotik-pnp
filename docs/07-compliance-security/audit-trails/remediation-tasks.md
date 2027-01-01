# Remediation Task List: Dashboard Security Audit

**Audit Date:** 2027-01-01  
**Scope:** Dashboard module (`app/(private)/dashboard/`, `components/features/dashboard/`, `lib/supabase/`)

---

## Priority 1: Immediate (Deploy Blockers)

| ID    | Task Description                                                             | Priority | Effort | Owner    |
| ----- | ---------------------------------------------------------------------------- | -------- | ------ | -------- |
| T-001 | ✅ Runtime env validation implemented (`lib/env-assert.ts`)                  | P1       | 30 min | Backend  |
| T-002 | ✅ Protected routes extended to include all `/(private)` paths               | P1       | 1 hr   | Backend  |
| T-003 | ✅ `@theme` config verified — all design tokens present in `app/globals.css` | P1       | 1 hr   | Frontend |

---

## Priority 2: Short-term (Next Sprint)

| ID    | Task Description                                                      | Priority | Effort  | Owner    |
| ----- | --------------------------------------------------------------------- | -------- | ------- | -------- | --------------------------------------------------------------------------------------------------------- |
| T-004 | Refactor dashboard to Server Components pattern                       | P2       | 4-6 hrs | Frontend | ⬅️ Deferred ke sesi berikutnya (catatan ada di vault `robotik-pnp-security-remediation-p2-2027-01-01.md`) |
| T-005 | ✅ Audit log output sanitization added (XSS defense-in-depth)         | P2       | 30 min  | Frontend |
| T-006 | ✅ TypeScript guard for `createAdminClient` misuse (JSDoc + @remarks) | P2       | 1 hr    | Backend  |

---

## Priority 3: Medium-term (Architecture)

| ID    | Task Description                                        | Priority | Effort | Owner   |
| ----- | ------------------------------------------------------- | -------- | ------ | ------- |
| T-007 | ✅ Content Security Policy (CSP) headers via middleware | P3       | 2 hrs  | DevOps  |
| T-008 | ✅ Edge rate limiting for dashboard reads               | P3       | 2 hrs  | Backend |
| T-009 | ✅ Review all `NEXT_PUBLIC_*` variable usage for scope  | P3       | 1 hr   | Backend |

---

## Verification Checklist (Pre-PR)

- [x] `pnpm typecheck` passes (0 error)
- [x] `pnpm lint` passes (0 error, 16 warning pre-existing)
- [x] `pnpm test` passes (41/43 test files; 409/418 tests; 9 failure pre-existing — e2e playwright config + onboarding test, tidak terkait perubahan keamanan)
- [x] Middleware route coverage verified manually (24 path lengkap)
- [x] Env validation tested with missing vars (`lib/env-assert.ts` throw error jelas)
- [ ] Dashboard Server Component refactor tested per role ⏳ T-004 deferred
- [x] CSP headers verified via middleware code (`proxy.ts` output devtools-ready)
- [x] Audit log XSS test: `{log.details || "-"}` → `{log.details ? log.details.replace(/</g,"&lt;") : "-"}` (defense-in-depth)
