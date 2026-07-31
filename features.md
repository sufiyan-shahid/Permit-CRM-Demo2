# Aplify — Permit & Document Management Demo

Aplify digitizes the **contractor permit approval workflow** for a construction facility.
Contractors apply for *incoming* (materials/equipment/people entering the site) and *outgoing*
(returns/removals leaving the site) permits. Every application then moves through a **fixed
6-stage, cross-organization approval chain**, with a complete audit trail of every forward,
return, resubmission and rejection.

> This is a front-end prototype. All data is **in-memory seed data** (`src/data.js`) and every
> mutation lives in a Zustand store (`src/store.js`). Nothing is persisted to a backend.

---

## 1. Tech stack & architecture

| Layer | Choice |
|---|---|
| Framework | React 18 (`src/main.jsx`) |
| State | Zustand 4 — single global store (`src/store.js`) |
| Routing | Hash-based (`#/contractor`, `#/reviewer/case/P-2026-047`, ...) in `src/store.js` → `parseRoute` |
| Styling | Tailwind CSS 3 + custom design tokens (`src/index.css`, `tailwind.config.js`) |
| Icons | lucide-react |
| Build | Vite 5 (`npm run dev` / `npm run build`) |

**App shell** (`src/App.jsx`):
- Reads the current route + role from the store.
- Renders the **Landing page** (`src/screens/Landing.jsx`) when no role is chosen.
- Otherwise renders a `Layout` (sidebar + top bar) and the active screen.
- Guards navigation: a contractor role can only see contractor screens, a reviewer role only
  reviewer screens. Unknown routes fall back to each role's home.

**Data model** (a "permit"):
```
id, contractorId, type (incoming|outgoing), term (short|long),
title, purpose, requestedDate, durationDays, validFrom, validTo,
parentPermitId (for outgoing), stage (1–6), status,
vehicle, driver, materials[], passengers[], documents[], returnedFields[], history[]
```

---

## 2. The 6-stage approval chain

Defined once in `src/lib/stages.js` and reused by the stepper, queues, wizard and dashboard.

| Stage | Role | Organization | What happens |
|---|---|---|---|
| 1 | Contractor | Contractor | Prepare, save draft, submit or resubmit |
| 2 | FMCO | Facilities Management Co. | Completeness & readiness review |
| 3 | PMC | Project Management Consultant | Approve or **reject** (only role that can reject) |
| 4 | Fifty Investments | Fifty Investments | Owner review |
| 5 | CPPA | Central Permit & Procurement Authority | Records verification |
| 6 | Final Verification | Facility Operations | Final check & release (approve / return) |

**Statuses** (`STATUS_META`): `draft`, `submitted`, `in_review`, `returned`, `approved`, `rejected`.

**How a case moves through the chain, step by step:**

1. **Contractor submits** → status `submitted`, stage advances to 2, history records `submitted`.
2. **Each reviewer (FMCO → PMC → Fifty → CPPA)** sees the case in their queue and clicks
   *Approve & forward* → stage increments, status `in_review`, history records `forwarded`.
3. **Stage 6 (Final Verification)** decides:
   - *Approve & release* → status `approved` (the only way a permit is released).
   - *Return with comment* → the permit goes **back to Stage 1** as `returned`, so the
     contractor can correct and resubmit.
4. **PMC may also *Reject*** → status `rejected`. This is terminal: the application is closed.
5. **Any reviewer may *Return with comment*** → permit snaps back to Stage 1 as `returned`,
   with specific sections flagged for the contractor to fix.
6. **Contractor resubmits** → status `submitted`, stage 2 again, history records `resubmitted`.
   The full comment history and document versions are preserved.

Every transition appends an immutable entry to `permit.history` (actor, role, stage, timestamp,
event type, note), which is rendered as the **audit trail**.

---

## 3. Landing page & role identity

`src/screens/Landing.jsx` — the demo entry point. The client picks an identity:

- **View as Contractor** — choose one of 4 seeded contractors
  (NovaBuild, Atlas MEP, Gulf Coast Scaffolding, Meridian Fit-Out).
- **View as Reviewer** — choose one of 5 reviewer roles
  (FMCO, PMC, Fifty Investments, CPPA, Final Verification).

