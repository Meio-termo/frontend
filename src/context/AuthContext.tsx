import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authService } from '../services/authService';
import type { LoginPayload, SignUpPayload, User, UserRole } from '../types/auth';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signUp: (payload: SignUpPayload) => Promise<User>;
  login: (payload: LoginPayload) => Promise<User>;
  logout: () => Promise<void>;
  selectRole: (role: UserRole) => Promise<User>;
  verifyIdentity: () => Promise<User>;
  requestPasswordReset: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    authService
      .getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const signUp = useCallback(async (payload: SignUpPayload) => {
    const created = await authService.signUp(payload);
    setUser(created);
    return created;
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const loggedIn = await authService.login(payload);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const selectRole = useCallback(
    async (role: UserRole) => {
      if (!user) {
        throw new Error('You must be signed in to select a role.');
      }
      const updated = await authService.selectRole(user.id, role);
      setUser(updated);
      return updated;
    },
    [user]
  );

  const verifyIdentity = useCallback(async () => {
    if (!user) {
      throw new Error('You must be signed in to verify identity.');
    }
    const updated = await authService.verifyIdentity(user.id);
    setUser(updated);
    return updated;
  }, [user]);

  const requestPasswordReset = useCallback(async (email: string) => {
    await authService.requestPasswordReset(email);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      signUp,
      login,
      logout,
      selectRole,
      verifyIdentity,
      requestPasswordReset,
    }),
    [user, isLoading, signUp, login, logout, selectRole, verifyIdentity, requestPasswordReset]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
