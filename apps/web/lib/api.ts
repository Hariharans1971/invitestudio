/** Typed API client for the InviteStudio backend. */

/**
 * Browser calls MUST stay same-origin (/api/* via Next.js rewrites) so the
 * HttpOnly session cookie is first-party and works reliably across environments.
 * Server components must use an absolute URL — relative fetch() fails server-side.
 */
const BASE =
  typeof window === "undefined"
    ? (process.env.API_BASE_URL_INTERNAL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000")
    : "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail ?? body);
    } catch {
      /* keep statusText */
    }
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export interface TemplateSummary {
  id: string;
  name: string;
  category: string;
  designSystem?: "tamil-heritage" | "modern-editorial" | "joyful-celebrations" | "royal-luxury";
  format?: "portrait" | "landscape" | "square" | "suite";
  description: string;
  layout: string;
  photoSlots: string[];
  supportsWishes: boolean;
  supportsMultipleCeremonies: boolean;
  palettes: Array<{ id: string; name: string; bg: string; fg: string; accent: string }>;
  typographies: Array<{ id: string; name: string; display: string; body: string }>;
  animations: Array<{ id: string; name: string; type: string }>;
}

export interface HealthIssue {
  ruleId: string;
  severity: "blocking" | "warning" | "suggestion";
  message: string;
  fieldPath: string;
}

export interface HealthReport {
  issues: HealthIssue[];
  blockingCount: number;
  warningCount: number;
  suggestionCount: number;
  publishEligible: boolean;
}

export interface InvitationSummary {
  id: string;
  title: string;
  category: string;
  templateId: string;
  status: string;
  slug: string | null;
  hasPassword: boolean;
  firstPublishedAt: string | null;
  entitlementEnd: string | null;
  updatedAt: string;
  content?: InvitationContent;
}

export interface InvitationContent {
  schemaVersion: 1;
  title: string;
  category: string;
  names: { en: string; ta: string };
  familyLines: Array<{ en: string; ta: string }>;
  wishesEnabled: boolean;
  ceremonies: Array<{
    id: string;
    name: { en: string; ta: string };
    date: string;
    startTime: string;
    endTime: string;
    endsNextDay: boolean;
    venueId: string | null;
  }>;
  venues: Array<{ id: string; name: { en: string; ta: string }; address: string; mapLink: string }>;
  photos: Array<{ id: string; role: string; storageKey: string; widthPx: number; heightPx: number }>;
  appearance: { templateId: string; paletteId: string; typographyId: string; animationId: string };
  languages: Array<"en" | "ta">;
  passwordHash: string | null;
  rsvpDeadline: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  is_admin: boolean;
}

