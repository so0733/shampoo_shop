import axios from 'axios';

export const baseURL = (process.env.REACT_APP_API_URL || 'http://localhost:3001/api').replace(/\/$/, '');
const api = axios.create({ baseURL });

export function authHeaders() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: 'Bearer ' + token } : {};
}

api.interceptors.request.use(config => {
  Object.assign(config.headers, authHeaders());
  return config;
});

export default api;