Selecting an identity sets `role`, `contractorId` / `reviewerRole` in the store and navigates to
the correct portal. The "Switch role" button (top bar / sidebar) returns to the landing page.
There is **no real authentication** — identity switching is the demo stand-in for login + RBAC.

---

## 4. Contractor features

### 4.1 My Permits list — `src/screens/contractor/ContractorHome.jsx`
- Shows only the logged-in contractor's permits, newest activity first.
- **Filter tabs**: All / Drafts / In review / Returned / Approved / Rejected (with counts).
- **Search** by permit ID or title.
- Six-dot **stage progress indicator** per row.
- Row actions depend on status:
  - `Draft` → **Continue draft** (reopens the wizard)
  - `Returned` → **Correct & resubmit** (reopens the wizard in resubmit mode)
  - Otherwise → **Track** (opens the permit detail page)

### 4.2 New permit wizard — `src/screens/contractor/Wizard.jsx`
A guided, validated multi-step form:

| Step | Fields / behavior |
|---|---|
| **Permit** | Type (Incoming / Outgoing), Term (Short = 1 day / Long = up to 30 days, min 5 days notice), requested start date (auto-computes the valid window), title, purpose (min 10 chars) |
| **Reconciliation** *(outgoing only)* | Link an approved **parent Incoming permit**; enter return quantities per material line. Live balances block over-returns |
| **Vehicle & Driver** | Plate, make, model, type; driver name, national ID, licence, phone (all mandatory) |
| **Materials & Equipment** | Add/remove lines (name, qty, unit, weight). For outgoing, extra items not tracked against the parent |
| **Passengers** | Optional manifest (name, ID type, ID no.) |
| **Documents** | Mock file picker adds versioned files (.xlsx / .pdf, auto `v1`, `v2`, ...) |
| **Review & Submit** | Full read-only summary of the application before sending |

- **Per-step validation** with inline errors; submission blocks on any invalid step and jumps
  back to the first bad one.
- **Save as draft** — persists the working copy (no submission), logged as `draft_saved`.
- **Resubmit mode**: opening a `returned` permit shows a banner quoting the reviewer's comment
  and the flagged sections; editing preserves comment history and document versions.

### 4.3 Permit detail — `src/screens/contractor/PermitDetail.jsx`
- **Approval chain stepper** (`src/components/Stepper.jsx`) — visual 6-stage progress with
  current-stage ring, done checkmarks, and a terminal "Approved" node.
- **Returned banner** — who returned it, at which stage, the reviewer's note, and the flagged
  section chips.
- Sections: **Permit details**, **Vehicle & Driver**, **Materials & Equipment**,
  **Passengers**, **Documents**, and **Full history & audit trail** (timeline).
- For outgoing permits, a **Reconciliation panel** shows the parent permit and per-material
  remaining balances, flagging any over-return.
- Sidebar: case info (submitted date, parent permit, reviewer stage), quick actions
  (edit & resubmit, download summary, copy ID — some are demo placeholders), and a
  "Next in line" status card.

---

## 5. Reviewer features

### 5.1 Review workspace — `src/screens/reviewer/ReviewerHome.jsx`
- **Role switcher** at the top (FMCO / PMC / Fifty / CPPA / Final Verification) — demo
  stand-in for reviewer login. Switching changes which cases appear in the queue.
- **Review queue** tab: all permits sitting at this role's stage with status
  `submitted` or `in_review`, sorted by most recent activity. Filter by search, contractor,
  or status. The sidebar shows a live **queue badge count**.
- **Dashboard** tab — see below.

### 5.2 Case review — `src/screens/reviewer/CaseReview.jsx`
The reviewer's decision screen for a single case:
- Same full case layout as the contractor (stepper, case summary, vehicle/driver, materials,
  passengers, documents) plus a **compact case timeline** in the sidebar.
- **Decision actions** depend on role:
  - All roles (stages 2–5): **Approve & forward** (moves to next stage) and
    **Return with comment** (back to Stage 1).
  - PMC only: also **Reject** (terminal).
  - Final Verification (stage 6): **Approve & release** or **Return with comment**.
