import {
  clearSession,
  getSession,
  saveSession,
  type SessionUser,
} from "@/lib/session";

export class ApiRequestError extends Error {
  constructor(message: string) {
    super(message);
  }
}

function baseUrl() {
  return (
    process.env.EXPO_PUBLIC_API_BASE_URL || "http://10.0.2.2:4000"
  ).replace(/\/$/, "");
}

let refreshTask: Promise<boolean> | null = null;

async function refreshTokens() {
  const session = await getSession();
  if (!session) return false;
  const response = await fetch(`${baseUrl()}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  });
  if (!response.ok) {
    await clearSession();
    return false;
  }
  const body = await response.json();
  await saveSession({
    accessToken: body.data.tokens.accessToken,
    refreshToken: body.data.tokens.refreshToken,
    user: body.data.user,
  });
  return true;
}

export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean } = {},
) {
  return request<T>(path, options, true);
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean },
  allowRefresh: boolean,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.auth !== false) {
    const session = await getSession();
    if (session) headers.Authorization = `Bearer ${session.accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl()}${path}`, {
      method: options.method || "GET",
      headers,
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiRequestError(
      "The API could not be reached. Check EXPO_PUBLIC_API_BASE_URL.",
    );
  }

  if (response.status === 401 && options.auth !== false && allowRefresh) {
    if (!refreshTask) {
      refreshTask = refreshTokens().finally(() => {
        refreshTask = null;
      });
    }
    if (await refreshTask) return request<T>(path, options, false);
  }

  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;
  if (!response.ok || !payload?.success) {
    throw new ApiRequestError(payload?.error?.message || "The request failed.");
  }
  return payload.data as T;
}

export type AuthResponse = {
  user: SessionUser;
  tokens: { accessToken: string; refreshToken: string };
  affiliate?: {
    referralCode: string;
    referralUrl: string;
    payoutLabel: string;
  } | null;
};
