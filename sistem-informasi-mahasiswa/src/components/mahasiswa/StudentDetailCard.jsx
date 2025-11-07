import { useEffect, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { FaUserGraduate, FaIdCard, FaCalendarAlt, FaUserShield, FaPhoneAlt, FaHome, FaCheckCircle } from "react-icons/fa";
import { formatDate } from "../../utils/formatdate";

export default function StudentDetailCard({ student }) {
  // === Tambahan: state untuk modal notifikasi sukses edit ===
  const [success, setSuccess] = useState(null); // { title, message }

  // Dengarkan event global ketika edit mahasiswa berhasil
  useEffect(() => {
    const handler = (e) => {
      const title = e?.detail?.title || "Mahasiswa Diperbarui";
      const message = e?.detail?.message || "Data mahasiswa berhasil disimpan.";
      setSuccess({ title, message });
    };
    window.addEventListener("mhs:student:edited", handler);
    return () => window.removeEventListener("mhs:student:edited", handler);
  }, []);

  const status = student.status || "-";
  const badge = status === "Lulus" ? "success" : status === "Drop Off" ? "danger" : "secondary";

  return (
    <>
      <div className="bg-white rounded shadow p-4">
        {/* Nama + ikon (ganti avatar bulat) */}
        <div className="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <FaUserGraduate size={22} className="text-primary" />
            <h3 className="mb-0">{student.nama || "-"}</h3>
          </div>
          <span className={`badge bg-${badge}`}>Status: {status}</span>
        </div>

        {/* Meta chips */}
        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <div className="p-3 rounded border bg-light">
              <div className="text-muted small">NIM</div>
              <div className="d-flex align-items-center gap-2 mt-1">
                <FaIdCard className="text-primary" />
                <strong>{student.nim || "-"}</strong>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-3 rounded border bg-light">
              <div className="text-muted small">Angkatan</div>
              <div className="d-flex align-items-center gap-2 mt-1">
                <FaCalendarAlt className="text-primary" />
                <strong>{student.angkatan || "-"}</strong>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="p-3 rounded border bg-light">
              <div className="text-muted small">Dosen PA</div>
              <div className="d-flex align-items-center gap-2 mt-1">
                <FaUserShield className="text-primary" />
                <strong>{student.nama_dosen_pa || "-"}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Detail grid */}
        <div className="row">
          <div className="col-md-6">
            <div className="mb-3 pb-3 border-bottom">
              <label className="form-label fw-bold text-primary">Tanggal Lahir</label>
              <div>{formatDate(student.tanggal_lahir) || "-"}</div>
            </div>
            <div className="mb-3 pb-3 border-bottom">
              <label className="form-label fw-bold text-primary">Nomor Telepon</label>
              <div className="d-flex align-items-center gap-2">
                <FaPhoneAlt className="text-muted" />
                <span>{student.no_telp || "-"}</span>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="mb-3 pb-3 border-bottom">
              <label className="form-label fw-bold text-primary">Alamat</label>
              <div className="d-flex align-items-start gap-2">
                <FaHome className="text-muted mt-1" />
                <span>{student.alamat || "-"}</span>
              </div>
            </div>
            <div className="mb-3 pb-3 border-bottom">
              <label className="form-label fw-bold text-primary">Nomor Orangtua/Wali</label>
              <div className="d-flex align-items-center gap-2">
                <FaPhoneAlt className="text-muted" />
                <span>{student.no_telp_ortu || "-"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* === Modal Notifikasi Sukses Edit (Tambahan) === */}
      {success && (
        <Modal show onHide={() => setSuccess(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" />
              {success.title}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>{success.message}</Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="primary" onClick={() => setSuccess(null)}>
              Tutup
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </>
  );
}
