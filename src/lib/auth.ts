"use client";

import { useSyncExternalStore } from "react";
import { api, SESSION_STORAGE_KEY } from "./backend-api";

export interface AuthUser {
  id: string;
  name: string;
  role: "student" | "admin";
  studentId: string;
  accessToken: string;
  expiresAt: string;
  registeredAt?: string;
  status?: string;
  contact?: string;
}
export interface AuthSession { user: AuthUser; token: string; expiresAt: string }
export type AuthResult = { ok: true; user: AuthUser } | { ok: false; error: string };
const sessionEvent = "campus-relay:session";
let rawCache: string | null | undefined;
let sessionCache: AuthSession | null = null;

function readSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw !== rawCache) {
      rawCache = raw;
      sessionCache = raw ? JSON.parse(raw) as AuthSession : null;
    }
    return sessionCache?.token && Date.parse(sessionCache.expiresAt) > Date.now() ? sessionCache : null;
  } catch { return null; }
}
function subscribe(callback: () => void) {
  window.addEventListener(sessionEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(sessionEvent, callback);
    window.removeEventListener("storage", callback);
  };
}
function login(user: AuthUser) {
  const { accessToken, expiresAt } = user;
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ user, token: accessToken, expiresAt }));
  window.dispatchEvent(new Event(sessionEvent));
}
export function clearSession() {
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
  window.dispatchEvent(new Event(sessionEvent));
}
function logout() {
  const token = readSession()?.token;
  clearSession();
  if (token) void api("/auth/logout", { body: {}, token }).catch(() => {});
}
export function useSession() {
  const session = useSyncExternalStore(subscribe, readSession, () => null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return { user: session?.user ?? null, session, ready, login, logout };
}
