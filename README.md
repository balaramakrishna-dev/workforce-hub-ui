# Project Management UI (Frontend)

The web client for an internal **employee, project and resource management platform**. It covers employee administration, practices (departments), client and project management, team allocation, resource tracking, and administration of other internal apps that use this platform for single sign-on.
<img width="1918" height="961" alt="image" src="https://github.com/user-attachments/assets/ca1c84a1-f085-4957-aa2a-b5cb8eb1c61a" />



Backend: [workforce-hub-api](https://github.com/balaramakrishna-dev/workforce-hub-api) (FastAPI).

> **Try it in one command.** The app starts in **demo mode** by default: no backend, no Microsoft account, no sign-in. You land on the dashboard as a demo super admin, and every screen is filled with fictional sample data (see [Demo mode](#demo-mode)).
>
> The branding is a placeholder (`Northwind Technologies`). See [Branding](#branding).

---

## Features

| Area | Route | What users can do |
|---|---|---|
| **Login** | `/login` | Sign in with Microsoft (Entra ID) |
| **Dashboard** | `/dashboard` | Headline numbers (active projects, employees, billable utilisation, bench), active projects, allocation mix, open tasks |
| **My Tasks / Calendar** | `/tasks`, `/calendar` | Kanban task board and a monthly calendar of delivery events *(UI only; no backend API yet)* |
| **All Projects** | `/all-projects` | Search and filter projects by status, priority, client and practice. Create and edit projects, with project codes generated automatically |
| **Project detail** | `/all-projects/projects/[id]` | Project summary cards, team table, add/edit/remove members (role, allocation type, substitute, dates), membership history timeline |
| **Resource Tracking** | `/resource-tracking` | A view across the organization of each employee's allocations (billable / buffer / contract buffer), including people on the bench |
| **Practices** | `/practices` | Create practices with a code and colour, and assign a Practice Head *(super admin)* |
| **Team Members** | `/users` | Browse the employee directory |
| **Invitations** | `/invitations` | Invite people by email with a role, then resend or cancel *(UI only)* |
| **Employee Management** | `/admin/employees` | Change system roles, activate/deactivate, sync from Microsoft 365 *(super admin)* |
| **Client Management** | `/admin/clients` | CRUD for customers *(super admin)* |
| **Applications** | `/admin/applications`, `/admin/applications/[id]` | Register internal apps, see or regenerate API keys, manage app roles and user role assignments *(super admin)* |
| **Role Management** | `/admin/roles` | System roles and a permission matrix *(super admin)* |
| **Settings** | `/settings`, `/preferences` | Notification and display preferences *(UI only)* |
| **Profile / Sessions** | `/profile`, `/sessions` | Profile synced from Microsoft, and signed-in devices |

Sidebar items are filtered by the signed-in user's role (`constants/navigation.ts`).

---

## Tech stack

- **Next.js 16** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS v4**
- **Axios** with interceptors for auth and token refresh
- **lucide-react** icons, **lottie-react** animations, **nprogress** route progress bar
- Docker (`output: "standalone"`), deployed to **Google Cloud Run** by GitHub Actions

---

## Architecture

```
app/  (routes)                 ← Pages. Thin; compose feature components
  │
components/<feature>/          ← Feature UI: lists, forms, filters, badges, sheets
components/ui/                 ← Reusable design-system primitives
  │
context/AuthContext.tsx        ← Global auth state (current user, login, logout)
hooks/                         ← Reusable data hooks (e.g. usePractices)
  │
services/*Service.ts           ← One module per backend resource (typed API calls)
services/api.ts                ← Shared Axios instance + interceptors
  │
types/*.types.ts               ← Types that mirror the backend schemas
constants/                     ← Endpoints, navigation, labels, colours, branding
utils/                         ← Formatting and localStorage helpers
lib/demo/                      ← Demo mode: sample data + in-browser mock backend
```

### Folder layout

```
app/
├── layout.tsx                  # Root: fonts, metadata, ToastProvider, AuthProvider, OfflineDetector
├── page.tsx                    # Redirects to /login
├── login/                      # Microsoft sign-in screen
├── auth/callback/              # Receives tokens from the backend redirect and stores them
├── not-found.tsx               # 404 animation
└── (dashboard)/                # Route group: everything behind auth, wrapped in DashboardLayout
    ├── (main)/                 # dashboard, tasks, calendar
    ├── (projects)/             # all-projects, projects/[id], resource-tracking
    ├── (organization)/         # practices, users, invitations
    ├── (settings)/             # admin/employees, admin/clients, admin/applications, admin/roles, settings
    └── profile/
components/
├── layout/                     # DashboardLayout, Sidebar, Header
├── projects/                   # ProjectList, Create/EditProjectForm, ProjectTeamTable, ProjectMemberHistory, …
├── resource-tracking/          # ResourceTrackingTable, ResourceTrackingFilters
├── practices/ clients/ employees/ applications/ profile/
├── ui/                         # Button, Input, Table, Pagination, Sheet, ConfirmDialog, Toast,
│                               # SearchableSelect, SearchableUserSelect, MultiSelectUserDropdown, …
└── ProtectedRoute.tsx          # Client-side guard for authenticated routes
```

### Design decisions

- **Route groups** such as `(projects)` and `(settings)` group pages by domain without changing URLs. Every page under `(dashboard)` shares `DashboardLayout` (sidebar, header, footer) and `ProtectedRoute`.
- **Feature-sliced components.** Each domain owns its list, filters, forms and badges, and shares primitives from `components/ui`. Each feature folder exports through an `index.ts` barrel.
- **Service layer.** Components never call Axios directly. They call `projectService.getProjects(...)` and similar, which use endpoint constants from `constants/api.ts` and return typed results from `types/`.
- **No hard-coded strings.** Labels, colours, routes, table settings and branding live in `constants/`, so UI copy and theming change in one place.
- **Side sheets for forms.** Create and edit forms open in a `Sheet` panel, so the list stays in context.
- **Toast notifications** come from a context provider. An **offline detector** shows a full-screen notice when the network drops.

---

## Authentication flow

1. The user clicks **Sign in with Microsoft**. `authService.login()` calls `GET /api/v1/auth/login?frontend_url=<origin>` and redirects the browser to the returned Microsoft URL.
2. After sign-in, the backend redirects to `/auth/callback?access_token=…&refresh_token=…`.
3. The callback page stores both tokens in `localStorage` and loads the user with `/auth/me`.
4. `AuthContext` restores the session on page load. `ProtectedRoute` sends unauthenticated visitors to `/login`.
5. **Silent refresh**: the Axios response interceptor catches `401`, calls `/auth/refresh` **once** (all in-flight requests share the same refresh promise), retries the original request, and logs out if the refresh fails.

---

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000. Opens straight into demo mode
```

To run against the real FastAPI backend with Microsoft sign-in instead:

```bash
# .env.local
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Other scripts:

```bash
npm run build        # production build (standalone output)
npm run start        # serve the production build
npm run lint
```

---

## Demo mode

Demo mode lets anyone explore the full UI without the backend, a database or a Microsoft tenant.

**How it works**

- `lib/demo/config.ts`: `DEMO_MODE` is on unless `NEXT_PUBLIC_DEMO_MODE=false`.
- **Authentication is bypassed.** `AuthContext` stores a demo token on first load, and the "Sign in with Microsoft" button signs straight in. The demo user is a *super admin*, so every menu item is visible.
- **A mock backend runs in the browser.** `lib/demo/mockAdapter.ts` is an [Axios adapter](https://axios-http.com/docs/req_config) plugged into the shared client in `services/api.ts`. It implements the same REST endpoints as the FastAPI service (users, practices, clients, projects, members and history, resource tracking, applications, roles and assignments), including filtering, pagination and validation errors.
- **Nothing else changes.** Pages, components and services make exactly the same calls they make in production. Only the transport is swapped, which keeps the real data flow visible in the code.
- **Changes are live but temporary.** Creating, editing and deleting all work, and the effects show up everywhere (a new member appears in resource tracking and project history, for example). Reloading the page resets the data.
- `lib/demo/data.ts` holds the sample data: 24 fictional employees, 5 practices, 7 clients, 8 projects, 4 SSO applications, plus tasks, calendar events and invitations.

---

## Branding

All names, logos and the project-code prefix come from [`constants/brand.ts`](constants/brand.ts). Override them at build time:

| Variable | Default |
|---|---|
| `NEXT_PUBLIC_COMPANY_NAME` | `Northwind Technologies` (footer copyright) |
| `NEXT_PUBLIC_APP_NAME` | `Northwind Project Management` (browser title) |
| `NEXT_PUBLIC_BRAND_SHORT_NAME` | `Northwind` (sidebar) |
| `NEXT_PUBLIC_PROJECT_CODE_PREFIX` | `NWT` |
| `NEXT_PUBLIC_LOGO_MINI` | `/images/logo-mini.svg` (sidebar, login, favicon) |
| `NEXT_PUBLIC_LOGO_FULL` | `/images/logo-full.svg` |

Put custom logo files in `public/images/` and point the variables at them. Keep the backend's `COMPANY_NAME`, `APP_DISPLAY_NAME` and `PROJECT_CODE_PREFIX` in step so emails and generated codes match.

---

## Docker / deployment

```bash
docker build --build-arg NEXT_PUBLIC_API_BASE_URL=https://your-api.example.com -t project-management-ui .
docker run -p 3000:3000 project-management-ui
```

`.github/workflows/deploy.yml` builds and deploys to **Cloud Run** on every push to `main`.
