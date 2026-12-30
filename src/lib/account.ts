import { useSyncExternalStore } from "react";

export type Session = { name: string; email: string };

type StoredAccount = Session & { salt: string; hash: string };

const ACCOUNTS = "khatirtrader.accounts";
const SESSION = "khatirtrader.session";
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSession: Session | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

function readAccounts(): StoredAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(ACCOUNTS) ?? "[]") as StoredAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  localStorage.setItem(ACCOUNTS, JSON.stringify(accounts));
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION);
  if (raw === cachedRaw) return cachedSession;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as Session) : null;
    cachedSession =
      parsed?.email && parsed.name ? { name: parsed.name, email: parsed.email } : null;
  } catch {
    cachedSession = null;
  }
  return cachedSession;
}

function setSession(session: Session | null) {
  if (session) localStorage.setItem(SESSION, JSON.stringify(session));
  else localStorage.removeItem(SESSION);
  emit();
}

export function useSession() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSession,
    () => null,
  );
}

export type AccountErrorCode = "name" | "email" | "password" | "exists" | "credentials";

export class AccountError extends Error {
  code: AccountErrorCode;
  constructor(code: AccountErrorCode) {
    super(code);
    this.code = code;
  }
}

export async function registerAccount(input: { name: string; email: string; password: string }) {
  const name = input.name.trim().replace(/\s+/g, " ");
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  if (name.length < 2) throw new AccountError("name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AccountError("email");
  if (password.length < 8) throw new AccountError("password");
  const accounts = readAccounts();
  if (accounts.some((account) => account.email === email)) throw new AccountError("exists");
  const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await hashPassword(password, salt);
  accounts.push({ name, email, salt, hash });
  writeAccounts(accounts);
  setSession({ name, email });
}

export async function loginAccount(input: { email: string; password: string }) {
  const email = input.email.trim().toLowerCase();
  const account = readAccounts().find((item) => item.email === email);
  const hash = account ? await hashPassword(input.password, account.salt) : "";
  if (!account || hash !== account.hash) throw new AccountError("credentials");
  setSession({ name: account.name, email: account.email });
}

export function logoutAccount() {
  setSession(null);
}

async function hashPassword(password: string, saltHex: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: hexToBytes(saltHex), iterations: 100_000, hash: "SHA-256" },
    key,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

function bytesToHex(bytes: Uint8Array) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1)
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  return bytes;
}
