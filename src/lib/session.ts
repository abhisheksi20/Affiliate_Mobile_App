import * as SecureStore from "expo-secure-store";

const KEY = "affiliate-mobile-session";

export type Role = "AFFILIATE" | "AFFILIATE_MANAGER" | "FINANCE" | "ADMIN";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type Session = {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
};

export async function getSession() {
  const raw = await SecureStore.getItemAsync(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

export async function saveSession(session: Session) {
  await SecureStore.setItemAsync(KEY, JSON.stringify(session));
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(KEY);
}
