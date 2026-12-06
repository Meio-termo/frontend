import type {
  AuthServiceInterface,
  LoginPayload,
  SignUpPayload,
  User,
  UserRole,
} from '../types/auth';

const SESSION_KEY = 'meio_termo_session_user';
const USERS_KEY = 'meio_termo_mock_users';

interface StoredUser extends User {
  password: string;
}

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Mock implementation of AuthServiceInterface for local frontend development.
 * Replace with an ApiAuthService that calls your backend endpoints when ready.
 */
class MockAuthService implements AuthServiceInterface {
  private readUsers(): StoredUser[] {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? (JSON.parse(raw) as StoredUser[]) : [];
    } catch {
      return [];
    }
  }

  private writeUsers(users: StoredUser[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  private sanitizeUser(stored: StoredUser): User {
    const { password: _password, ...user } = stored;
    return user;
  }

  async getCurrentUser(): Promise<User | null> {
    await delay(100);
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }

  async signUp(payload: SignUpPayload): Promise<User> {
    await delay();
    const users = this.readUsers();
    const normalizedEmail = payload.email.trim().toLowerCase();

    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      name: payload.name.trim(),
      email: normalizedEmail,
      password: payload.password,
      role: null,
      createdAt: new Date().toISOString(),
    };

    this.writeUsers([...users, newUser]);
    const sessionUser = this.sanitizeUser(newUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  }

  async login(payload: LoginPayload): Promise<User> {
    await delay();
    const users = this.readUsers();
    const normalizedEmail = payload.email.trim().toLowerCase();

    const matched = users.find(
      (u) => u.email === normalizedEmail && u.password === payload.password
    );

    if (!matched) {
      throw new Error('Invalid email or password.');
    }

    const sessionUser = this.sanitizeUser(matched);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  }

  async logout(): Promise<void> {
    await delay(100);
    localStorage.removeItem(SESSION_KEY);
  }

  async selectRole(userId: string, role: UserRole): Promise<User> {
    await delay(250);
    const users = this.readUsers();
    const index = users.findIndex((u) => u.id === userId);

    if (index === -1) {
      throw new Error('User session not found.');
    }

    const updated: StoredUser = { ...users[index], role };
    users[index] = updated;
    this.writeUsers(users);

    const sessionUser = this.sanitizeUser(updated);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  }

  async verifyIdentity(userId: string): Promise<User> {
    await delay(300);
    const users = this.readUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) {
      throw new Error('User session not found.');
    }
    const updated: StoredUser = { ...users[index], isVerified: true };
    users[index] = updated;
    this.writeUsers(users);
    const sessionUser = this.sanitizeUser(updated);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  }

  async requestPasswordReset(email: string): Promise<void> {
    await delay(300);
    if (!email.trim()) {
      throw new Error('Please enter your email address.');
    }
    // Mock: always resolves without revealing account existence
  }
}

/**
 * Swap `new MockAuthService()` with `new ApiAuthService()` when connecting
 * to the real backend API.
 */
export const authService: AuthServiceInterface = new MockAuthService();
