import { useState, useEffect } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import { FaUserPlus } from "react-icons/fa";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function DosenFormModal({ show, onHide, onSuccess }) {
  const { token } = useAuth();
  const [form, setForm] = useState({ nip: "", nama: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await api.post("/dosen", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccessMsg(res.data?.message || "Berhasil.");
      onSuccess?.(res.data?.data); // ⬅️ dikirim ke Dosen.jsx
      setForm({ nip: "", nama: "" });
      onHide();
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Terjadi kesalahan saat menambahkan dosen."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ Reset state setiap kali modal dibuka
  useEffect(() => {
    if (show) {
      setError("");
      setSuccessMsg("");
      setForm({ nip: "", nama: "" });
    }
  }, [show]);

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header style={{ backgroundColor: "#5f38d0" }} className="text-white" closeButton>
        <Modal.Title>
          <FaUserPlus className="me-2" /> Tambah Dosen
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit} className="px-3 pt-3">
        {error && <Alert variant="danger">{error}</Alert>}
        {successMsg && <Alert variant="success">{successMsg}</Alert>}

        <Form.Group className="mb-3">
          <Form.Label>
            NIP <span className="text-danger">*</span>
          </Form.Label>
          <Form.Control
            type="text"
            name="nip"
            value={form.nip}
            onChange={handleChange}
            required
            placeholder="Contoh: 198012345"
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>
            Nama Lengkap <span className="text-danger">*</span>
          </Form.Label>
          <Form.Control
            type="text"
            name="nama"
            value={form.nama}
            onChange={handleChange}
            required
            placeholder="Contoh: Dr. John Doe"
          />
        </Form.Group>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={isSubmitting}>
            Batal
          </Button>
          <Button variant="primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
