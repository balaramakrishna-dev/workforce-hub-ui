/**
 * Demo-mode Axios adapter.
 *
 * Replaces the network layer with an in-memory "fake backend" that answers the
 * same REST endpoints as the FastAPI service. Pages and services are unchanged:
 * they call the API exactly as they would in production. Changes (create, edit,
 * delete) persist for the browser session and reset on page reload.
 */
import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import type {
  User,
  UserListItem,
  Practice,
  ClientListItem,
  ProjectListItem,
  ProjectDetail,
  ProjectMember,
  ProjectUser,
  ResourceItem,
  ApplicationUser,
  ApplicationRole,
} from "@/types";
import {
  createDemoDatabase,
  DEFAULT_ROLE_TEMPLATES,
  DEMO_CURRENT_USER_ID,
  type DemoDatabase,
  type DemoMember,
  type DemoProject,
  type DemoUser,
} from "./data";

// ─── State ──────────────────────────────────────────────────────────────────

let db: DemoDatabase | null = null;
const getDb = (): DemoDatabase => (db ??= createDemoDatabase());

let idCounter = 1000;
const newId = (prefix: string) => `${prefix}-${++idCounter}`;
const now = () => new Date().toISOString();
const today = () => now().slice(0, 10);

type Query = URLSearchParams;
type Body = Record<string, unknown>;

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
const notFound = (what: string) => new HttpError(404, `${what} not found.`);

// ─── Serialisers (DB row → API response shape) ──────────────────────────────

const findUser = (id: string | null | undefined) => (id ? getDb().users.find((u) => u.id === id) : undefined);
const userName = (id: string | null | undefined) => findUser(id)?.display_name ?? "";

const toUser = (u: DemoUser): User => {
  // Strip internal-only fields
  const rest: Partial<DemoUser> = { ...u };
  delete rest.practice_id;
  delete rest.is_deleted;
  return rest as User;
};

const toUserListItem = (u: DemoUser): UserListItem => ({
  id: u.id,
  email: u.email,
  user_principal_name: u.user_principal_name,
  display_name: u.display_name,
  user_role: u.user_role,
  is_active: u.is_active,
  job_title: u.job_title,
  avatar_url: u.avatar_url,
  practice_code: u.practice_code,
  last_login_at: u.last_login_at,
});

const toProjectUser = (id: string | null): ProjectUser | null => {
  const u = findUser(id);
  return u ? { id: u.id, email: u.email, display_name: u.display_name } : null;
};

const toPractice = (id: string): Practice => {
  const p = getDb().practices.find((x) => x.id === id);
  if (!p) throw notFound("Practice");
  const head = findUser(p.practice_head_id);
  const assigner = findUser(p.head_assigned_by);
  const creator = findUser(p.created_by)!;
  return {
    id: p.id,
    name: p.name,
    code: p.code,
    description: p.description,
    color: p.color,
    practice_head_id: p.practice_head_id,
    practice_head: head ? { id: head.id, email: head.email, display_name: head.display_name, job_title: head.job_title ?? undefined } : null,
    head_assigned_by: p.head_assigned_by,
    head_assigner: assigner ? { id: assigner.id, display_name: assigner.display_name, email: assigner.email } : null,
    practice_users: getDb()
      .users.filter((u) => u.practice_id === p.id && !u.is_deleted)
      .map((u) => ({ id: u.id, display_name: u.display_name, email: u.email, job_title: u.job_title ?? undefined, avatar_url: null })),
    is_active: p.is_active,
    created_by: p.created_by,
    creator: { id: creator.id, display_name: creator.display_name, email: creator.email },
  };
};

const toClientListItem = (id: string): ClientListItem => {
  const c = getDb().clients.find((x) => x.id === id)!;
  return { id: c.id, name: c.name, location: c.location, is_active: c.is_active, created_by_name: c.creator.display_name, created_at: c.created_at };
};

const activeMembers = (projectId: string) => getDb().members.filter((m) => m.project_id === projectId && m.is_active);

