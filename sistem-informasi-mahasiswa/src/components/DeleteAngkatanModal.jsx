// src/components/DeleteAngkatanModal.jsx
import { useEffect, useMemo, useState } from "react";
import { Modal, Button, Form, Alert, Spinner } from "react-bootstrap";
import { FaTrashAlt } from "react-icons/fa";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function DeleteAngkatanModal({
  show,
  onHide,
  onDeleted,
  mahasiswa = [],
}) {
  const { token } = useAuth();

  const [angkatan, setAngkatan] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [ack, setAck] = useState(false); // checkbox konfirmasi
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Reset state tiap kali modal dibuka
  useEffect(() => {
    if (show) {
      setAngkatan("");
      setConfirmText("");
      setAck(false);
      setLoading(false);
      setError("");
      setMessage("");
    }
  }, [show]);

  // daftar angkatan dari data yang sudah ada
  const options = useMemo(() => {
    const set = new Set(mahasiswa.map((m) => m.angkatan).filter(Boolean));
    return Array.from(set).sort((a, b) => b - a);
  }, [mahasiswa]);

  // estimasi jumlah data yang akan dihapus (client-side)
  const toDeleteCount = useMemo(
    () =>
      angkatan
        ? mahasiswa.filter((m) => String(m.angkatan) === String(angkatan))
            .length
        : 0,
    [mahasiswa, angkatan]
  );

  const canDelete =
    Boolean(angkatan) &&
    confirmText === String(angkatan) &&
    ack &&
    !isLoading;

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!canDelete) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await api.delete(`/mahasiswa/angkatan/${angkatan}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const msg =
        res?.data?.message ||
        `Mahasiswa angkatan ${angkatan} berhasil dihapus beserta relasinya.`;
      setMessage(msg);

      // beri waktu sejenak untuk user membaca pesan, lalu tutup & refresh
      setTimeout(() => {
        onHide?.();
        onDeleted?.(angkatan);
      }, 700);
    } catch (err) {
      const status = err?.response?.status;
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (status === 401
          ? "Token tidak ditemukan"
          : status === 403
          ? "Akses ditolak / Token tidak sah"
          : status === 404
          ? "Tidak ada mahasiswa ditemukan"
          : "Gagal menghapus data.");
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      {/* Header ungu agar konsisten dengan modal lain */}
      <Modal.Header
        style={{ backgroundColor: "#5f38d0" }}
        className="text-white"
        closeButton
      >
        <Modal.Title className="d-flex align-items-center gap-2">
          <FaTrashAlt />
          Hapus Massal Mahasiswa 
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleDelete}>
        <Modal.Body>
          {error && (
            <Alert
              variant="danger"
              className="mb-3"
              dismissible
              onClose={() => setError("")}
            >
              {error}
            </Alert>
          )}
          {message && <Alert variant="success">{message}</Alert>}

          <Alert variant="warning">
            <strong>Perhatian:</strong> Aksi ini akan menghapus
            <u> seluruh mahasiswa</u> pada angkatan tersebut beserta
            <u> semua relasinya</u>. Tindakan ini <strong>tidak bisa
            dibatalkan</strong>.
          </Alert>

          <Form.Group className="mb-3">
            <Form.Label><b>Angkatan yang akan dihapus</b></Form.Label>
            <div className="d-flex flex-wrap gap-2">
              <Form.Select
                value={angkatan}
                onChange={(e) => {
                  setAngkatan(e.target.value);
                  setConfirmText("");
                  setAck(false);
                  setError("");
                  setMessage("");
                }}
                style={{ maxWidth: 220 }}
              >
                <option value="">(pilih dari data)</option>
                {options.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </Form.Select>

           
            </div>

          
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Label>
              Ketik ulang <strong>{angkatan || "tahun angkatan"}</strong> untuk
              konfirmasi
            </Form.Label>
            <Form.Control
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={
                angkatan ? `ketik: ${angkatan}` : "contoh: 2024 (setelah memilih)"
              }
            />
          </Form.Group>

          <Form.Check
            className="mt-2"
            type="checkbox"
            id="ack-delete"
            label="Saya paham dan setuju menghapus data beserta seluruh relasinya."
            checked={ack}
            onChange={(e) => setAck(e.target.checked)}
          />
        </Modal.Body>

        <Modal.Footer className="d-flex justify-content-between">
          <div className="text-muted small">
            Tindakan sensitif: hanya Admin/Super Admin yang diizinkan.
          </div>
          <div>
            <Button variant="secondary" onClick={onHide} disabled={isLoading}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="danger"
              className="ms-2"
              disabled={!canDelete}
            >
              {isLoading ? (
                <>
                  <Spinner size="sm" className="me-2" /> Menghapus…
                </>
              ) : (
                "Hapus Angkatan"
              )}
            </Button>
          </div>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
