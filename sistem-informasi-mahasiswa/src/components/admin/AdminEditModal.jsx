// src/components/admin/AdminEditModal.jsx
import { useEffect, useState } from "react";
import { Modal, Button, Form, Alert, InputGroup } from "react-bootstrap";
import { FaUserCog, FaEye, FaEyeSlash } from "react-icons/fa";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function AdminEditModal({ show, onHide, admin, onSuccess }) {
  const { token } = useAuth();

  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (show && admin) {
      setForm({ username: admin.username ?? "", password: "" });
      setError("");
      setShowPass(false);
    }
  }, [show, admin]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (admin?.role === "super_admin") return; // safeguard
    setSubmitting(true);
    setError("");

    const payload = {
      username: form.username.trim(),
      password: form.password, // opsional, jangan trim
    };
    if (!payload.username) {
      setError("Username wajib diisi.");
      setSubmitting(false);
      return;
    }

    try {
      // PUT /admin/{id_admin}
      await api.put(`/admin/${admin.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Demi keamanan, JANGAN kirim password ke parent
      onSuccess?.({ username: payload.username,  ...(payload.password ? { password: payload.password } : {})});
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Terjadi kesalahan saat memperbarui admin.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const unchanged =
    (admin?.username ?? "") === form.username.trim() && form.password.length === 0;

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton className="text-white" style={{ backgroundColor: "#5f38d0" }}>
        <Modal.Title>
          <FaUserCog className="me-2" /> Edit Akun Admin
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit} className="px-3 pt-3">
        {error && <Alert variant="danger">{error}</Alert>}

        <Form.Group className="mb-3">
          <Form.Label>
            Username <span className="text-danger">*</span>
          </Form.Label>
          <Form.Control
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
            placeholder="Username baru"
            autoComplete="username"
            minLength={3}
            maxLength={50}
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
            />
            <Button
              variant="outline-secondary"
              onClick={() => setShowPass((s) => !s)}
              type="button"
              title={showPass ? "Sembunyikan" : "Tampilkan"}
            >
              {showPass ? <FaEyeSlash /> : <FaEye />}
            </Button>
          </InputGroup>
      
        </Form.Group>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={isSubmitting}>
            Batal
          </Button>
          <Button variant="primary" type="submit" disabled={isSubmitting || unchanged || admin?.role === "super_admin"}>
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
