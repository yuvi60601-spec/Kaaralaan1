import { AxiosError } from "axios";
import toast from "react-hot-toast";

export interface ApiError {
  message: string;
  status?: number;
  data?: any;
}

const extractStringMessage = (val: any): string | null => {
  if (!val) return null;
  if (typeof val === "string") return val;
  if (Array.isArray(val)) {
    return val.map(extractStringMessage).filter(Boolean).join(", ");
  }
  if (typeof val === "object") {
    const innerMsg =
      val.message ||
      val.response?.message ||
      val.error ||
      val.response?.error ||
      val.data?.message ||
      val.data?.error ||
      val.errors;

    if (innerMsg) {
      const result = extractStringMessage(innerMsg);
      if (result) return result;
    }

    return Object.entries(val)
      .map(([key, value]) => {
        if (["statusCode", "path", "timestamp", "options", "status"].includes(key)) {
          return null;
        }
        const valStr = extractStringMessage(value);
        return valStr ? `${key}: ${valStr}` : null;
      })
      .filter(Boolean)
      .join("; ");
  }
  return String(val);
};

export const handleApiError = (error: AxiosError): ApiError => {
  let message = "An unexpected error occurred";
  let status: number | undefined;
  let data: any;

  if (error.response) {
    status = error.response.status;
    data = error.response.data;

    // Handle stringified JSON responses
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (e) {
        // Not a JSON string
      }
    }

    const extracted = extractStringMessage(data);
    if (extracted) {
      message = extracted;
    } else {
      message = error.response.statusText || message;
    }

    // Set fallback messages if we failed to get a specific one
    if (message === "An unexpected error occurred" || !message) {
      switch (status) {
        case 400:
          message = "Bad Request";
          break;
        case 401:
          message = "Unauthorized. Please login again.";
          break;
        case 403:
          message = "You do not have permission to perform this action.";
          break;
        case 404:
          message = "Resource not found.";
          break;
        case 500:
          message = "Server error. Please try again later.";
          break;
      }
    }
  } else if (error.request) {
    message = "No response from server. Check your internet connection.";
  } else {
    message = error.message;
  }

  // Display the error toast (ensuring client-side execution)
  if (typeof window !== "undefined") {
    toast.error(message);
  }

  // Consistent logging for debugging
  console.error(`[API Error] ${status ? `(${status}) ` : ""}${message}`, {
    url: error.config?.url,
    method: error.config?.method,
    data: error.response?.data,
  });

  return { message, status, data };
};
