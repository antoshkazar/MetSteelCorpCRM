import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { loginRequest, type LoginResponse } from './api';

interface AuthState {
  token: string | null;
  user: LoginResponse['user'] | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthState>({
  token: null,
  user: null,
  login: async () => {
    /* noop */
  },
  logout: () => {},
  isAuthenticated: false,
});

const AUTH_TOKEN_KEY = 'authToken';
const AUTH_USER_KEY = 'authUser';
const USER_NAME_KEY = 'userFullName';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(AUTH_TOKEN_KEY),
  );
  const [user, setUser] = useState<LoginResponse['user'] | null>(() => {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as LoginResponse['user']) : null;
  });
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    setIsRestoring(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await loginRequest({ email, password });
    setToken(response.accessToken);
    setUser(response.user);
    localStorage.setItem(AUTH_TOKEN_KEY, response.accessToken);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.user));
    localStorage.setItem(
      USER_NAME_KEY,
      response.user.fullName ?? response.user.email,
    );
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(USER_NAME_KEY);
  };

  const value = useMemo<AuthState>(
    () => ({
      token,
      user,
      login,
      logout,
      isAuthenticated: Boolean(token),
    }),
    [token, user],
  );

  if (isRestoring) {
    return null;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