const toProjectListItem = (p: DemoProject): ProjectListItem => ({
  id: p.id,
  name: p.name,
  code: p.code,
  client_name: getDb().clients.find((c) => c.id === p.client_id)?.name ?? "",
  delivery_manager_name: userName(p.delivery_manager_id),
  project_manager_name: userName(p.project_manager_id),
  status: p.status,
  priority: p.priority,
  start_date: p.start_date,
  end_date: p.end_date,
  member_count: activeMembers(p.id).length,
  is_active: p.is_active,
  created_at: p.created_at,
});

const toProjectMember = (m: DemoMember): ProjectMember => {
  const u = findUser(m.user_id);
  return {
    id: m.id,
    project_id: m.project_id,
    user_id: m.user_id,
    user_email: u?.email ?? "",
    user_display_name: u?.display_name ?? "",
    user_job_title: u?.job_title ?? null,
    role: m.role,
    allocation_type: m.allocation_type,
    substitute_user_id: m.substitute_user_id,
    substitute_user_name: m.substitute_user_id ? userName(m.substitute_user_id) : null,
    assigned_by: m.assigned_by,
    assigned_by_name: m.assigned_by ? userName(m.assigned_by) : null,
    assigned_at: m.assigned_at,
    start_date: m.start_date,
    end_date: m.end_date,
    is_active: m.is_active,
  };
};

const getProject = (id: string) => {
  const p = getDb().projects.find((x) => x.id === id);
  if (!p) throw notFound("Project");
  return p;
};

const toProjectDetail = (id: string): ProjectDetail => {
  const p = getProject(id);
  const c = getDb().clients.find((x) => x.id === p.client_id);
  return {
    id: p.id,
    name: p.name,
    code: p.code,
    description: p.description,
    client_id: p.client_id,
    client: c ? { id: c.id, name: c.name, location: c.location } : null,
    delivery_manager_id: p.delivery_manager_id,
    delivery_manager: toProjectUser(p.delivery_manager_id)!,
    project_manager_id: p.project_manager_id,
    project_manager: toProjectUser(p.project_manager_id),
    technical_manager_id: p.technical_manager_id,
    technical_manager: toProjectUser(p.technical_manager_id),
    status: p.status,
    priority: p.priority,
    billing_type: p.billing_type,
    start_date: p.start_date,
    end_date: p.end_date,
    is_active: p.is_active,
    practices: p.practice_ids.map((pid, i) => {
      const pr = getDb().practices.find((x) => x.id === pid);
      return { practice_id: pid, name: pr?.name, code: pr?.code, color: pr?.color, is_primary: i === 0 };
    }),
    members: activeMembers(p.id).map(toProjectMember),
    created_by: p.created_by,
    creator: toProjectUser(p.created_by)!,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
};

const toApplicationUser = (a: DemoDatabase["userAppRoles"][number]): ApplicationUser => {
  const u = findUser(a.user_id);
  const app = getDb().applications.find((x) => x.id === a.application_id);
  const role = getDb().appRoles.find((r) => r.id === a.role_id);
  return {
    id: a.id,
    user_id: a.user_id,
    user_email: u?.email ?? "",
    user_display_name: u?.display_name ?? "",
    application_id: a.application_id,
    application_name: app?.name ?? "",
    role_id: a.role_id,
    role_name: role?.role_name ?? "",
    role_code: role?.role_code ?? "",
    assigned_by_name: userName(a.assigned_by),
    assigned_at: a.assigned_at,
    is_active: a.is_active,
  };
};

// ─── Helpers ────────────────────────────────────────────────────────────────

const matches = (q: string | null, ...fields: Array<string | null | undefined>) =>
  !q || fields.some((f) => f?.toLowerCase().includes(q.toLowerCase()));

const paginate = <T,>(items: T[], query: Query, defaultSize = 10) => {
  const page = Math.max(1, Number(query.get("page") ?? 1));
  const pageSize = Math.max(1, Number(query.get("page_size") ?? defaultSize));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    page,
    page_size: pageSize,
    total,
    total_pages: totalPages,
    has_next: page < totalPages,
    has_previous: page > 1,
  };
};

const filterUsers = (query: Query) =>
  getDb().users.filter(
    (u) =>
      !u.is_deleted &&
      (query.get("include_inactive") === "true" || u.is_active) &&
      (!query.get("role") || u.user_role === query.get("role")) &&
      matches(query.get("search"), u.display_name, u.email, u.job_title),
  );