export const api = {
  // auth
  signup: (email: string, password: string, name: string) =>
    request<{ ok: boolean; user: User }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    }),
  login: (email: string, password: string) =>
    request<{ ok: boolean; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ ok: boolean; user: User | null; reason?: string | null }>("/api/auth/me"),
  logout: () => request<{ ok: boolean; user: null }>("/api/auth/logout", { method: "POST" }),
  forgotPassword: (email: string) =>
    request<{ ok: boolean; message: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  resetPassword: (email: string, code: string, newPassword: string) =>
    request<{ ok: boolean; user: User }>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, code, new_password: newPassword }),
    }),

  // templates
  showcaseTemplates: () =>
    request<{ templates: TemplateSummary[] }>("/api/templates/showcase"),
  templates: (category?: string) =>
    request<{ templates: TemplateSummary[] }>(`/api/templates${category ? `?category=${category}` : ""}`),
  template: (id: string) => request<{ template: TemplateSummary }>(`/api/templates/${id}`),

  // invitations
  createInvitation: (category: string, templateId: string) =>
    request<{ invitation: InvitationSummary }>("/api/invitations", {
      method: "POST",
      body: JSON.stringify({ category, template_id: templateId }),
    }),
  listInvitations: () => request<{ invitations: InvitationSummary[] }>("/api/invitations"),
  getInvitation: (id: string) => request<{ invitation: InvitationSummary }>(`/api/invitations/${id}`),
  updateContent: (id: string, content: InvitationContent) =>
    request<{ invitation: InvitationSummary }>(`/api/invitations/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ content }),
    }),
  health: (id: string) => request<{ report: HealthReport }>(`/api/invitations/${id}/health`, { method: "POST" }),
  switchPreview: (id: string, templateId: string) =>
    request<{ preview: SwitchPreview }>(`/api/invitations/${id}/switch-preview`, {
      method: "POST",
      body: JSON.stringify({ template_id: templateId }),
    }),
  switchTemplate: (id: string, templateId: string) =>
    request<{ invitation: InvitationSummary; preview: SwitchPreview }>(`/api/invitations/${id}/switch`, {
      method: "POST",
      body: JSON.stringify({ template_id: templateId }),
    }),
  duplicate: (id: string) => request<{ invitation: InvitationSummary }>(`/api/invitations/${id}/duplicate`, { method: "POST" }),
  remove: (id: string) => request<{ ok: boolean }>(`/api/invitations/${id}`, { method: "DELETE" }),
  publish: (id: string, password?: string) =>
    request<{ invitation: InvitationSummary }>(`/api/invitations/${id}/publish`, {
      method: "POST",
      body: JSON.stringify({ password: password ?? null }),
    }),
  unpublish: (id: string) => request<{ ok: boolean }>(`/api/invitations/${id}/unpublish`, { method: "POST" }),

  // media
  uploadPhoto: async (invitationId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${BASE}/api/media/upload?invitation_id=${invitationId}`, {
      method: "POST",
      credentials: "include",
      body: form,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new ApiError(res.status, typeof body.detail === "string" ? body.detail : "Upload failed");
    }
    return res.json() as Promise<{ media: { id: string; storageKey: string; url: string; widthPx: number; heightPx: number } }>;
  },

  // commerce
  createOrder: (invitationId: string) =>
    request<{ order: OrderInfo; checkout: Record<string, unknown>; test_mode: boolean }>("/api/commerce/orders", {
      method: "POST",
      body: JSON.stringify({ invitation_id: invitationId }),
    }),
  mockPay: (orderId: string, outcome: "success" | "failure" | "pending") =>
    request<{ ok: boolean }>("/api/commerce/mock-pay", {
      method: "POST",
      body: JSON.stringify({ order_id: orderId, outcome }),
    }),
  verifyPayment: (orderId: string) =>
    request<{ status: string; order?: OrderInfo; invoice?: { id?: string; reference: string; status: string } }>(
      "/api/commerce/verify",
      { method: "POST", body: JSON.stringify({ order_id: orderId }) },
    ),
  /** Checkout handler callback: server verifies the HMAC signature and settles (FR-PMV-003). */
  confirmPayment: (payload: {
    order_id: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) =>
    request<{ status: string; order?: OrderInfo; invoice?: { id?: string; reference: string; status: string } }>(
      "/api/commerce/confirm",
      { method: "POST", body: JSON.stringify(payload) },
    ),
  orders: () => request<{ orders: OrderInfo[] }>("/api/dashboard/orders"),

  // dashboard
  overview: () => request<{ counts: Record<string, number>; total: number }>("/api/dashboard/overview"),
  invitationDetails: (id: string) =>
    request<{
      invitation: { id: string; title: string; category: string; status: string; slug: string | null; entitlementEnd: string | null; hasPaidOrder: boolean };
      entitlementActive: boolean;
      orders: Array<{ reference: string; status: string; amountPaise: number; createdAt: string }>;
      invoices: Array<{ id: string; reference: string; version: number; status: string }>;
    }>(`/api/dashboard/invitations/${id}`),
  responses: (id: string) =>
    request<{
      ceremonies: Array<{ id: string; name: string }>;
      submissionCount: number;
      totalAttendees: number;
      perCeremony: Record<string, number>;
      mealSummary?: Record<string, number>;
      accommodationCount?: number;
      transportCount?: number;
      submissions: Array<{
        id: string;
        mode: string;
        representativeName: string;
        attendeeCount: number;
        attendance: Array<{ ceremonyId: string; count: number }>;
        message: string;
        mealPreference?: string;
        accommodationNeeded?: boolean;
        transportNeeded?: boolean;
        logisticsNotes?: string;
        submittedAt: string;
        possibleDuplicate: boolean;
      }>;
    }>(`/api/dashboard/invitations/${id}/responses`),
  responsesCsvUrl: (id: string) => `${BASE}/api/dashboard/invitations/${id}/responses.csv`,
  tasks: (id: string) =>
    request<{ tasks: Array<{ id: string; title: string; category: string; done: boolean }> }>(
      `/api/dashboard/invitations/${id}/tasks`,
    ),
  createTask: (id: string, title: string, category = "general") =>
    request<{ task: { id: string; title: string; category: string; done: boolean } }>(
      `/api/dashboard/invitations/${id}/tasks`,
      { method: "POST", body: JSON.stringify({ title, category }) },
    ),
  patchTask: (id: string, taskId: string, body: { done?: boolean; title?: string }) =>
    request<{ task: { id: string; title: string; category: string; done: boolean } }>(
      `/api/dashboard/invitations/${id}/tasks/${taskId}`,
      { method: "PATCH", body: JSON.stringify(body) },
    ),
  deleteTask: (id: string, taskId: string) =>
    request<{ ok: boolean }>(`/api/dashboard/invitations/${id}/tasks/${taskId}`, { method: "DELETE" }),

  // guest
  guestInvitation: (slug: string, password?: string) =>
    request<{ invitation: GuestInvitation }>(`/api/guest/${slug}${password ? `?password=${encodeURIComponent(password)}` : ""}`),
  guestWishes: (slug: string, password?: string) =>
    request<{ wishes: Array<{ name: string; message: string; submittedAt: string }> }>(
      `/api/guest/${slug}/wishes${password ? `?password=${encodeURIComponent(password)}` : ""}`,
    ),
  submitRsvp: (slug: string, body: RsvpBody) =>
    request<{ submission: RsvpSubmissionPublic }>(`/api/guest/${slug}/rsvp`, { method: "POST", body: JSON.stringify(body) }),
  getRsvp: (token: string) =>
    request<{ submission: RsvpSubmissionPublic; context?: RsvpTokenContext }>(`/api/guest/rsvp/${token}`),
  editRsvp: (token: string, body: RsvpBody) =>
    request<{ submission: RsvpSubmissionPublic }>(`/api/guest/rsvp/${token}`, { method: "PUT", body: JSON.stringify(body) }),

  // AI Cultural Assistant (Phase 16)
  assistSuggest: (payload: {
    category: string;
    names_en: string;
    names_ta: string;
    tone: "traditional" | "warm" | "editorial" | "festive";
    ceremony_names: string[];
  }) =>
    request<{
      suggestion: {
        source: string;
        titleSuggestion: string;
        greeting: { en: string; ta: string };
        familyLineSuggestion: { en: string; ta: string };
        proofreadNotes: string[];
        recommendedTone: string;
        requiresUserReview: boolean;
      };
    }>("/api/assist/suggest", { method: "POST", body: JSON.stringify(payload) }),

  // admin (FR-ADM-001..010)
  adminOverview: () =>
    request<{ invitations: number; orders: number; paidOrders: number; openReports: number }>("/api/admin/overview"),
  adminOrders: () =>
    request<{ orders: Array<{ reference: string; invitationId: string; ownerId: string; amountPaise: number; status: string; provider: string; createdAt: string }> }>("/api/admin/orders"),
  adminReports: () =>
    request<{ reports: Array<{ id: string; invitationId: string; reason: string; status: string; createdAt: string }> }>("/api/admin/reports"),
  adminResolveReport: (id: string, action: "unpublish" | "dismiss") =>
    request<{ ok: boolean }>(`/api/admin/reports/${id}/resolve`, { method: "POST", body: JSON.stringify({ action }) }),
  adminAudit: () =>
    request<{ events: Array<{ actor: string; action: string; target: string; detail: string; createdAt: string }> }>("/api/admin/audit"),
  adminInvoices: () =>
    request<{ invoices: Array<{ id: string; reference: string; version: number; status: string; createdAt: string }> }>("/api/admin/invoices"),
  adminRegenerateInvoice: (id: string) =>
    request<{ invoice: { reference: string; version: number; status: string } }>(`/api/invoices/${id}/regenerate`, { method: "POST" }),
};

