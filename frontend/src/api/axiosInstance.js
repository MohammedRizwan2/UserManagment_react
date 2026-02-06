import axios from 'axios';
import { store } from '../app/store';
import { setCredentials, logout } from '../features/auth/authSlice';

const axiosInstance = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth.user?.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const prevRequest = error?.config;


    if (error?.response?.status === 401 && !prevRequest?._retry) {
      prevRequest._retry = true;

      try {

        const res = await axios.post(
          '/api/users/refresh',
          {},
          { withCredentials: true }
        );

        const { accessToken } = res.data;


        const userData = JSON.parse(localStorage.getItem('userInfo'));
        store.dispatch(setCredentials({ ...userData, accessToken }));


        prevRequest.headers['Authorization'] = `Bearer ${accessToken}`;

        // Fix: If original request was multipart/form-data, forcing Content-Type from defaults breaks the boundary.
        // We delete it so Axios/Browser can set it correctly with the boundary.
        if (prevRequest.data instanceof FormData) {
          delete prevRequest.headers['Content-Type'];
        }

        // 3. Retry the original request with the new token
        return axiosInstance(prevRequest);
      } catch (refreshError) {
        // If the refresh call itself fails (403/401), the session is totally dead
        store.dispatch(logout());
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;