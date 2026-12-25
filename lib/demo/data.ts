/**
 * Sample data for demo mode. All people, clients and projects are fictional.
 */
import { BRAND } from "@/constants/brand";
import type {
  User,
  UserRole,
  Client,
  ProjectStatus,
  ProjectPriority,
  BillingType,
  MemberAllocationType,
  MemberHistoryItem,
  Application,
  ApplicationRole,
} from "@/types";

// ─── Internal record shapes (what a database row would hold) ────────────────

export type DemoUser = User & { practice_id: string | null; is_deleted: boolean };

export interface DemoPractice {
  id: string;
  name: string;
  code: string;
  description: string;
  color: string;
  practice_head_id: string | null;
  head_assigned_by: string | null;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

export interface DemoProject {
  id: string;
  name: string;
  code: string;
  description: string;
  client_id: string | null;
  practice_ids: string[];
  delivery_manager_id: string;
  project_manager_id: string | null;
  technical_manager_id: string | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  billing_type: BillingType;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface DemoMember {
  id: string;
  project_id: string;
  user_id: string;
  role: string;
  allocation_type: MemberAllocationType;
  substitute_user_id: string | null;
  assigned_by: string | null;
  assigned_at: string;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
}

export interface DemoUserAppRole {
  id: string;
  user_id: string;
  application_id: string;
  role_id: string;
  assigned_by: string | null;
  assigned_at: string;
  is_active: boolean;
}

export interface DemoDatabase {
  users: DemoUser[];
  practices: DemoPractice[];
  clients: Client[];
  projects: DemoProject[];
  members: DemoMember[];
  history: MemberHistoryItem[];
  applications: Application[];
  appRoles: ApplicationRole[];
  userAppRoles: DemoUserAppRole[];
}

export const DEMO_CURRENT_USER_ID = "u-01";
const DOMAIN = "northwind.example";

// ─── People ─────────────────────────────────────────────────────────────────

const PEOPLE: Array<[string, string, string, UserRole, string | null, string]> = [
  // [given, surname, job title, role, practice id, office]
  ["Alex", "Morgan", "Director of Delivery", "super_admin", null, "Hyderabad"],
  ["Priya", "Raman", "Delivery Head", "admin", null, "Bengaluru"],
  ["Daniel", "Okafor", "Engineering Practice Head", "practice_head", "p-eng", "Hyderabad"],
  ["Mei", "Lin", "Data & AI Practice Head", "practice_head", "p-dat", "Pune"],
  ["Carlos", "Mendes", "Cloud Practice Head", "practice_head", "p-cld", "Chennai"],
  ["Sara", "Haddad", "Technical Manager", "technical_manager", "p-eng", "Hyderabad"],
  ["Rahul", "Verma", "Solution Architect", "technical_manager", "p-cld", "Bengaluru"],
  ["Emily", "Clarke", "Project Manager", "technical_manager", "p-eng", "Remote"],
  ["Arjun", "Nair", "Senior Software Engineer", "employee", "p-eng", "Hyderabad"],
  ["Fatima", "Zahra", "Software Engineer", "employee", "p-eng", "Hyderabad"],
  ["Lucas", "Silva", "Frontend Engineer", "employee", "p-eng", "Pune"],
  ["Ananya", "Iyer", "Data Engineer", "employee", "p-dat", "Pune"],
  ["Kenji", "Watanabe", "ML Engineer", "employee", "p-dat", "Remote"],
  ["Olivia", "Brooks", "Data Analyst", "employee", "p-dat", "Bengaluru"],
  ["Vikram", "Singh", "DevOps Engineer", "employee", "p-cld", "Chennai"],
  ["Hannah", "Weber", "Cloud Engineer", "employee", "p-cld", "Chennai"],
  ["Mohammed", "Ali", "QA Practice Head", "practice_head", "p-qa", "Hyderabad"],
  ["Sneha", "Kulkarni", "QA Engineer", "employee", "p-qa", "Pune"],
  ["Tom", "Becker", "Automation Tester", "employee", "p-qa", "Remote"],
  ["Isabella", "Rossi", "UX Designer", "employee", "p-des", "Bengaluru"],
  ["Ravi", "Teja", "UI Designer", "employee", "p-des", "Hyderabad"],
  ["Grace", "Kim", "Business Analyst", "employee", null, "Bengaluru"],
  ["Noah", "Fischer", "Associate Engineer", "employee", null, "Hyderabad"],
  ["Divya", "Menon", "Associate Engineer", "employee", "p-eng", "Chennai"],
];

const pad = (n: number) => String(n).padStart(2, "0");

const PRACTICE_CODES: Record<string, string> = {
  "p-eng": "ENG",
  "p-dat": "DAT",
  "p-cld": "CLD",
  "p-qa": "QA",
  "p-des": "DES",
};

const buildUsers = (): DemoUser[] =>
  PEOPLE.map(([given, surname, title, role, practiceId, office], i) => {
    const email = `${given}.${surname}`.toLowerCase() + `@${DOMAIN}`;
    const created = `2025-0${(i % 9) + 1}-1${i % 9}T09:30:00Z`;
    return {
      id: `u-${pad(i + 1)}`,
      email,
      user_principal_name: email,
      display_name: `${given} ${surname}`,
      given_name: given,
      surname,
      job_title: title,
      mobile_phone: `+91 98${pad(i)}0 ${pad(i * 3)}${pad(i * 7 % 100)}`,
      business_phone: null,
      office_location: office,
      preferred_language: "en-US",
      avatar_url: null,
      user_role: role,
      // Two inactive accounts so the status filters have something to show
      is_active: i !== 21 && i !== 22,
      microsoft_id: `demo-${i + 1}`,
      practice_code: practiceId ? PRACTICE_CODES[practiceId] : null,
      practice_id: practiceId,
      profile_synced_at: "2026-12-20T08:00:00Z",
      last_login_at: `2026-12-${pad(24 - (i % 20))}T0${i % 10}:15:00Z`,
      login_count: 40 + i * 7,
      created_at: created,
      updated_at: "2026-12-20T08:00:00Z",
      is_deleted: false,
    };
  });

// ─── Practices ──────────────────────────────────────────────────────────────

const PRACTICES: DemoPractice[] = [
  { id: "p-eng", name: "Engineering", code: "ENG", description: "Custom software and product engineering", color: "#3B82F6", practice_head_id: "u-03", head_assigned_by: "u-01", is_active: true, created_by: "u-01", created_at: "2025-01-10T10:00:00Z" },
  { id: "p-dat", name: "Data & AI", code: "DAT", description: "Data platforms, analytics and machine learning", color: "#8B5CF6", practice_head_id: "u-04", head_assigned_by: "u-01", is_active: true, created_by: "u-01", created_at: "2025-01-10T10:05:00Z" },
  { id: "p-cld", name: "Cloud & DevOps", code: "CLD", description: "Cloud migration, infrastructure and CI/CD", color: "#10B981", practice_head_id: "u-05", head_assigned_by: "u-01", is_active: true, created_by: "u-01", created_at: "2025-01-12T10:00:00Z" },
  { id: "p-qa", name: "Quality Assurance", code: "QA", description: "Manual and automated testing", color: "#F59E0B", practice_head_id: "u-17", head_assigned_by: "u-02", is_active: true, created_by: "u-01", created_at: "2025-02-01T10:00:00Z" },
  { id: "p-des", name: "Product Design", code: "DES", description: "UX research and interface design", color: "#EC4899", practice_head_id: null, head_assigned_by: null, is_active: true, created_by: "u-01", created_at: "2025-03-15T10:00:00Z" },
];

// ─── Clients ────────────────────────────────────────────────────────────────

const client = (id: string, name: string, location: string, description: string, created: string, isActive = true): Client => ({
  id,
  name,
  location,
  description,
  is_active: isActive,
  created_by: "u-01",
  creator: { id: "u-01", display_name: "Alex Morgan" },
  updated_by: null,
  updater: null,
  created_at: created,
  updated_at: created,
});

const CLIENTS: Client[] = [
  client("c-01", "Contoso Retail", "Seattle, USA", "Omni-channel retail chain", "2025-01-20T10:00:00Z"),
  client("c-02", "Fabrikam Health", "London, UK", "Healthcare provider network", "2025-02-02T10:00:00Z"),
  client("c-03", "Tailspin Airlines", "Dubai, UAE", "Regional airline", "2025-02-18T10:00:00Z"),
  client("c-04", "Adventure Works", "Denver, USA", "Outdoor equipment manufacturer", "2025-03-05T10:00:00Z"),
  client("c-05", "Wide World Importers", "Singapore", "Logistics and distribution", "2025-04-11T10:00:00Z"),
  client("c-06", "Litware Finance", "Mumbai, India", "Digital lending platform", "2025-05-23T10:00:00Z"),
  client("c-07", "Proseware Labs", "Berlin, Germany", "EdTech startup (engagement closed)", "2025-06-01T10:00:00Z", false),
];

// ─── Projects ───────────────────────────────────────────────────────────────

const P = BRAND.PROJECT_CODE_PREFIX;

const project = (
  id: string, name: string, code: string, description: string, clientId: string | null, practiceIds: string[],
  dm: string, pm: string | null, tm: string | null, status: ProjectStatus, priority: ProjectPriority,
  billing: BillingType, start: string | null, end: string | null,
): DemoProject => ({
  id, name, code: `${P}-${code}`, description, client_id: clientId, practice_ids: practiceIds,
  delivery_manager_id: dm, project_manager_id: pm, technical_manager_id: tm,
  status, priority, billing_type: billing, start_date: start, end_date: end,
  is_active: status !== "archived", created_by: "u-01",
  created_at: `${start ?? "2025-06-01"}T09:00:00Z`, updated_at: "2026-12-18T09:00:00Z",
});

const PROJECTS: DemoProject[] = [
  project("pr-01", "Retail Commerce Platform", "ENG-001", "Headless e-commerce platform with mobile apps", "c-01", ["p-eng", "p-des"], "u-02", "u-08", "u-06", "active", "high", "billable", "2025-04-01", "2027-03-31"),
  project("pr-02", "Patient Portal Modernization", "ENG-002", "Rebuild of the patient self-service portal", "c-02", ["p-eng", "p-qa"], "u-02", "u-08", "u-06", "active", "critical", "billable", "2025-07-15", "2026-12-31"),
  project("pr-03", "Flight Ops Data Lake", "DAT-001", "Central data lake and dashboards for flight operations", "c-03", ["p-dat", "p-cld"], "u-01", "u-04", "u-07", "active", "medium", "billable", "2025-09-01", "2026-08-31"),
  project("pr-04", "Demand Forecasting ML", "DAT-002", "Sales forecasting models for seasonal inventory", "c-04", ["p-dat"], "u-02", "u-04", null, "on_hold", "medium", "partial_billable", "2026-01-10", "2026-10-30"),
  project("pr-05", "Cloud Migration Wave 2", "CLD-001", "Lift-and-optimise of 40 workloads to the cloud", "c-05", ["p-cld"], "u-01", "u-05", "u-07", "active", "high", "billable", "2026-02-01", "2027-01-31"),
  project("pr-06", "Loan Origination QA", "QA-001", "Regression automation for the lending platform", "c-06", ["p-qa"], "u-02", "u-17", null, "active", "low", "billable", "2026-03-01", "2026-12-31"),
  project("pr-07", "Internal Design System", "DES-001", "Shared component library for all products", null, ["p-des", "p-eng"], "u-01", "u-08", "u-06", "active", "low", "non_billable", "2026-05-01", null),
  project("pr-08", "Learning App MVP", "ENG-003", "MVP of a learning app (delivered)", "c-07", ["p-eng"], "u-02", "u-08", "u-06", "completed", "medium", "billable", "2025-06-01", "2025-12-15"),
];

// ─── Project members ────────────────────────────────────────────────────────

const MEMBER_ROWS: Array<[string, string, string, MemberAllocationType, string | null, string]> = [
  // [project, user, role, allocation, substitute, start]
  ["pr-01", "u-08", "project_manager", "billable", null, "2025-04-01"],
  ["pr-01", "u-06", "technical_manager", "billable", null, "2025-04-01"],
  ["pr-02", "u-08", "project_manager", "billable", null, "2025-07-15"],
  ["pr-03", "u-04", "project_manager", "billable", null, "2025-09-01"],
  ["pr-03", "u-07", "technical_manager", "billable", null, "2025-09-01"],
  ["pr-05", "u-05", "project_manager", "billable", null, "2026-02-01"],
  ["pr-05", "u-07", "technical_manager", "buffer", null, "2026-02-01"],
  ["pr-01", "u-09", "project_lead", "billable", null, "2025-04-01"],
  ["pr-01", "u-10", "project_member", "billable", null, "2025-04-15"],
  ["pr-01", "u-11", "project_member", "billable", null, "2025-05-01"],
  ["pr-01", "u-20", "project_member", "buffer", null, "2025-06-01"],
  ["pr-01", "u-24", "project_member", "contract_buffer", "u-11", "2026-01-05"],
  ["pr-02", "u-10", "project_member", "billable", null, "2025-07-15"],
  ["pr-02", "u-17", "project_lead", "billable", null, "2025-07-15"],
  ["pr-02", "u-18", "project_member", "billable", null, "2025-08-01"],
  ["pr-02", "u-21", "project_member", "buffer", null, "2025-09-01"],
  ["pr-03", "u-12", "project_lead", "billable", null, "2025-09-01"],
  ["pr-03", "u-14", "project_member", "billable", null, "2025-09-15"],
  ["pr-03", "u-15", "project_member", "contract_buffer", null, "2025-10-01"],
  ["pr-04", "u-13", "project_lead", "billable", null, "2026-01-10"],
  ["pr-04", "u-14", "project_member", "buffer", null, "2026-01-10"],
  ["pr-05", "u-15", "project_lead", "billable", null, "2026-02-01"],
  ["pr-05", "u-16", "project_member", "billable", null, "2026-02-01"],
  ["pr-05", "u-09", "project_member", "buffer", "u-16", "2026-03-01"],
  ["pr-06", "u-18", "project_lead", "billable", null, "2026-03-01"],
  ["pr-06", "u-19", "project_member", "billable", null, "2026-03-15"],
  ["pr-07", "u-20", "project_lead", "buffer", null, "2026-05-01"],
  ["pr-07", "u-21", "project_member", "buffer", null, "2026-05-01"],
  ["pr-07", "u-11", "project_member", "buffer", null, "2026-06-01"],
];

const buildMembers = (): DemoMember[] =>
  MEMBER_ROWS.map(([projectId, userId, role, allocation, substitute, start], i) => ({
    id: `m-${pad(i + 1)}`,
    project_id: projectId,
    user_id: userId,
    role,
    allocation_type: allocation,
    substitute_user_id: substitute,
    assigned_by: "u-08",
    assigned_at: `${start}T10:00:00Z`,
    start_date: start,
    end_date: null,
    is_active: true,
  }));

// A completed project keeps its members as inactive (historical) rows
const PAST_MEMBERS: DemoMember[] = [
  { id: "m-90", project_id: "pr-08", user_id: "u-11", role: "project_lead", allocation_type: "billable", substitute_user_id: null, assigned_by: "u-08", assigned_at: "2025-06-01T10:00:00Z", start_date: "2025-06-01", end_date: "2025-12-15", is_active: false },
  { id: "m-91", project_id: "pr-08", user_id: "u-23", role: "project_member", allocation_type: "billable", substitute_user_id: null, assigned_by: "u-08", assigned_at: "2025-06-01T10:00:00Z", start_date: "2025-06-01", end_date: "2025-12-15", is_active: false },
  { id: "m-92", project_id: "pr-02", user_id: "u-22", role: "project_member", allocation_type: "billable", substitute_user_id: null, assigned_by: "u-08", assigned_at: "2025-07-15T10:00:00Z", start_date: "2025-07-15", end_date: "2026-04-30", is_active: false },
];

// ─── Applications (single sign-on hub) ──────────────────────────────────────

const APPLICATIONS: Application[] = [
  { id: "a-01", name: "Timesheet Portal", code: "TIMESHEET", sub_heading: "Weekly time entry & approvals", description: "Employees log hours against projects; managers approve.", base_url: "https://timesheets.northwind.example", color: "#3B82F6", api_key_prefix: "ppms_live_aB", api_key_created_at: "2025-05-01T10:00:00Z", is_active: true, created_at: "2025-05-01T10:00:00Z" },
  { id: "a-02", name: "Leave Management", code: "LEAVE", sub_heading: "Apply, approve and track leave", description: "Leave requests, balances and holiday calendar.", base_url: "https://leave.northwind.example", color: "#10B981", api_key_prefix: "ppms_live_Xk", api_key_created_at: "2025-06-12T10:00:00Z", is_active: true, created_at: "2025-06-12T10:00:00Z" },
  { id: "a-03", name: "Expense Claims", code: "EXPENSE", sub_heading: "Reimbursements & finance approvals", description: "Submit receipts and track reimbursement status.", base_url: "https://expenses.northwind.example", color: "#F59E0B", api_key_prefix: "ppms_live_q7", api_key_created_at: "2025-08-20T10:00:00Z", is_active: true, created_at: "2025-08-20T10:00:00Z" },
  { id: "a-04", name: "Asset Tracker", code: "ASSETS", sub_heading: "Laptops, licences & equipment", description: "Track company assets issued to employees.", base_url: "https://assets.northwind.example", color: "#8B5CF6", api_key_prefix: "ppms_live_Lm", api_key_created_at: "2026-02-02T10:00:00Z", is_active: false, created_at: "2026-02-02T10:00:00Z" },
];

export const DEFAULT_ROLE_TEMPLATES = [
  { role_name: "Super Admin", role_code: "SUPER_ADMIN", description: "Full system access with all administrative privileges", is_default: false },
  { role_name: "Admin", role_code: "ADMIN", description: "Administrative access with management capabilities", is_default: false },
  { role_name: "Technical Manager", role_code: "TECHNICAL_MANAGER", description: "Technical management and oversight responsibilities", is_default: false },
  { role_name: "Technical Lead", role_code: "TECHNICAL_LEAD", description: "Team leadership and technical guidance", is_default: false },
  { role_name: "Employee", role_code: "EMPLOYEE", description: "Standard employee access", is_default: true },
];

const buildAppRoles = (): ApplicationRole[] =>
  APPLICATIONS.flatMap((app) =>
    DEFAULT_ROLE_TEMPLATES.map((t, i) => ({
      id: `${app.id}-r${i + 1}`,
      application_id: app.id,
      ...t,
      created_at: app.created_at,
    })),
  );

const roleForUser = (user: DemoUser): number => {
  switch (user.user_role) {
    case "super_admin": return 1;
    case "admin": return 2;
    case "practice_head":
    case "technical_manager": return 3;
    default: return user.job_title?.toLowerCase().includes("lead") ? 4 : 5;
  }
};

const buildUserAppRoles = (users: DemoUser[]): DemoUserAppRole[] =>
  APPLICATIONS.slice(0, 3).flatMap((app, a) =>
    users
      .filter((_, i) => (i + a) % 4 !== 3) // not everyone uses every app
      .map((user) => ({
        id: `${app.id}-${user.id}`,
        user_id: user.id,
        application_id: app.id,
        role_id: `${app.id}-r${roleForUser(user)}`,
        assigned_by: "u-01",
        assigned_at: app.created_at,
        is_active: true,
      })),
  );

// ─── History ────────────────────────────────────────────────────────────────

const buildHistory = (members: DemoMember[], users: DemoUser[]): MemberHistoryItem[] => {
  const name = (id: string) => users.find((u) => u.id === id)?.display_name ?? "Unknown";
  const items: MemberHistoryItem[] = [];
  let n = 1;
  for (const m of members) {
    items.push({
      id: `h-${n++}`, project_id: m.project_id, user_id: m.user_id, user_display_name: name(m.user_id),
      action: "joined", old_role: null, new_role: m.role, old_allocation_type: null, new_allocation_type: m.allocation_type,
      start_date: m.start_date, end_date: null, performed_by: "u-08", performed_by_name: name("u-08"),
      performed_at: m.assigned_at, notes: null,
    });
    if (!m.is_active && m.end_date) {
      items.push({
        id: `h-${n++}`, project_id: m.project_id, user_id: m.user_id, user_display_name: name(m.user_id),
        action: "left", old_role: m.role, new_role: null, old_allocation_type: m.allocation_type, new_allocation_type: null,
        start_date: m.start_date, end_date: m.end_date, performed_by: "u-08", performed_by_name: name("u-08"),
        performed_at: `${m.end_date}T17:00:00Z`, notes: "Released after delivery",
      });
    }
  }
  items.push(
    { id: `h-${n++}`, project_id: "pr-01", user_id: "u-20", user_display_name: name("u-20"), action: "allocation_changed", old_role: null, new_role: null, old_allocation_type: "billable", new_allocation_type: "buffer", start_date: "2025-06-01", end_date: null, performed_by: "u-08", performed_by_name: name("u-08"), performed_at: "2026-02-10T11:00:00Z", notes: "Client reduced design scope" },
    { id: `h-${n++}`, project_id: "pr-01", user_id: "u-09", user_display_name: name("u-09"), action: "role_changed", old_role: "project_member", new_role: "project_lead", old_allocation_type: null, new_allocation_type: null, start_date: "2025-04-01", end_date: null, performed_by: "u-06", performed_by_name: name("u-06"), performed_at: "2025-10-01T11:00:00Z", notes: "Promoted to lead" },
  );
  return items.sort((a, b) => b.performed_at.localeCompare(a.performed_at));
};

// ─── Factory ────────────────────────────────────────────────────────────────

export const createDemoDatabase = (): DemoDatabase => {
  const users = buildUsers();
  const members = [...buildMembers(), ...PAST_MEMBERS];
  return {
    users,
    practices: PRACTICES.map((p) => ({ ...p })),
    clients: CLIENTS.map((c) => ({ ...c })),
    projects: PROJECTS.map((p) => ({ ...p, practice_ids: [...p.practice_ids] })),
    members,
    history: buildHistory(members, users),
    applications: APPLICATIONS.map((a) => ({ ...a })),
    appRoles: buildAppRoles(),
    userAppRoles: buildUserAppRoles(users),
  };
};

// ─── Static content for pages that have no backend API yet ──────────────────

export const DEMO_TASKS = [
  { id: "t-1", title: "Review sprint 14 release notes", project: "Retail Commerce Platform", due: "2026-12-26", priority: "high", status: "in_progress" },
  { id: "t-2", title: "Approve resource request for Cloud Migration Wave 2", project: "Cloud Migration Wave 2", due: "2026-12-27", priority: "critical", status: "todo" },
  { id: "t-3", title: "Quarterly utilisation report", project: "Internal", due: "2026-12-31", priority: "medium", status: "todo" },
  { id: "t-4", title: "Kick-off call with Fabrikam Health", project: "Patient Portal Modernization", due: "2026-12-29", priority: "high", status: "todo" },
  { id: "t-5", title: "Update practice skill matrix", project: "Internal", due: "2027-01-05", priority: "low", status: "in_progress" },
  { id: "t-6", title: "Close Learning App MVP retrospective", project: "Learning App MVP", due: "2026-12-20", priority: "medium", status: "done" },
  { id: "t-7", title: "Sign off data lake architecture", project: "Flight Ops Data Lake", due: "2026-12-22", priority: "high", status: "done" },
] as const;

export const DEMO_EVENTS = [
  { date: "2026-12-01", title: "Delivery review", color: "bg-blue-100 text-blue-700" },
  { date: "2026-12-04", title: "Practice heads sync", color: "bg-purple-100 text-purple-700" },
  { date: "2026-12-09", title: "Client QBR – Contoso", color: "bg-emerald-100 text-emerald-700" },
  { date: "2026-12-11", title: "Hiring panel", color: "bg-amber-100 text-amber-700" },
  { date: "2026-12-15", title: "Sprint 14 demo", color: "bg-blue-100 text-blue-700" },
  { date: "2026-12-18", title: "Town hall", color: "bg-pink-100 text-pink-700" },
  { date: "2026-12-22", title: "Architecture review", color: "bg-purple-100 text-purple-700" },
  { date: "2026-12-25", title: "Holiday", color: "bg-red-100 text-red-700" },
  { date: "2026-12-29", title: "Fabrikam kick-off", color: "bg-emerald-100 text-emerald-700" },
  { date: "2026-12-31", title: "Utilisation report due", color: "bg-amber-100 text-amber-700" },
];

export const DEMO_INVITATIONS = [
  { id: "i-1", email: "jordan.lee@northwind.example", role: "technical_manager", practice: "Engineering", invited_by: "Alex Morgan", status: "pending", sent: "2026-12-21", expires: "2026-12-28" },
  { id: "i-2", email: "aisha.khan@northwind.example", role: "employee", practice: "Data & AI", invited_by: "Mei Lin", status: "pending", sent: "2026-12-23", expires: "2026-12-30" },
  { id: "i-3", email: "peter.novak@northwind.example", role: "practice_head", practice: "Product Design", invited_by: "Alex Morgan", status: "accepted", sent: "2026-12-02", expires: "2026-12-09" },
  { id: "i-4", email: "lena.garcia@northwind.example", role: "employee", practice: "Cloud & DevOps", invited_by: "Carlos Mendes", status: "expired", sent: "2026-11-10", expires: "2026-11-17" },
  { id: "i-5", email: "omar.farouk@northwind.example", role: "admin", practice: "—", invited_by: "Alex Morgan", status: "cancelled", sent: "2026-11-02", expires: "2026-11-09" },
];
