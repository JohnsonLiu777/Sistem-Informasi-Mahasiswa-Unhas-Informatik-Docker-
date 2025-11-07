import { useEffect, useState } from "react";
import { Modal, Button, Form, Alert, InputGroup } from "react-bootstrap";
import { FaUserCog, FaEye, FaEyeSlash } from "react-icons/fa";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function DosenAccountEditModal({ show, onHide, dosen, onSuccess }) {
  const { token } = useAuth();

  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Prefill username saat modal dibuka
  useEffect(() => {
    if (show && dosen) {
      setForm({ username: dosen.username ?? "", password: "" });
      setError("");
      setShowPass(false);
    }
  }, [show, dosen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await api.put(`/users/dosen/${dosen.id}`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // update parent (username-nya aja yang nampak)
      onSuccess?.({ username: form.username, password: form.password });
      onHide?.();
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Terjadi kesalahan saat memperbarui akun dosen."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton className="text-white" style={{ backgroundColor: "#5f38d0" }}>
        <Modal.Title>
          <FaUserCog className="me-2" /> Edit Akun Dosen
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
          />
          <Form.Text className="text-muted">
            Username harus unik. Jika duplikat, server akan menolak.
          </Form.Text>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>
            Password Baru <span className="text-danger">*</span>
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
          <Button variant="primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