const filterClients = (query: Query) =>
  getDb().clients.filter(
    (c) => (query.get("include_inactive") === "true" || c.is_active) && matches(query.get("search"), c.name, c.location),
  );

const userByEmail = (email: unknown) => getDb().users.find((u) => u.email.toLowerCase() === String(email ?? "").toLowerCase());

const assignPracticeUsers = (practiceId: string, emails: unknown) => {
  if (!Array.isArray(emails)) return;
  const code = getDb().practices.find((p) => p.id === practiceId)?.code ?? null;
  for (const u of getDb().users) {
    if (u.practice_id === practiceId) {
      u.practice_id = null;
      u.practice_code = null;
    }
  }
  for (const email of emails) {
    const u = userByEmail(email);
    if (u) {
      u.practice_id = practiceId;
      u.practice_code = code;
    }
  }
};

const addHistory = (m: DemoMember, action: "joined" | "left" | "role_changed" | "allocation_changed", extra: Partial<DemoDatabase["history"][number]> = {}) => {
  getDb().history.unshift({
    id: newId("h"),
    project_id: m.project_id,
    user_id: m.user_id,
    user_display_name: userName(m.user_id),
    action,
    old_role: null,
    new_role: null,
    old_allocation_type: null,
    new_allocation_type: null,
    start_date: m.start_date,
    end_date: m.end_date,
    performed_by: DEMO_CURRENT_USER_ID,
    performed_by_name: userName(DEMO_CURRENT_USER_ID),
    performed_at: now(),
    notes: null,
    ...extra,
  });
};

const fakeApiKey = () => `ppms_live_demo_${Math.random().toString(36).slice(2, 14)}${Math.random().toString(36).slice(2, 14)}`;

// ─── Routes ─────────────────────────────────────────────────────────────────

type Handler = (params: string[], query: Query, body: Body) => unknown;
const routes: Array<[string, RegExp, Handler]> = [];
const route = (method: string, pattern: string, handler: Handler) => {
  const regex = new RegExp("^/api/v1" + pattern.replace(/:[a-zA-Z]+/g, "([^/]+)") + "/?$");
  routes.push([method, regex, handler]);
};

// Auth
route("get", "/auth/login", () => ({ auth_url: "/dashboard" }));
route("get", "/auth/me", () => toUser(findUser(DEMO_CURRENT_USER_ID)!));
route("post", "/auth/refresh", () => ({ access_token: "demo-access-token", refresh_token: "demo-refresh-token", token_type: "bearer", expires_in: 900 }));
route("post", "/auth/logout", () => ({ message: "Logout successful" }));
route("post", "/auth/logout-all", () => ({ message: "All sessions logged out successfully" }));

// Users
route("get", "/users", (_, q) => filterUsers(q).map(toUserListItem));
route("get", "/users/paginated", (_, q) => {
  const p = paginate(filterUsers(q).map(toUserListItem), q);
  return { users: p.items, page: p.page, page_size: p.page_size, total_count: p.total, total_pages: p.total_pages, has_next: p.has_next, has_previous: p.has_previous };
});
route("get", "/users/unassigned", (_, q) => {
  const list = filterUsers(q).filter((u) => !u.practice_id).map(toUserListItem);
  const p = paginate(list, q, 100);
  return { users: p.items, page: p.page, page_size: p.page_size, total_count: p.total, total_pages: p.total_pages, has_next: p.has_next, has_previous: p.has_previous };
});
route("get", "/users/me", () => toUser(findUser(DEMO_CURRENT_USER_ID)!));
route("get", "/users/:id", ([id]) => {
  const u = findUser(id);
  if (!u) throw notFound("User");
  return toUser(u);
});
route("put", "/users/:id/role", ([id], _, body) => {
  const u = findUser(id);
  if (!u) throw notFound("User");
  u.user_role = body.user_role as DemoUser["user_role"];
  return toUserListItem(u);
});
route("put", "/users/:id/status", ([id], _, body) => {
  const u = findUser(id);
  if (!u) throw notFound("User");
  if (id === DEMO_CURRENT_USER_ID) throw new HttpError(400, "You cannot change your own status.");
  u.is_active = Boolean(body.is_active);
  return toUserListItem(u);
});
route("delete", "/users/:id", ([id]) => {
  const u = findUser(id);
  if (!u) throw notFound("User");
  if (id === DEMO_CURRENT_USER_ID) throw new HttpError(400, "You cannot delete your own account.");
  u.is_deleted = true;
  return { message: "User deleted successfully" };
});

