import { useMemo, useState } from "react";
import { Modal, Button, Form, Alert, Spinner } from "react-bootstrap";
import { FaDownload } from "react-icons/fa";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function ExportAngkatanModal({ show, onHide, mahasiswa = [] }) {
  const { token } = useAuth();
  const [angkatan, setAngkatan] = useState("");
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // daftar angkatan dari data yang sudah ada (opsional)
  const options = useMemo(() => {
    const set = new Set(mahasiswa.map((m) => m.angkatan).filter(Boolean));
    return Array.from(set).sort((a, b) => b - a);
  }, [mahasiswa]);

  const handleDownload = async (e) => {
    e.preventDefault();
    if (!angkatan) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/mahasiswa/export/csv`, {
        params: { angkatan },
        responseType: "blob",
        headers: { Authorization: `Bearer ${token}` },
      });

      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const ts = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      a.download = `backup-mahasiswa-angkatan-${angkatan}-${ts}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      onHide();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Gagal mengekspor data.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      {/* HEADER UNGU ala Import Excel */}
      <Modal.Header
        style={{ backgroundColor: "#5f38d0" }}
        className="text-white"
        closeButton
      >
        <Modal.Title className="d-flex align-items-center gap-2">
          <FaDownload />
          Backup Data Mahasiswa 
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleDownload}>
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

          <Form.Group className="mb-1 ">
            <Form.Label><b>Pilih Angkatan</b></Form.Label>
            <div className="d-flex flex-wrap gap-2">
              <Form.Select
                value={angkatan}
                onChange={(e) => setAngkatan(e.target.value)}
                style={{ maxWidth: 320 }}
              >
                <option value="">(Tahun Angkatan )</option>
                {options.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </Form.Select>
          
            </div>
         
          </Form.Group>
        </Modal.Body>

        <Modal.Footer className="d-flex justify-content-between">
          <div className="text-muted small">
            File akan berformat:{" "}
            <code>backup-mahasiswa-angkatan-TAHUN-YYYY-MM-DD-hh-mm-ss.csv</code>
          </div>
          <div>
            <Button variant="secondary" onClick={onHide} disabled={isLoading}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="success"
              disabled={!angkatan || isLoading}
              className="ms-2"
            >
              {isLoading ? (
                <>
                  <Spinner size="sm" className="me-2" /> Menyiapkan…
                </>
              ) : (
                "Download CSV"
              )}
            </Button>
          </div>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
