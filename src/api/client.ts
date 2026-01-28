/**
 * Axios 클라이언트 설정
 *
 * withCredentials: true → 쿠키(JSESSIONID) 자동 전송
 */
import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

export default apiClient;