// Organization
route("post", "/organization/sync", () => {
  const count = getDb().users.length;
  return { message: "Organization users synced successfully", total_fetched: count, created: 0, updated: count, skipped: 0 };
});

// Practices
route("get", "/practices", () => getDb().practices.map((p) => toPractice(p.id)));
route("get", "/practices/:id", ([id]) => toPractice(id));
route("post", "/practices", (_, __, body) => {
  const code = String(body.code ?? "").toUpperCase();
  if (getDb().practices.some((p) => p.code === code)) throw new HttpError(400, `Practice with code '${code}' already exists.`);
  const head = userByEmail(body.practice_head_email);
  const id = newId("p");
  getDb().practices.push({
    id, name: String(body.name), code, description: String(body.description ?? ""), color: String(body.color ?? "#3B82F6"),
    practice_head_id: head?.id ?? null, head_assigned_by: head ? DEMO_CURRENT_USER_ID : null,
    is_active: true, created_by: DEMO_CURRENT_USER_ID, created_at: now(),
  });
  assignPracticeUsers(id, body.practice_users);
  return toPractice(id);
});
route("put", "/practices/:id", ([id], _, body) => {
  const p = getDb().practices.find((x) => x.id === id);
  if (!p) throw notFound("Practice");
  Object.assign(p, {
    name: body.name ?? p.name, code: String(body.code ?? p.code).toUpperCase(), description: body.description ?? p.description,
    color: body.color ?? p.color, is_active: body.is_active ?? p.is_active,
  });
  if (body.practice_users !== undefined) assignPracticeUsers(id, body.practice_users);
  return toPractice(id);
});
route("delete", "/practices/:id", ([id]) => {
  const d = getDb();
  d.practices = d.practices.filter((p) => p.id !== id);
  d.users.forEach((u) => { if (u.practice_id === id) { u.practice_id = null; u.practice_code = null; } });
  return { message: "Practice deleted successfully" };
});
route("put", "/practices/:id/head", ([id], _, body) => {
  const p = getDb().practices.find((x) => x.id === id);
  if (!p) throw notFound("Practice");
  const u = userByEmail(body.email);
  if (!u) throw new HttpError(404, "No user found with that email.");
  p.practice_head_id = u.id;
  p.head_assigned_by = DEMO_CURRENT_USER_ID;
  return toPractice(id);
});
route("delete", "/practices/:id/head", ([id]) => {
  const p = getDb().practices.find((x) => x.id === id);
  if (!p) throw notFound("Practice");
  p.practice_head_id = null;
  p.head_assigned_by = null;
  return toPractice(id);
});

