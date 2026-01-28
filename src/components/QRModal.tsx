/**
 * QR 코드 모달
 *
 * 패스워드리스 등록할 때 QR 코드 표시
 * 타이머가 0이 되면 자동으로 닫힘
 */
import { useEffect, useState } from 'react';

interface QRModalProps {
  qrUrl: string;
  terms: number;
  onClose: () => void;
  onTimeout: () => void;
}

export default function QRModal({ qrUrl, terms, onClose, onTimeout }: QRModalProps) {
  const [remainingTime, setRemainingTime] = useState(terms);

  useEffect(() => {
    if (remainingTime <= 0) {
      onTimeout();
      return;
    }

    const timer = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingTime, onTimeout]);

  // 125초 → "2:05" 형식
  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          &times;
        </button>

        <h2 className="modal-title">패스워드리스 등록</h2>

        <p className="modal-description">
          모바일 앱에서 아래 QR 코드를 스캔해주세요.
        </p>

        <div className="qr-container">
          <img src={qrUrl} alt="QR Code" className="qr-image" />
        </div>

        <div className="timer">
          남은 시간: <span className="timer-value">{formatTime(remainingTime)}</span>
        </div>

        <p className="hint">
          QR 코드는 {terms}초 후 만료됩니다.
        </p>
      </div>
    </div>
  );
}
