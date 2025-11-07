// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Mahasiswa from "./pages/dashboard/Mahasiswa";
import MahasiswaDetail from "./pages/dashboard/MahasiswaDetail";
import DosenPage from "./pages/dashboard/Dosen";
import DosenDetail from "./pages/dashboard/DosenDetail";
import MataKuliah from "./pages/dashboard/Matakuliah";
import Admin from "./pages/dashboard/Admin";
import RoleRoute from "./routes/RoleRoute";
import TaAdviseeList from "./pages/dashboard/TaAdviseeList";
import TaAdviseeDetail from "./pages/dashboard/TaAdviseeDetail";
import ExaminerStudents from "./pages/dashboard/ExaminerStudents";
import PaAdviseeList from "./pages/dashboard/PaAdviseeList";
import PaAdviseeDetail from "./pages/dashboard/PaAdviseeDetail";
import NotFound from "./pages/NotFound"; // <-- tambahkan ini

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      {/* Admin / SuperAdmin */}
      <Route path="/mahasiswa" element={<RoleRoute allow={["super_admin","admin"]}><Mahasiswa /></RoleRoute>} />
      <Route path="/mahasiswa/:id" element={<RoleRoute allow={["super_admin","admin"]}><MahasiswaDetail /></RoleRoute>} />
      <Route path="/matakuliah" element={<RoleRoute allow={["super_admin","admin"]}><MataKuliah /></RoleRoute>} />
      <Route path="/dosen" element={<RoleRoute allow={["super_admin","admin"]}><DosenPage /></RoleRoute>} />
      <Route path="/dosen/:id" element={<RoleRoute allow={["super_admin","admin"]}><DosenDetail /></RoleRoute>} />
      <Route path="/admin" element={<RoleRoute allow={["super_admin"]}><Admin /></RoleRoute>} />

      {/* Dosen */}
      <Route path="/pa" element={<RoleRoute allow={["dosen"]}><PaAdviseeList /></RoleRoute>} />
      <Route path="/pa/:id" element={<RoleRoute allow={["dosen"]}><PaAdviseeDetail /></RoleRoute>} />
      <Route path="/ta" element={<RoleRoute allow={["dosen"]}><TaAdviseeList /></RoleRoute>} />
      <Route path="/ta/:id" element={<RoleRoute allow={["dosen"]}><TaAdviseeDetail /></RoleRoute>} />
      <Route path="/pengujian" element={<RoleRoute allow={["dosen"]}><ExaminerStudents /></RoleRoute>} />

      {/* Alias lama */}
      <Route path="/dashboard-dosen" element={<Navigate to="/pa" replace />} />

      {/* Fallback 404 — taruh PALING BAWAH */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
