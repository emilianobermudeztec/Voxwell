---
name: Orval hooks queryKey requirement
description: TanStack Query v5 with Orval-generated hooks requires explicit queryKey when overriding query options
---

**Rule:** When passing a `query` override object to Orval-generated hooks (useGet*), you must include `queryKey`.

**Why:** TanStack Query v5 types mark `queryKey` as required in `UseQueryOptions`. TypeScript raises TS2741 if you omit it.

**How to apply:**
- Import the generated query key helper: `getGet*QueryKey()`
- Include it in your query override: `{ queryKey: getGetPatientsQueryKey(), refetchInterval: 60_000, staleTime: 30_000 }`
- For parameterized queries: `getGetPatientHistoryQueryKey(id)`
