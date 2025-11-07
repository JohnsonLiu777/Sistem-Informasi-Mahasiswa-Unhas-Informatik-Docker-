// src/api/axios.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api"
  ,
});


// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_BASE,
// });

// === Tambahan: interceptor global untuk token expired ===
api.interceptors.response.use(
  (res) => res,
  (err) => {
    try {
      const status = err?.response?.status;
      const rawMsg = err?.response?.data?.message || err?.response?.data?.error || "";
      const msg = typeof rawMsg === "string" ? rawMsg.toLowerCase() : "";

      // Kondisi token kadaluwarsa / tidak valid (sesuaikan bila server punya kode lain)
      const isExpired =
        status === 401 ||
        status === 419 ||
        msg.includes("expired") ||
        msg.includes("token");

      if (isExpired && typeof window !== "undefined") {
        // Bersihkan semua kemungkinan sumber kredensial
        try {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          sessionStorage.removeItem("role");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          localStorage.removeItem("role");
        } catch {}

        // Set bendera agar Login.jsx bisa menampilkan modal "Sesi berakhir"
        try {
          localStorage.setItem("session_expired", "1");
        } catch {}

        // Pakai replace agar tidak bisa klik Back kembali ke halaman protected
        window.location.replace("/");
      }
    } catch {
      // abaikan error pada handler
    }
    return Promise.reject(err);
  }
);

export default api;
