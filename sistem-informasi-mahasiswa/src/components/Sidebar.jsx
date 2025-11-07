import { useMemo, useState, useEffect, useRef } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  FaUserGraduate, FaChalkboardTeacher, FaBook, FaUserShield, FaSignOutAlt, FaClipboardCheck,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import AccountEditModal from "./AccountEditModal";

export default function Sidebar() {
  const { user, role, logout } = useAuth() || {};
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // ---- 1) Tinggi viewport akurat di mobile (100dvh fallback) ----
  useEffect(() => {
    const setVH = () => {
      document.documentElement.style.setProperty("--vh", `${window.innerHeight}px`);
    };
    setVH();
    window.addEventListener("resize", setVH);
    window.addEventListener("orientationchange", setVH);
    return () => {
      window.removeEventListener("resize", setVH);
      window.removeEventListener("orientationchange", setVH);
    };
  }, []);

  // ---- 2) Collapse otomatis untuk layar kecil (dengan debounce) ----
  const mqRef = useRef(null);
  useEffect(() => {
    mqRef.current = window.matchMedia("(max-width: 992px)");
    let t;
    const apply = () => setCollapsed(mqRef.current.matches);
    const onChange = () => {
      clearTimeout(t);
      t = setTimeout(apply, 60);
    };
    apply();
    mqRef.current.addEventListener?.("change", onChange);
    return () => {
      clearTimeout(t);
      mqRef.current?.removeEventListener?.("change", onChange);
    };
  }, []);

  // ---- 3) CSS var lebar sidebar untuk layout utama ----
  useEffect(() => {
    const width = collapsed ? "72px" : "250px";
    document.documentElement.style.setProperty("--sidebar-w", width);
    return () => document.documentElement.style.removeProperty("--sidebar-w");
  }, [collapsed]);

  // ---- 4) Listener toggle eksternal ----
  useEffect(() => {
    const handler = () => setCollapsed((c) => !c);
    window.addEventListener("sidebar:toggle", handler);
    return () => window.removeEventListener("sidebar:toggle", handler);
  }, []);

  // ---- 5) Nama tampilan pengguna ----
  const displayName = role === "dosen"
    ? (user?.nama ?? user?.username ?? "—")
    : (user?.username ?? "—");

  const ENDPOINT_BY_ROLE = {
    super_admin: "/me/superadmin",
    admin: "/me/admin",
    dosen: "/me/dosen",
  };
  const endpointForRole = ENDPOINT_BY_ROLE[role];
  const accountClickable = Boolean(endpointForRole);

  const initials = useMemo(() => {
    if (!displayName || displayName === "—") return "U";
    const clean = String(displayName).replace(/[^a-zA-Z0-9]/g, " ").trim();
    const parts = clean.split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }, [displayName]);

  const mahasiswaActive =
    location.pathname.startsWith("/mahasiswa") ||
    location.pathname.startsWith("/mahasiswa/");

  const confirmLogout = async () => {
    try {
      await Promise.resolve(logout?.());
    } finally {
      setShowConfirm(false);
      navigate("/", { replace: true });
    }
  };

  const containerStyle = {
    width: collapsed ? "72px" : "250px",
    height: "max(100dvh, var(--vh, 100vh))",
    position: "fixed",
    left: 0, top: 0,
    background: "#4630c2",
    color: "#fff",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
    transition: "width .2s ease",
    zIndex: 1030,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    touchAction: "pan-y",
    overscrollBehavior: "contain",
    paddingTop: "max(env(safe-area-inset-top), 0px)",
    paddingBottom: "max(env(safe-area-inset-bottom), 0px)",
  };

  const scrollAreaStyle = {
    overflowY: "auto",
    WebkitOverflowScrolling: "touch",
  };

  return (
    <div className="d-flex flex-column text-white" style={containerStyle}>
      {/* Brand */}
      <div className="d-flex align-items-center gap-2 p-3" style={{ minHeight: 56 }}>
        <img src="/logo-unhas.png" alt="Logo UNHAS" width={36} height={36} style={{ objectFit: "contain" }} />
        {!collapsed && (
          <div className="min-w-0">
            <h5 className="fw-bold mb-0" style={{ lineHeight: 1.2 }}>UNHAS</h5>
            <span className="text-white-50 small">Sistem Informasi Mahasiswa</span>
          </div>
        )}
      </div>

      <hr className="border-light opacity-25 my-0" />

      {/* Nav */}
      <ul className="nav nav-pills flex-column mb-0 px-2 pt-2" style={scrollAreaStyle}>
        {role === "dosen" ? (
          <>
            <li className="nav-item">
              <NavLink
                to="/pa"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Mahasiswa Bimbingan PA"
              >
                <FaChalkboardTeacher className="me-2" />
                {!collapsed && "Bimbingan PA"}
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/ta"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Mahasiswa Bimbingan TA"
              >
                <FaUserGraduate className="me-2" />
                {!collapsed && "Bimbingan TA"}
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/pengujian"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Mahasiswa Diuji"
              >
                <FaClipboardCheck className="me-2" />
                {!collapsed && "Mahasiswa Diuji"}
              </NavLink>
            </li>
          </>
        ) : (
          <>
            <li className="nav-item">
              <NavLink
                to="/mahasiswa"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  ((isActive || mahasiswaActive)
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Mahasiswa"
              >
                <FaUserGraduate className="me-2" />
                {!collapsed && "Mahasiswa"}
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/dosen"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Dosen"
              >
                <FaChalkboardTeacher className="me-2" />
                {!collapsed && "Dosen"}
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/matakuliah"
                className={({ isActive }) =>
                  "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                  (isActive
                    ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                    : "text-white")
                }
                title="Matakuliah"
              >
                <FaBook className="me-2" />
                {!collapsed && "Matakuliah"}
              </NavLink>
            </li>

            {role === "super_admin" && (
              <li className="nav-item">
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    "nav-link d-flex align-items-center px-3 py-2 rounded mb-2 " +
                    (isActive
                      ? "bg-white bg-opacity-10 border-start border-4 border-white text-white fw-semibold shadow-sm"
                      : "text-white")
                  }
                  title="Admin"
                >
                  <FaUserShield className="me-2" />
                  {!collapsed && "Admin"}
                </NavLink>
              </li>
            )}
          </>
        )}
      </ul>

      {/* Footer akun (rapi + tidak overflow) */}
      <div className="mt-auto p-3" style={{ borderTop: "1px solid rgba(255,255,255,.12)" }}>
        <div
          className="d-flex align-items-center gap-3 bg-white bg-opacity-10 rounded p-3"
          style={{
            backdropFilter: "blur(2px)",
            cursor: accountClickable ? "pointer" : "default",
            minHeight: 56,
            lineHeight: 1.3,
          }}
          onClick={() => accountClickable && setShowEdit(true)}
          title={accountClickable ? "Klik untuk edit akun" : "Edit akun belum tersedia untuk role ini"}
        >
          <div
            className="d-flex align-items-center justify-content-center rounded-circle"
            style={{
              width: 40,
              height: 40,
              background: "rgba(255,255,255,.25)",
              fontWeight: 700,
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            {initials}
          </div>

          {!collapsed && (
            <div
              className="d-flex flex-column justify-content-center"
              style={{ minWidth: 0, flexGrow: 1 }}
            >
              <div
                className="fw-semibold text-truncate"
                title={displayName}
                style={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "100%",
                }}
              >
                {displayName}
              </div>
              <div className="mt-1">
                <span
                  className="badge text-uppercase"
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#4630c2",
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    padding: "0.3em 0.5em",
                    letterSpacing: "0.5px",
                  }}
                  title={`Role: ${role ?? "—"}`}
                >
                  {String(role || "—").toUpperCase()}
                </span>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowConfirm(true)}
          className="btn btn-sm w-100 mt-2 d-flex align-items-center justify-content-center fw-semibold shadow-sm"
          style={{
            background: "#dc3545",
            color: "#fff",
            border: "1px solid rgba(0,0,0,0.08)",
            minHeight: 44,
            transition: "transform .08s ease, filter .12s ease",
          }}
          onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.99)")}
          onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          title="Keluar"
        >
          <FaSignOutAlt className="me-2" aria-hidden="true" />
          {!collapsed && "Logout"}
        </button>
      </div>

      {showConfirm && (
        <>
          <div
            className="modal-backdrop fade show"
            style={{ backgroundColor: "rgba(0,0,0,.45)" }}
            onClick={() => setShowConfirm(false)}
          />
          <div className="modal fade show" role="dialog" aria-modal="true" style={{ display: "block" }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content shadow-lg">
                <div className="modal-header">
                  <h5 className="modal-title">Konfirmasi Logout</h5>
                  <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowConfirm(false)} />
                </div>
                <div className="modal-body">
                  <p className="mb-0">Anda yakin ingin keluar dari sesi ini?</p>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light" onClick={() => setShowConfirm(false)}>Batal</button>
                  <button type="button" className="btn" style={{ background: "#dc3545", color: "#fff" }} onClick={confirmLogout}>
                    Ya, Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {accountClickable && (
        <AccountEditModal show={showEdit} onHide={() => setShowEdit(false)} endpoint={endpointForRole} />
      )}
    </div>
  );
}
