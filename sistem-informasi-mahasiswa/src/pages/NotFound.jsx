import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaExclamationTriangle, FaArrowLeft } from "react-icons/fa";

export default function NotFound() {
  const { role } = useAuth() || {};

  // Arah default berdasarkan role
  const home =
    role === "dosen"
      ? "/pa"
      : role === "admin" || role === "super_admin"
      ? "/mahasiswa"
      : "/";

  return (
    <div
      className="d-flex align-items-center justify-content-center vh-100"
      style={{
        background:
          "linear-gradient(135deg, #4630c2 0%, #5c48dd 50%, #7a66e5 100%)",
        color: "#fff",
      }}
    >
      <div className="text-center p-4 rounded shadow-lg bg-white bg-opacity-10 backdrop-blur">
        <div className="mb-4">
          <FaExclamationTriangle
            size={80}
            className="text-warning bg-white bg-opacity-25 p-3 rounded-circle"
          />
        </div>

        <h1 className="fw-bold display-4 mb-2">404</h1>
        <h4 className="fw-semibold mb-3">Halaman Tidak Ditemukan</h4>
        <p className="text-white-50 mb-4" style={{ maxWidth: 420, margin: "0 auto" }}>
          Maaf, halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
          Periksa kembali URL atau kembali ke halaman utama.
        </p>

        <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
          <Link
            to={home}
            className="btn btn-light text-primary fw-semibold d-flex align-items-center justify-content-center"
          >
            <FaArrowLeft className="me-2" /> Kembali ke Beranda
          </Link>
          <Link
            to="/"
            className="btn btn-outline-light fw-semibold d-flex align-items-center justify-content-center"
          >
            Login Ulang
          </Link>
        </div>

        <hr className="border-light opacity-25 my-4" />
        <p className="small text-white-50 mb-0">
          © {new Date().getFullYear()} Universitas Hasanuddin — Sistem Akademik
        </p>
      </div>
    </div>
  );
}
