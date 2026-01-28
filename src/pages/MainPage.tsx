/**
 * 메인 페이지
 *
 * 로그인한 사용자에게 패스워드리스 등록 기능 제공
 * 로그인 안 했으면 로그인 페이지로 안내
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import * as passwordlessApi from '../api/passwordless';
import QRModal from '../components/QRModal';

export default function MainPage() {
  const navigate = useNavigate();
  const { isLoggedIn, userId, logout } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [qrData, setQrData] = useState<{ qrUrl: string; terms: number } | null>(null);

  // 로그아웃
  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  // 패스워드리스 등록
  async function handlePasswordlessRegister() {
    if (!userId) {
      setError('사용자 정보를 확인할 수 없습니다.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // [1단계] 패스워드리스 등록 여부 확인
      const statusResponse = await passwordlessApi.checkRegistrationStatus(userId);

      if (statusResponse.data.exist) {
        setError('이미 패스워드리스가 등록되어 있습니다.');
        return;
      }

      // [2단계] 패스워드리스 등록 API 호출
      const registerResponse = await passwordlessApi.registerPasswordless(userId);
      const qrUrl = registerResponse.data.qr;
      const terms = registerResponse.data.terms;

      // [3단계] QR 모달 표시
      setQrData({ qrUrl, terms });
    } catch {
      setError('패스워드리스 등록에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  function handleQRClose() {
    setQrData(null);
  }

  function handleQRTimeout() {
    setQrData(null);
    setError('QR 코드가 만료되었습니다. 다시 시도해주세요.');
  }

  // 비로그인 상태
  if (!isLoggedIn) {
    return (
      <div className="page-container">
        <div className="card card-center">
          <h1 className="title">환영합니다</h1>
          <p className="text">로그인이 필요합니다.</p>
          <button className="btn btn-primary" onClick={() => navigate('/login')}>
            로그인하기
          </button>
        </div>
      </div>
    );
  }

  // 로그인 상태
  return (
    <div className="page-container">
      <div className="card card-center">
        <h1 className="title">메인 페이지</h1>
        <p className="text">
          안녕하세요, <strong>{userId}</strong>님!
        </p>

        {error && <div className="error-message">{error}</div>}

        <div className="button-group">
          <button
            className="btn btn-success"
            onClick={handlePasswordlessRegister}
            disabled={loading}
          >
            {loading ? '처리 중...' : '패스워드리스 등록'}
          </button>
          <button className="btn btn-secondary" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </div>

      {qrData && (
        <QRModal
          qrUrl={qrData.qrUrl}
          terms={qrData.terms}
          onClose={handleQRClose}
          onTimeout={handleQRTimeout}
        />
      )}
    </div>
  );
}