- Every decision opens a modal:
  - Approve → optional internal note (stored on the audit trail).
  - Return → **required comment** + checkboxes to **flag sections** (vehicle, driver,
    materials, documents, other) that the contractor must fix.
  - Reject → **required reason** (terminal).
- After a decision, a **toast simulates an email notification** (e.g. "Email notification
  sent · to contractor"), then returns to the queue.

### 5.3 Dashboard — `src/screens/reviewer/Dashboard.jsx`
A facility-wide analytics view (not role-scoped):
- **KPI cards**: total applications, unscheduled (drafts), in review (stages 2–6),
  approved, returned.
- **6-stage pipeline bars** showing how many live applications sit at each stage.
- **Demo snapshot**: SLA (≤1 working day hand-off), average chain duration (3.1 days),
  return rate (22%), long-term permit count.
- **Full table**: every permit, filterable by contractor, status, and date range.
- **Export CSV** — downloads the filtered table as a real CSV
  (`src/lib/csv.js` handles quoting/escaping).

---

## 6. Outgoing permits & material reconciliation

Outgoing permits (returns/removals) are the system's most distinctive feature:

1. The contractor links a **parent Incoming permit** that they previously got approved.
2. For each parent material line, the system computes the running ledger
   (`src/lib/reconcile.js`):
   `returned` = sum of quantities from other live outgoing permits against that line;
   `balance` = parent quantity − already-returned (never below 0).
3. The wizard shows **received / already returned / remaining** per line and only allows
   quantities up to the remaining balance — over-returns are blocked.
4. The **ReconciliationPanel** component renders this on the permit detail page, the case
   review page and the wizard's review step. Balances update live as permits are approved.

Seed example: `P-2026-048` (return of 1,000 cement bags) was **returned by CPPA** because the
parent `P-2026-041` only had a remaining balance of 800 bags — demonstrating the guard rail.

---

## 7. Audit trail & timeline

`src/components/Timeline.jsx` renders `permit.history` chronologically. Each event shows:

- Event type icon + label: `submitted`, `forwarded`, `returned`, `resubmitted`, `rejected`,
  `approved`, `draft_saved`.
- Stage, date + time, actor name, role, and the reviewer's note (with color-coding: red for
  returns, rose for rejections, green for approvals).

The seed data (`src/data.js`) includes 10 permits deliberately covering every state:

| Permit | State to demo |
|---|---|
| `P-2026-041` | Fully approved incoming (parent) |
| `P-2026-049` | Fully approved outgoing return |
| `P-2026-048` | Outgoing, **returned** at CPPA (reconciliation error) |
| `P-2026-044` | Long-term incoming, returned once then resubmitted, at FMCO |
| `P-2026-047` | At Stage 4 (Fifty Investments) |
| `P-2026-051` | At Stage 6 (Final Verification), with passengers |
| `P-2026-052` | At Stage 3 (PMC) |
| `P-2026-053` | Long-term, at Stage 5 (CPPA) |
| `P-2026-045` | **Rejected** at Stage 3 (PMC) |
| `P-2026-050` | Draft, never submitted |

---

## 8. How to run the demo

```bash
npm install
npm run dev      # start Vite dev server
npm run build    # production build into dist/
```

Then open the printed local URL. Pick "View as Contractor" or "View as Reviewer" to begin.
To see the full outgoing flow, enter as contractor **NovaBuild** (they own the approved parent
permit `P-2026-041`).

---

## 9. What is mocked vs. real

| Capability | In this demo |
|---|---|
| Authentication / login | No — role + identity dropdowns simulate RBAC |
| Backend / persistence | No — Zustand store + seed data, lost on refresh |
| File upload | Mock picker that adds pre-set, versioned documents |
| Email notifications | Simulated via toasts |
| PDF download | Placeholder buttons |
| CSV export | **Real** (browser download) |
| Reconciliation math | **Real** (computed live in `src/lib/reconcile.js`) |

**Not in scope (noted on the landing page footer):** Android tablet gate check-in, EVA route
& obstruction management, utility management (water/STP/fuel/catering/waste), real
authentication & RBAC, live Excel parsing, and real email dispatch.
