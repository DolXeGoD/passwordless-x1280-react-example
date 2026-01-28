/**
 * 인증 Context
 *
 * 앱 전체에서 로그인 상태 공유할 때 사용
 *
 * 사용법:
 * 1. App.tsx에서 <AuthProvider>로 감싸기
 * 2. 컴포넌트에서 useAuth() 훅으로 로그인 상태 가져오기
 */
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import * as authApi from '../api/auth';

interface AuthContextType {
  isLoggedIn: boolean;
  userId: string | null;
  login: (userId: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // 앱 시작할 때 로그인 상태 확인
  useEffect(() => {
    authApi.checkLoginStatus()
      .then((response) => {
        if (response.success && response.data) {
          setIsLoggedIn(true);
        }
      })
      .catch(() => {
        setIsLoggedIn(false);
      });
  }, []);

  function login(id: string) {
    setIsLoggedIn(true);
    setUserId(id);
  }

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      setIsLoggedIn(false);
      setUserId(null);
    }
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, userId, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth는 AuthProvider 안에서 사용해야 함');
  }
  return context;
}
