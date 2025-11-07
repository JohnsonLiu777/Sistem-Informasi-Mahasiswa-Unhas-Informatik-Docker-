import { useEffect, useState } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import { FaUserEdit } from "react-icons/fa";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function DosenEditModal({ show, onHide, dosen, onSuccess }) {
  const { token } = useAuth();

  const [form, setForm] = useState({ nip: "", nama: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);

  // Prefill data lama saat modal dibuka / dosen berubah
  useEffect(() => {
    if (show && dosen) {
      setForm({ nip: dosen.nip ?? "", nama: dosen.nama ?? "" });
      setError("");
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
      // PUT /dosen/:id
      await api.put(`/dosen/${dosen.id}`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // update parent secara lokal biar UI langsung berubah
      onSuccess?.({ ...dosen, ...form });
      onHide?.();
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Terjadi kesalahan saat memperbarui dosen."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header
        closeButton
        className="text-white"
        style={{ backgroundColor: "#5f38d0" }}
      >
        <Modal.Title>
          <FaUserEdit className="me-2" /> Edit Biodata Dosen
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit} className="px-3 pt-3">
        {error && <Alert variant="danger">{error}</Alert>}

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
          <Form.Text className="text-muted">
            NIP harus unik..
          </Form.Text>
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
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
