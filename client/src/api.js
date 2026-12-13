import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
});

export const errorMessage = (err) => err.response?.data?.message || err.message;

export default api;