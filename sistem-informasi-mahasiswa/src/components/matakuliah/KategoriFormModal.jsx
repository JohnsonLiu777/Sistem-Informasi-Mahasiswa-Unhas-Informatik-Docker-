import { useEffect, useState } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function KategoriFormModal({ show, onHide, initial, onSuccess }) {
  const { token } = useAuth();
  const isEdit = Boolean(initial?.id);
  const [form, setForm] = useState({ nama_kategori: "", detail: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (show) {
      setForm({
        nama_kategori: initial?.nama_kategori ?? "",
        detail: initial?.detail ?? "",
      });
      setError("");
    }
  }, [show, initial]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      if (!form.nama_kategori || !form.detail) {
        throw new Error("Nama dan detail Kategori harus diisi");
      }
      if (isEdit) {
        await api.put(`/kategori-matakuliah/${initial.id}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        onSuccess?.({ id: initial.id, ...form }, "edit");
      } else {
        const r = await api.post(`/kategori-matakuliah`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const saved = r?.data?.data ?? form;
        onSuccess?.(saved, "add");
      }
      onHide?.();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Terjadi kesalahan saat menyimpan kategori.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton className="text-white" style={{ backgroundColor: "#5f38d0" }}>
        <Modal.Title>{isEdit ? "Edit Kategori" : "Tambah Kategori"}</Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit} className="px-3 pt-3">
        {error && <Alert variant="danger">{error}</Alert>}

        <Form.Group className="mb-3">
          <Form.Label>Nama Kategori <span className="text-danger">*</span></Form.Label>
          <Form.Control
            type="text"
            name="nama_kategori"
            value={form.nama_kategori}
            onChange={handleChange}
            placeholder="Contoh: Matakuliah Wajib"
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Detail <span className="text-danger">*</span></Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            name="detail"
            value={form.detail}
            onChange={handleChange}
            placeholder="Deskripsi kategori"
            required
          />
        </Form.Group>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={submitting}>Batal</Button>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}