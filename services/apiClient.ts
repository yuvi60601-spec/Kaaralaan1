import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";
import { handleApiError } from "./apiErrorHandler";
import { getRuntimeConfig } from "@/lib/redux/runtime-config";

const apiClient: AxiosInstance = axios.create({
  baseURL: getRuntimeConfig().apiUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const apiError = handleApiError(error);

    // Optional: Redirect to login or handle session expiry specifically if status is 401
    if (apiError.status === 401 && typeof window !== "undefined") {
      // window.location.href = '/login';
    }

    return Promise.reject(apiError);
  },
);

export default apiClient;
