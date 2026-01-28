/**
 * 인증 API (auth-controller)
 *
 * 일반 로그인, 회원가입, 로그아웃
 * JSON Body로 요청
 */
import apiClient from './client';

// 서버 공통 응답 형식
export interface ApiResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
}

/** POST /api/auth/login */
export async function login(id: string, password: string) {
  const response = await apiClient.post<ApiResponse<void>>(
    '/auth/login',
    { id, password }
  );
  return response.data;
}

/** POST /api/auth/register */
export async function register(id: string, password: string) {
  const response = await apiClient.post<ApiResponse<void>>(
    '/auth/register',
    { id, password }
  );
  return response.data;
}

/** POST /api/auth/logout */
export async function logout() {
  const response = await apiClient.post<ApiResponse<void>>('/auth/logout');
  return response.data;
}

/** GET /api/auth/status */
export async function checkLoginStatus() {
  const response = await apiClient.get<ApiResponse<boolean>>('/auth/status');
  return response.data;
}
