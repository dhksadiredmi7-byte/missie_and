export interface StoredAuthUser {
  name: string;
  email: string;
}

interface StoredAccountRecord {
  email: string;
  name: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
}

const ACCOUNTS_KEY = 'amishghar_accounts_v1';

function fallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const material = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    try {
      const encoded = new TextEncoder().encode(material);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return fallbackHash(material);
    }
  }
  return fallbackHash(material);
}

function generateSalt(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(12);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
}

async function loadAccounts(): Promise<StoredAccountRecord[]> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as StoredAccountRecord[];
      }
    }
  } catch {
    // Ignore storage read failure
  }

  // Seed initial store owner account on first run
  const defaultSalt = 'amishghar-seed-salt';
  const defaultHash = await hashPassword('goodmood', defaultSalt);
  const seeded: StoredAccountRecord[] = [
    {
      email: 'admin@amish.app',
      name: 'AmishGhar Admin',
      salt: defaultSalt,
      passwordHash: defaultHash,
      createdAt: Date.now(),
    },
  ];
  saveAccounts(seeded);
  return seeded;
}

function saveAccounts(accounts: StoredAccountRecord[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota failure
  }
}

export async function authenticateWithCredentials(
  email: string,
  password: string
): Promise<{ ok: true; user: StoredAuthUser } | { ok: false; error: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = await loadAccounts();
  const account = accounts.find((acc) => acc.email.toLowerCase() === normalizedEmail);
  if (!account) {
    return {
      ok: false,
      error: 'No account found for that email. Create an account below.',
    };
  }

  const candidateHash = await hashPassword(password, account.salt);
  if (candidateHash !== account.passwordHash) {
    return {
      ok: false,
      error: 'Incorrect password. Please check and try again.',
    };
  }

  return {
    ok: true,
    user: { name: account.name, email: account.email },
  };
}

export async function registerWithCredentials(
  name: string,
  email: string,
  password: string
): Promise<{ ok: true; user: StoredAuthUser } | { ok: false; error: string }> {
  const cleanName = name.trim().slice(0, 80);
  const normalizedEmail = email.trim().toLowerCase().slice(0, 120);
  if (cleanName.length < 2) {
    return { ok: false, error: 'Please enter your full name.' };
  }
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const accounts = await loadAccounts();
  if (accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
    return {
      ok: false,
      error: 'An account with that email already exists. Try signing in instead.',
    };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const nextRecord: StoredAccountRecord = {
    email: normalizedEmail,
    name: cleanName,
    salt,
    passwordHash,
    createdAt: Date.now(),
  };

  saveAccounts([...accounts, nextRecord]);
  return {
    ok: true,
    user: { name: cleanName, email: normalizedEmail },
  };
}

export async function checkAccountExists(email: string): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) return false;
  const accounts = await loadAccounts();
  return accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail);
}

export async function updateAccountPassword(
  email: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (newPassword.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters.' };
  }

  const accounts = await loadAccounts();
  const idx = accounts.findIndex((acc) => acc.email.toLowerCase() === normalizedEmail);
  if (idx < 0) {
    return { ok: false, error: 'No account found for that email address.' };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  const updated = accounts.map((acc, i) =>
    i === idx ? { ...acc, salt, passwordHash } : acc
  );
  saveAccounts(updated);
  return { ok: true };
}