// Clients
route("get", "/clients", (_, q) => filterClients(q).map((c) => toClientListItem(c.id)));
route("get", "/clients/paginated", (_, q) => {
  const p = paginate(filterClients(q).map((c) => toClientListItem(c.id)), q);
  return { clients: p.items, page: p.page, page_size: p.page_size, total_count: p.total, total_pages: p.total_pages, has_next: p.has_next, has_previous: p.has_previous };
});
route("get", "/clients/dropdown", () => getDb().clients.filter((c) => c.is_active).map(({ id, name, location }) => ({ id, name, location })));
route("get", "/clients/:id", ([id]) => {
  const c = getDb().clients.find((x) => x.id === id);
  if (!c) throw notFound("Client");
  return c;
});
route("post", "/clients", (_, __, body) => {
  const name = String(body.name ?? "");
  if (getDb().clients.some((c) => c.name.toLowerCase() === name.toLowerCase())) throw new HttpError(400, `Client '${name}' already exists.`);
  const me = findUser(DEMO_CURRENT_USER_ID)!;
  const c = {
    id: newId("c"), name, location: String(body.location ?? ""), description: String(body.description ?? ""), is_active: true,
    created_by: me.id, creator: { id: me.id, display_name: me.display_name }, updated_by: null, updater: null, created_at: now(), updated_at: now(),
  };
  getDb().clients.unshift(c);
  return c;
});
route("put", "/clients/:id", ([id], _, body) => {
  const c = getDb().clients.find((x) => x.id === id);
  if (!c) throw notFound("Client");
  const me = findUser(DEMO_CURRENT_USER_ID)!;
  Object.assign(c, {
    name: body.name ?? c.name, location: body.location ?? c.location, description: body.description ?? c.description,
    is_active: body.is_active ?? c.is_active, updated_by: me.id, updater: { id: me.id, display_name: me.display_name }, updated_at: now(),
  });
  return c;
});
route("delete", "/clients/:id", ([id]) => {
  getDb().clients = getDb().clients.filter((c) => c.id !== id);
  return { message: "Client deleted successfully" };
});

