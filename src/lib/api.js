import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  timeout: 12000,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("agrovault_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function messageFrom(error) {
  return error.response?.data?.message || error.message || "An unexpected error occurred.";
}

export default api;
