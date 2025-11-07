// src/components/AccountEditModal.jsx
import { useEffect, useState, useMemo } from "react";
import { Modal, Button, Form, Alert, InputGroup } from "react-bootstrap";
import { FaUserCog, FaEye, FaEyeSlash } from "react-icons/fa";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function AccountEditModal({
  show,
  onHide,
  endpoint,  // optional override: "/me/superadmin" | "/me/admin" | "/me/dosen"
  title,
}) {
  const { token, user, login } = useAuth();

  const role = user?.akses ?? "-";
  const derivedEndpoint = useMemo(() => {
    if (endpoint) return endpoint;
    const map = {
      super_admin: "/me/superadmin",
      admin: "/me/admin",
      dosen: "/me/dosen",
    };
    return map[role];
  }, [endpoint, role]);

  const modalTitle = title || `Edit Akun ${String(role).replace("_", " ").toUpperCase()}`;

  const [form, setForm] = useState({ username: "", password: "" });
  const [currentPassword, setCurrentPassword] = useState(""); // verifikasi (tidak dikirim)
  const [error, setError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showCurr, setShowCurr] = useState(false);

  useEffect(() => {
    if (show && user) {
      setForm({ username: user.username ?? "", password: "" });
      setCurrentPassword("");
      setError("");
      setShowPass(false);
      setShowCurr(false);
    }
  }, [show, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const unchanged =
    (user?.username ?? "") === form.username.trim() && form.password.length === 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!derivedEndpoint) {
      setError("Endpoint tidak tersedia untuk role ini.");
      return;
    }
    setSubmitting(true);
    setError("");

    try {
      // Jika backend nanti mendukung verifikasi password saat ini:
      // const payload = { ...form, current_password: currentPassword };
      const payload = { ...form };

      await api.put(derivedEndpoint, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Perbarui context (jangan simpan password)
      login(token, { ...user, username: form.username });

      onHide?.();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Terjadi kesalahan saat memperbarui akun."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header className="text-white" style={{ backgroundColor: "#4630c2" }} closeButton>
        <Modal.Title>
          <FaUserCog className="me-2" />
          {modalTitle}
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit} className="px-3 pt-3">
        {error && <Alert variant="danger">{error}</Alert>}

        {/* Password saat ini (verifikasi lokal; tidak dikirim sesuai dokumen saat ini) */}
        <Form.Group className="mb-3">
          <Form.Label>Password Saat Ini</Form.Label>
          <InputGroup>
            <Form.Control
              type={showCurr ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan password saat ini (opsional)"
              autoComplete="current-password"
              disabled={isSubmitting}
            />
            <Button
              variant="outline-secondary"
              type="button"
              onClick={() => setShowCurr((s) => !s)}
              title={showCurr ? "Sembunyikan" : "Tampilkan"}
              style={{ transition: "transform .12s ease" }}
              onMouseDown={(e) => (e.currentTarget.style.transform = "scale(.98)")}
              onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
              disabled={isSubmitting}
            >
              {showCurr ? <FaEyeSlash /> : <FaEye />}
            </Button>
          </InputGroup>
          <Form.Text className="text-muted">
            Demi keamanan, password lama tidak pernah ditampilkan kembali.
          </Form.Text>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>
            Username <span className="text-danger">*</span>
          </Form.Label>
          <Form.Control
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Username baru"
            autoComplete="username"
            minLength={3}
            maxLength={50}
            required
            disabled={isSubmitting}
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Password Baru</Form.Label>
          <InputGroup>
            <Form.Control
              type={showPass ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimal 6 karakter (opsional)"
              autoComplete="new-password"
              minLength={form.password ? 6 : undefined}
              maxLength={100}
              disabled={isSubmitting}
            />
            <Button
              variant="outline-secondary"
              onClick={() => setShowPass((s) => !s)}
              type="button"
              title={showPass ? "Sembunyikan" : "Tampilkan"}
              style={{ transition: "transform .12s ease" }}
              onMouseDown={(e) => (e.currentTarget.style.transform = "scale(.98)")}
              onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
              disabled={isSubmitting}
            >
              {showPass ? <FaEyeSlash /> : <FaEye />}
            </Button>
          </InputGroup>
          <Form.Text className="text-muted">
            Masukkan password baru.
          </Form.Text>
        </Form.Group>

        <Modal.Footer style={{ gap: 8 }}>
          <Button
            variant="secondary"
            onClick={onHide}
            disabled={isSubmitting}
            style={{ transition: "transform .12s ease, box-shadow .12s ease" }}
            onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,.12)")}
            onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}
          >
            Batal
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={isSubmitting || unchanged || !derivedEndpoint}
            style={{ transition: "transform .12s ease, box-shadow .12s ease" }}
            onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 6px 14px rgba(70,48,194,.35)")}
            onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}
          >
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
