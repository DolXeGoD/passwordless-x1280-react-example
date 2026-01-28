/**
 * 패스워드리스 API (passwordless-controller)
 *
 * 패스워드리스 등록, 로그인
 * Query Parameter로 요청 (RequestBody 아님)
 */
import apiClient from './client';
import type { ApiResponse } from './auth';

interface StatusResponse {
  exist: boolean;
}

interface RegisterResponse {
  qr: string;
  terms: number;
  corpId: string;
  registerKey: string;
  serverUrl: string;
  pushConnectorUrl: string;
  pushConnectorToken: string;
  userId: string;
}

interface TokenResponse {
  token: string;
}

interface AuthTriggerResponse {
  sessionId: string;
  term: number;
  pushConnectorUrl: string;
  pushConnectorToken: string;
  servicePassword: string;
  userId: string;
}

interface AuthResultResponse {
  auth: string; // 'Y' = 완료, 'W' = 대기, 'N' = 실패
  userId: string;
  hash: string;
}

/** GET /api/passwordless/registration-status?userId=xxx */
export async function checkRegistrationStatus(userId: string) {
  const response = await apiClient.get<ApiResponse<StatusResponse>>(
    '/passwordless/registration-status',
    { params: { userId } }
  );
  return response.data;
}

/** POST /api/passwordless/register?userId=xxx */
export async function registerPasswordless(userId: string) {
  const response = await apiClient.post<ApiResponse<RegisterResponse>>(
    '/passwordless/register',
    null,
    { params: { userId } }
  );
  return response.data;
}

/** POST /api/passwordless/withdraw?userId=xxx */
export async function withdraw(userId: string) {
  const response = await apiClient.post<ApiResponse<void>>(
    '/passwordless/withdraw',
    null,
    { params: { userId } }
  );
  return response.data;
}

/** GET /api/passwordless/one-time-token?userId=xxx */
export async function getOneTimeToken(userId: string) {
  const response = await apiClient.get<ApiResponse<TokenResponse>>(
    '/passwordless/one-time-token',
    { params: { userId } }
  );
  return response.data;
}

/** POST /api/passwordless/authenticate?userId=xxx&token=xxx */
export async function authenticate(userId: string, token: string) {
  const response = await apiClient.post<ApiResponse<AuthTriggerResponse>>(
    '/passwordless/authenticate',
    null,
    { params: { userId, token } }
  );
  return response.data;
}

/** GET /api/passwordless/auth-result?userId=xxx&sessionId=xxx */
export async function checkAuthResult(userId: string, sessionId: string) {
  const response = await apiClient.get<ApiResponse<AuthResultResponse>>(
    '/passwordless/auth-result',
    { params: { userId, sessionId } }
  );
  return response.data;
}

/** POST /api/passwordless/cancel?userId=xxx&sessionId=xxx */
export async function cancelAuth(userId: string, sessionId: string) {
  const response = await apiClient.post<ApiResponse<void>>(
    '/passwordless/cancel',
    null,
    { params: { userId, sessionId } }
  );
  return response.data;
}
