// src/components/admin/AdminFormModal.jsx
import { useEffect, useState } from "react";
import { Modal, Button, Form, Alert, InputGroup } from "react-bootstrap";
import { FaUserShield, FaEye, FaEyeSlash } from "react-icons/fa";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function AdminFormModal({ show, onHide, onSuccess }) {
  const { token } = useAuth();

  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (show) {
      setForm({ username: "", password: "" });
      setError("");
      setShowPass(false);
    }
  }, [show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const payload = {
      username: form.username.trim(),
      password: form.password, // jangan trim password
    };
    if (!payload.username || !payload.password) {
      setError("Username dan password wajib diisi.");
      setSubmitting(false);
      return;
    }

    try {
      // POST /admin
      const res = await api.post(
        "/admin",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const id = Number(res?.data?.adminId);
      const newAdmin = {
        id: Number.isFinite(id) ? id : Date.now(),
        username: payload.username,
        role: "admin", // default role
        password : payload.password,
      };

      onSuccess?.(newAdmin);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Gagal menambahkan admin.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const unchanged = !form.username.trim() || !form.password;

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton className="text-white" style={{ backgroundColor: "#5f38d0" }}>
        <Modal.Title>
          <FaUserShield className="me-2" /> Tambah Admin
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
            placeholder="Username unik"
            autoComplete="username"
            minLength={3}
            maxLength={50}
          />
          <Form.Text className="text-muted">
            Username harus unik.
          </Form.Text>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>
            Password <span className="text-danger">*</span>
          </Form.Label>
          <InputGroup>
            <Form.Control
              type={showPass ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="Minimal 6 karakter"
              autoComplete="new-password"
              minLength={6}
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
          <Button variant="primary" type="submit" disabled={isSubmitting || unchanged}>
            {isSubmitting ? "Menyimpan..." : "Tambah Admin"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
