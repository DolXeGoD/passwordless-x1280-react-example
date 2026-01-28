/**
 * 로그인 페이지
 *
 * 두 가지 로그인 방식 지원:
 * 1. 일반 로그인: 아이디 + 비밀번호
 * 2. 패스워드리스 로그인: 아이디만 입력 → 모바일 앱에서 인증
 */
import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import * as authApi from '../api/auth';
import * as passwordlessApi from '../api/passwordless';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  // ==================== 라우터 & 인증 ====================
  const navigate = useNavigate();
  const { login } = useAuth();

  // ==================== 상태 ====================
  // 로그인 모드: 'normal' = 일반 로그인, 'passwordless' = 패스워드리스 로그인
  const [mode, setMode] = useState<'normal' | 'passwordless'>('normal');

  // 입력 필드
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');

  // UI 상태
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pollingMessage, setPollingMessage] = useState('');

  // ==================== Ref (리렌더링 없이 값 유지) ====================
  // setInterval 타이머 ID 저장용
  const pollingTimerRef = useRef<number | null>(null);
  // 패스워드리스 인증 세션 ID 저장용
  const sessionIdRef = useRef<string | null>(null);

  // ==================== 일반 로그인 ====================
  async function handleNormalLogin(e: React.FormEvent) {
    e.preventDefault(); // 폼 제출 시 새로고침 방지

    setError('');
    setLoading(true);

    try {
      const response = await authApi.login(userId, password);

      if (response.success) {
        login(userId);
        navigate('/');
      } else {
        setError(response.message || '로그인에 실패했습니다.');
      }
    } catch {
      setError('로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  // ==================== 패스워드리스 로그인 ====================
  async function handlePasswordlessLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // [1단계] 패스워드리스 등록 여부 확인
      const statusResponse = await passwordlessApi.checkRegistrationStatus(userId);

      if (!statusResponse.data.exist) {
        setError('패스워드리스가 등록되지 않은 계정입니다. 일반 로그인 후 등록해주세요.');
        setMode('normal');
        setLoading(false);
        return;
      }

      // [2단계] 일회용 토큰 발급
      const tokenResponse = await passwordlessApi.getOneTimeToken(userId);
      const token = tokenResponse.data.token;

      // [3단계] 인증 요청 → sessionId 받아옴
      const authResponse = await passwordlessApi.authenticate(userId, token);
      console.log('authenticate 응답:', authResponse);

      const sessionId = authResponse.data.sessionId;

      if (!sessionId) {
        setError('인증 세션을 생성하지 못했습니다. 다시 시도해주세요.');
        setLoading(false);
        return;
      }

      sessionIdRef.current = sessionId;

      // [4단계] 폴링 시작 - 1초마다 인증 결과 확인
      setPollingMessage('모바일 앱에서 인증을 완료해주세요...');
      startPolling(userId, sessionId);
    } catch (err: unknown) {
      const axiosError = err as { response?: { status?: number } };

      if (axiosError.response?.status === 401) {
        setError('가입되지 않은 사용자입니다. 회원가입을 진행해주세요.');
        setTimeout(() => navigate('/register'), 2000);
      } else {
        setError('패스워드리스 로그인에 실패했습니다.');
      }
      setLoading(false);
    }
  }

  // ==================== 폴링: 인증 결과 확인 ====================
  function startPolling(userId: string, sessionId: string) {
    // 1초마다 서버에 인증 결과 확인
    pollingTimerRef.current = window.setInterval(async () => {
      try {
        const response = await passwordlessApi.checkAuthResult(userId, sessionId);

        if (response.data.auth === 'Y') {
          // 인증 완료
          stopPolling();
          setLoading(false);
          login(userId);
          navigate('/');
        }
        // 'W'면 대기 중이므로 계속 폴링
      } catch (err) {
        console.error('폴링 에러:', err);
      }
    }, 1000);
  }

  // ==================== 폴링 중지 ====================
  function stopPolling() {
    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
    setPollingMessage('');
  }

  // ==================== 인증 취소 ====================
  async function handleCancel() {
    if (sessionIdRef.current) {
      try {
        await passwordlessApi.cancelAuth(userId, sessionIdRef.current);
      } catch (err) {
        console.error('취소 에러:', err);
      }
    }

    stopPolling();
    sessionIdRef.current = null;
    setLoading(false);
    setError('인증이 취소되었습니다.');
  }

  // ==================== 탭 전환 ====================
  function switchToNormalLogin() {
    stopPolling();
    setMode('normal');
    setError('');
    setLoading(false);
  }

  function switchToPasswordlessLogin() {
    stopPolling();
    setMode('passwordless');
    setError('');
    setLoading(false);
  }

  // ==================== 화면 ====================
  return (
    <div className="page-container">
      <div className="card">
        <h1 className="title">로그인</h1>

        {/* 탭 버튼 */}
        <div className="tabs">
          <button
            className={`tab ${mode === 'normal' ? 'active' : ''}`}
            onClick={switchToNormalLogin}
            disabled={loading}
          >
            일반 로그인
          </button>
          <button
            className={`tab ${mode === 'passwordless' ? 'active' : ''}`}
            onClick={switchToPasswordlessLogin}
            disabled={loading}
          >
            패스워드리스 로그인
          </button>
        </div>

        {/* 에러 메시지 */}
        {error && <div className="error-message">{error}</div>}

        {/* 폴링 중 안내 */}
        {pollingMessage && <div className="info-message">{pollingMessage}</div>}

        {/* 일반 로그인 폼 */}
        {mode === 'normal' && (
          <form onSubmit={handleNormalLogin} className="form">
            <div className="input-group">
              <label className="label">사용자 ID</label>
              <input
                type="text"
                className="input"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="input-group">
              <label className="label">비밀번호</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '로그인 중...' : '로그인'}
            </button>
          </form>
        )}

        {/* 패스워드리스 로그인 폼 */}
        {mode === 'passwordless' && (
          <form onSubmit={handlePasswordlessLogin} className="form">
            <div className="input-group">
              <label className="label">사용자 ID</label>
              <input
                type="text"
                className="input"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            {pollingMessage ? (
              <button type="button" className="btn btn-danger" onClick={handleCancel}>
                인증 취소
              </button>
            ) : (
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? '확인 중...' : '패스워드리스 로그인'}
              </button>
            )}
          </form>
        )}

        {/* 회원가입 링크 */}
        <p className="link-text">
          계정이 없으신가요? <Link to="/register" className="link">회원가입</Link>
        </p>
      </div>
    </div>
  );
}