// Projects
route("get", "/projects", (_, q) =>
  getDb()
    .projects.filter(
      (p) =>
        (q.get("include_archived") === "true" || p.status !== "archived") &&
        (!q.get("status") || p.status === q.get("status")) &&
        (!q.get("priority") || p.priority === q.get("priority")) &&
        (!q.get("client_id") || p.client_id === q.get("client_id")) &&
        (!q.get("practice_id") || p.practice_ids.includes(q.get("practice_id")!)) &&
        matches(q.get("search"), p.name, p.code),
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map(toProjectListItem),
);
route("get", "/projects/dropdown", () => getDb().projects.map(({ id, name, code }) => ({ id, name, code })));
route("post", "/projects", (_, __, body) => {
  const code = String(body.code ?? "");
  if (getDb().projects.some((p) => p.code === code)) throw new HttpError(400, `Project code '${code}' already exists.`);
  const p: DemoProject = {
    id: newId("pr"), name: String(body.name), code, description: String(body.description ?? ""),
    client_id: (body.client_id as string) || null, practice_ids: [],
    delivery_manager_id: String(body.delivery_manager_id), project_manager_id: (body.project_manager_id as string) || null,
    technical_manager_id: (body.technical_manager_id as string) || null,
    status: (body.status as DemoProject["status"]) ?? "active", priority: (body.priority as DemoProject["priority"]) ?? "medium",
    billing_type: (body.billing_type as DemoProject["billing_type"]) ?? "billable",
    start_date: (body.start_date as string) || null, end_date: (body.end_date as string) || null,
    is_active: true, created_by: DEMO_CURRENT_USER_ID, created_at: now(), updated_at: now(),
  };
  getDb().projects.unshift(p);
  return toProjectListItem(p);
});
route("get", "/projects/:id", ([id]) => toProjectDetail(id));
route("put", "/projects/:id", ([id], _, body) => {
  const p = getProject(id);
  for (const key of Object.keys(body) as Array<keyof DemoProject>) {
    if (key in p) (p as unknown as Record<string, unknown>)[key] = body[key] === "" ? null : body[key];
  }
  p.updated_at = now();
  return toProjectDetail(id);
});
route("delete", "/projects/:id", ([id]) => {
  const d = getDb();
  d.projects = d.projects.filter((p) => p.id !== id);
  d.members = d.members.filter((m) => m.project_id !== id);
  return { message: "Project deleted successfully" };
});

// Project members
route("get", "/projects/:id/members/history", ([id], q) => {
  const list = getDb().history.filter(
    (h) => h.project_id === id && (!q.get("user_id") || h.user_id === q.get("user_id")) && (!q.get("action") || h.action === q.get("action")),
  );
  const offset = Number(q.get("offset") ?? 0);
  const limit = Number(q.get("limit") ?? 50);
  return { history: list.slice(offset, offset + limit), total: list.length };
});
route("get", "/projects/:id/members", ([id]) => activeMembers(id).map(toProjectMember));
route("post", "/projects/:id/members", ([id], _, body) => {
  getProject(id);
  const incoming = (body.members as Array<Record<string, string>>) ?? [];
  for (const m of incoming) {
    if (activeMembers(id).some((x) => x.user_id === m.user_id)) {
      throw new HttpError(400, `${userName(m.user_id)} is already a member of this project.`);
    }
  }
  for (const m of incoming) {
    const member: DemoMember = {
      id: newId("m"), project_id: id, user_id: m.user_id, role: m.role ?? "project_member",
      allocation_type: (m.allocation_type as DemoMember["allocation_type"]) ?? "billable",
      substitute_user_id: m.substitute_user_id || null, assigned_by: DEMO_CURRENT_USER_ID, assigned_at: now(),
      start_date: today(), end_date: null, is_active: true,
    };
    getDb().members.push(member);
    addHistory(member, "joined", { new_role: member.role, new_allocation_type: member.allocation_type });
  }
  return toProjectDetail(id);
});
route("get", "/projects/:id/members/:userId", ([id, userId]) => {
  const m = activeMembers(id).find((x) => x.user_id === userId);
  if (!m) throw notFound("Member");
  return toProjectMember(m);
});
route("put", "/projects/:id/members/:userId", ([id, userId], _, body) => {
  const m = activeMembers(id).find((x) => x.user_id === userId);
  if (!m) throw notFound("Member");
  if (body.role && body.role !== m.role) {
    addHistory(m, "role_changed", { old_role: m.role, new_role: String(body.role) });
    m.role = String(body.role);
  }
  if (body.allocation_type && body.allocation_type !== m.allocation_type) {
    addHistory(m, "allocation_changed", { old_allocation_type: m.allocation_type, new_allocation_type: body.allocation_type as DemoMember["allocation_type"] });
    m.allocation_type = body.allocation_type as DemoMember["allocation_type"];
  }
  m.substitute_user_id = (body.substitute_user_id as string) || null;
  return { message: "Member updated successfully" };
});
route("delete", "/projects/:id/members/:userId", ([id, userId]) => {
  const m = activeMembers(id).find((x) => x.user_id === userId);
  if (!m) throw notFound("Member");
  m.is_active = false;
  m.end_date = today();
  addHistory(m, "left", { old_role: m.role, old_allocation_type: m.allocation_type });
  return { message: "Member removed successfully" };
});

// Resource tracking
route("get", "/resource-tracking", (_, q) => {
  const includeUnassigned = q.get("include_unassigned") !== "false";
  const allocationType = q.get("allocation_type");
  const resources: ResourceItem[] = getDb()
    .users.filter((u) => !u.is_deleted && (!q.get("practice_id") || u.practice_id === q.get("practice_id")) && matches(q.get("search"), u.display_name, u.email))
    .map((u) => {
      const memberships = getDb().members.filter((m) => m.user_id === u.id && m.is_active);
      const allocations = memberships.map((m) => {
        const p = getProject(m.project_id);
        return {
          project_id: p.id, project_name: p.name, project_code: p.code, role: m.role, allocation_type: m.allocation_type,
          substitute_user_id: m.substitute_user_id, substitute_user_name: m.substitute_user_id ? userName(m.substitute_user_id) : null,
          assigned_at: m.assigned_at,
        };
      });
      return {
        user_id: u.id, display_name: u.display_name, email: u.email, practice_id: u.practice_id, practice_code: u.practice_code,
        is_active: u.is_active,
        client_projects: memberships.map((m) => {
          const p = getProject(m.project_id);
          return { client_name: getDb().clients.find((c) => c.id === p.client_id)?.name ?? "Internal", project_name: p.name };
        }),
        allocations,
        total_allocations: allocations.length,
        billable_count: allocations.filter((a) => a.allocation_type === "billable").length,
        buffer_count: allocations.filter((a) => a.allocation_type === "buffer").length,
        contract_buffer_count: allocations.filter((a) => a.allocation_type === "contract_buffer").length,
      };
    })
    .filter((r) => (includeUnassigned || r.total_allocations > 0) && (!allocationType || r.allocations.some((a) => a.allocation_type === allocationType)));
  const p = paginate(resources, q, 20);
  return { resources: p.items, total: p.total, page: p.page, page_size: p.page_size, total_pages: p.total_pages, has_next: p.has_next, has_previous: p.has_previous, filters_applied: { include_unassigned: includeUnassigned } };
});

// Applications
const getApp = (id: string) => {
  const a = getDb().applications.find((x) => x.id === id);
  if (!a) throw notFound("Application");
  return a;
};
route("get", "/applications", () =>
  getDb().applications.map(({ id, name, code, base_url, color, api_key_prefix, is_active, created_at }) => ({ id, name, code, base_url, color, api_key_prefix, is_active, created_at })),
);
route("get", "/applications/dropdown", () => getDb().applications.filter((a) => a.is_active).map(({ id, name, code }) => ({ id, name, code })));
route("get", "/applications/:id", ([id]) => getApp(id));
route("post", "/applications", (_, __, body) => {
  const code = String(body.code ?? "").toUpperCase();
  if (getDb().applications.some((a) => a.code === code)) throw new HttpError(400, `Application code '${code}' already exists.`);
  const apiKey = fakeApiKey();
  const app = {
    id: newId("a"), name: String(body.name), code, sub_heading: String(body.sub_heading ?? ""), description: String(body.description ?? ""),
    base_url: String(body.base_url ?? ""), color: String(body.color ?? "#3B82F6"), api_key_prefix: apiKey.slice(0, 12),
    api_key_created_at: now(), is_active: true, created_at: now(),
  };
  getDb().applications.push(app);
  DEFAULT_ROLE_TEMPLATES.forEach((t) => getDb().appRoles.push({ id: newId("r"), application_id: app.id, ...t, created_at: now() }));
  return { ...app, api_key: apiKey };
});
route("put", "/applications/:id", ([id], _, body) => {
  const a = getApp(id);
  Object.assign(a, { ...body, code: String(body.code ?? a.code).toUpperCase(), updated_at: now() });
  return a;
});
route("delete", "/applications/:id", ([id]) => {
  const d = getDb();
  d.applications = d.applications.filter((a) => a.id !== id);
  d.appRoles = d.appRoles.filter((r) => r.application_id !== id);
  d.userAppRoles = d.userAppRoles.filter((r) => r.application_id !== id);
  return { message: "Application deleted successfully" };
});
route("post", "/applications/:id/regenerate-key", ([id]) => {
  const a = getApp(id);
  const apiKey = fakeApiKey();
  a.api_key_prefix = apiKey.slice(0, 12);
  a.api_key_created_at = now();
  return { ...a, api_key: apiKey };
});

// Application roles
route("get", "/applications/:id/roles", ([id]) => getDb().appRoles.filter((r) => r.application_id === id));
route("get", "/applications/:id/roles/dropdown", ([id]) => getDb().appRoles.filter((r) => r.application_id === id));
route("post", "/applications/:id/roles", ([id], _, body) => {
  getApp(id);
  const list = (Array.isArray(body) ? body : [body]) as Array<Partial<ApplicationRole>>;
  const created = list.map((r) => {
    if (r.is_default) getDb().appRoles.forEach((x) => { if (x.application_id === id) x.is_default = false; });
    const role: ApplicationRole = {
      id: newId("r"), application_id: id, role_name: String(r.role_name), role_code: String(r.role_code).toUpperCase(),
      description: r.description, is_default: Boolean(r.is_default), created_at: now(),
    };
    getDb().appRoles.push(role);
    return role;
  });
  return Array.isArray(body) ? created : created[0];
});
route("get", "/applications/:id/roles/:roleId", ([, roleId]) => {
  const r = getDb().appRoles.find((x) => x.id === roleId);
  if (!r) throw notFound("Role");
  return r;
});
route("put", "/applications/:id/roles/:roleId", ([id, roleId], _, body) => {
  const r = getDb().appRoles.find((x) => x.id === roleId);
  if (!r) throw notFound("Role");
  if (body.is_default) getDb().appRoles.forEach((x) => { if (x.application_id === id) x.is_default = false; });
  Object.assign(r, body, { updated_at: now() });
  return r;
});
route("delete", "/applications/:id/roles/:roleId", ([, roleId]) => {
  const d = getDb();
  d.appRoles = d.appRoles.filter((r) => r.id !== roleId);
  d.userAppRoles = d.userAppRoles.filter((r) => r.role_id !== roleId);
  return { message: "Role deleted successfully" };
});

// Application users
route("get", "/applications/:id/users", ([id], q) => {
  const list = getDb()
    .userAppRoles.filter((a) => a.application_id === id && a.is_active)
    .map(toApplicationUser)
    .filter((u) => matches(q.get("search"), u.user_display_name, u.user_email) && (!q.get("role_code") || u.role_code === q.get("role_code")));
  const p = paginate(list, q, 10);
  return { total: p.total, page: p.page, page_size: p.page_size, total_pages: p.total_pages, data: p.items };
});
route("post", "/applications/:id/users", ([id], _, body) => {
  const userId = String(body.user_id);
  if (getDb().userAppRoles.some((a) => a.application_id === id && a.user_id === userId && a.is_active)) {
    throw new HttpError(400, `${userName(userId)} already has a role in this application.`);
  }
  const role = getDb().appRoles.find((r) => r.id === body.application_role_id);
  const assignment = { id: newId("ua"), user_id: userId, application_id: id, role_id: String(body.application_role_id), assigned_by: DEMO_CURRENT_USER_ID, assigned_at: now(), is_active: true };
  getDb().userAppRoles.push(assignment);
  return { message: "User assigned successfully", assignment_id: assignment.id, user_id: userId, application_id: id, role_id: assignment.role_id, role_name: role?.role_name ?? "" };
});
route("get", "/applications/:id/users/:userId", ([id, userId]) => {
  const a = getDb().userAppRoles.find((x) => x.application_id === id && x.user_id === userId && x.is_active);
  if (!a) throw notFound("Assignment");
  return toApplicationUser(a);
});
route("put", "/applications/:id/users/:userId", ([id, userId], _, body) => {
  const a = getDb().userAppRoles.find((x) => x.application_id === id && x.user_id === userId && x.is_active);
  if (!a) throw notFound("Assignment");
  a.role_id = String(body.application_role_id);
  const role = getDb().appRoles.find((r) => r.id === a.role_id);
  return { message: "Role updated successfully", assignment_id: a.id, user_id: userId, application_id: id, new_role_id: a.role_id, new_role_name: role?.role_name ?? "" };
});
route("delete", "/applications/:id/users/:userId", ([id, userId]) => {
  getDb().userAppRoles = getDb().userAppRoles.filter((x) => !(x.application_id === id && x.user_id === userId));
  return { message: "User removed successfully" };
});

// ─── Adapter ────────────────────────────────────────────────────────────────

const NETWORK_DELAY_MS = 250;

export const demoAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
  const url = new URL(config.url ?? "", "http://demo.local");
  const query = new URLSearchParams(url.search);
  if (config.params) {
    for (const [k, v] of Object.entries(config.params as Record<string, unknown>)) {
      if (v !== undefined && v !== null) query.set(k, String(v));
    }
  }
  let body: Body = {};
  if (typeof config.data === "string" && config.data) {
    try { body = JSON.parse(config.data); } catch { body = {}; }
  } else if (config.data && typeof config.data === "object") {
    body = config.data as Body;
  }

  const method = (config.method ?? "get").toLowerCase();
  await new Promise((r) => setTimeout(r, NETWORK_DELAY_MS));

  const respond = (status: number, data: unknown): AxiosResponse => ({ data, status, statusText: String(status), headers: {}, config, request: {} });

  for (const [m, regex, handler] of routes) {
    if (m !== method) continue;
    const match = regex.exec(url.pathname);
    if (!match) continue;
    try {
      const data = handler(match.slice(1).map(decodeURIComponent), query, body);
      return respond(method === "post" ? 201 : 200, data);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      const message = err instanceof Error ? err.message : "Demo backend error";
      const response = respond(status, { code: status, message });
      throw new AxiosError(message, String(status), config, {}, response);
    }
  }

  const response = respond(404, { code: 404, message: `Demo mode: no mock for ${method.toUpperCase()} ${url.pathname}` });
  throw new AxiosError("Not found", "404", config, {}, response);
};
