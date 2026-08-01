import axios from "axios";

export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("abcsourcing_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg =
      err?.response?.data?.error || err?.message || "Something went wrong";
    return Promise.reject(new Error(msg));
  }
);

export const fmt = (n) =>
  "৳" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
