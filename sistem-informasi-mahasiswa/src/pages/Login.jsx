import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { FaUser, FaLock, FaSignInAlt, FaSpinner, FaEye, FaEyeSlash } from "react-icons/fa";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  // Password field UX states
  const [showPass, setShowPass] = useState(false);
  const [peekPass, setPeekPass] = useState(false);
  const [passFocused, setPassFocused] = useState(false);

  const isRevealed = showPass || peekPass;
  const eyeVisible = passFocused || password.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMsg("");
    setLoading(true);
    try {
      const res = await api.post("/login", { username, password });
      const { token, user } = res.data;
      login(token, user);

      if (user.akses === "admin" || user.akses === "super_admin") navigate("/mahasiswa");
      else navigate("/dashboard-dosen");
    } catch (err) {
      // --- Modifikasi ringan untuk deteksi password salah ---
      const rawMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Login gagal. Silakan coba lagi.";

      // Jika server mengembalikan pesan tentang password salah → tampilkan teks lebih jelas
      const msg =
        /password/i.test(rawMsg)
          ? "Password salah. Silakan coba lagi."
          : rawMsg;

      setErrMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const startPeek = () => setPeekPass(true);
  const stopPeek = () => setPeekPass(false);

  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
      <div
        className="bg-white p-4 shadow"
        style={{
          width: "100%",
          maxWidth: "400px",
          borderLeft: "5px solid #4630c2",
          borderRadius: "8px",
        }}
      >
        <div className="text-center mb-4">
          <img
            src="/logo-unhas.png"
            alt="Logo UNHAS"
            style={{ width: "70px", marginBottom: "10px" }}
          />
          <h5 className="bold mb-0" style={{ color: "#4630c2" }}>
            Universitas Hasanuddin
          </h5>
          <small className="text-muted mb-3">Login Sistem Informasi Mahasiswa</small>
        </div>

        {errMsg && <div className="alert alert-danger">{errMsg}</div>}

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="form-group position-relative mb-3">
            <FaUser
              style={{
                position: "absolute",
                top: "50%",
                left: 12,
                transform: "translateY(-50%)",
                color: "#7f8c8d",
              }}
              aria-hidden="true"
            />
            <input
              type="text"
              className="form-control ps-5 py-2"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              disabled={isLoading}
            />
          </div>

          {/* Password modern + show/hide */}
          <div className="form-group position-relative mb-3">
            <FaLock
              style={{
                position: "absolute",
                top: "50%",
                left: 12,
                transform: "translateY(-50%)",
                color: "#7f8c8d",
              }}
              aria-hidden="true"
            />
            <input
              type={isRevealed ? "text" : "password"}
              className="form-control ps-5 pe-5 py-2"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setPassFocused(true)}
              onBlur={() => setPassFocused(false)}
              autoComplete="current-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              disabled={isLoading}
            />

            {/* Eye button */}
            <button
              type="button"
              className="btn btn-sm position-absolute"
              onMouseDown={startPeek}
              onMouseUp={stopPeek}
              onMouseLeave={stopPeek}
              onTouchStart={startPeek}
              onTouchEnd={stopPeek}
              onClick={() => setShowPass((s) => !s)}
              style={{
                right: 8,
                top: "50%",
                transform: "translateY(-50%)",
                transition: "opacity .18s ease, transform .18s ease",
                opacity: eyeVisible ? 1 : 0,
                pointerEvents: eyeVisible ? "auto" : "none",
                backgroundColor: "transparent",
                border: "1px solid rgba(255,255,255,0.6)",
                color: "#6c757d",
              }}
              aria-label={isRevealed ? "Sembunyikan password" : "Tampilkan password"}
              title={isRevealed ? "Sembunyikan" : "Tampilkan"}
              disabled={isLoading}
            >
              {isRevealed ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <button
            type="submit"
            className="btn w-100 fw-semibold text-white"
            style={{ backgroundColor: "#4630c2" }}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <FaSpinner className="me-2 fa-spin" /> Memproses...
              </>
            ) : (
              <>
                <FaSignInAlt className="me-2" /> Login
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