export interface SwitchPreview {
  fromTemplateId: string;
  toTemplateId: string;
  preservedHidden: string[];
  preservedPhotos: string[];
  crossCategory: boolean;
  blockedPostPayment: boolean;
}

export interface OrderInfo {
  id: string;
  reference: string;
  invitationId: string;
  amountPaise: number;
  currency: string;
  status: string;
  provider: string;
  createdAt: string;
  invoice?: { id: string; reference: string; status: string; version: number } | null;
}

export interface GuestInvitation {
  slug: string;
  title: string;
  category: string;
  passwordProtected: boolean;
  rsvpDeadline: string;
  content: InvitationContent;
  template: TemplateSummary;
}

export interface RsvpBody {
  mode: "individual" | "family";
  representativeName: string;
  memberNames: string[];
  attendeeCount: number;
  attendance: Array<{ ceremonyId: string; count: number }>;
  message: string;
  password?: string;
  mealPreference?: "vegetarian" | "vegan" | "non-veg" | "jain" | "no-preference";
  accommodationNeeded?: boolean;
  transportNeeded?: boolean;
  logisticsNotes?: string;
}

export interface RsvpTokenContext {
  slug: string | null;
  title: string;
  invitationStatus: string;
  ceremonies: Array<{ id: string; name: { en: string; ta: string }; date: string; startTime: string }>;
  rsvpDeadline: string;
}

export interface RsvpSubmissionPublic {
  id: string;
  token: string;
  mode: string;
  representativeName: string;
  memberNames: string[];
  attendeeCount: number;
  attendance: Array<{ ceremonyId: string; count: number }>;
  message: string;
  mealPreference?: string;
  accommodationNeeded?: boolean;
  transportNeeded?: boolean;
  logisticsNotes?: string;
  submittedAt: string;
  updatedAt: string;
}
