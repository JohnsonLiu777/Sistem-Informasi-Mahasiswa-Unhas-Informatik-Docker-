// src/components/mahasiswa/KPSection.jsx
import { useEffect, useMemo, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import {
  FaTools,
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaExclamationTriangle,
  FaCheckCircle,
} from "react-icons/fa";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import KPModal from "./KPModal";
import { format } from "date-fns";

function fmt(d) {
  if (!d) return "-";
  try {
    return format(new Date(d), "dd MMM yyyy");
  } catch {
    return "-";
  }
}

export default function KPSection({ studentId }) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(null);
  const [warning, setWarning] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState("add");

  const [success, setSuccess] = useState(null); // {title, message}

  // === Tambahan: modal konfirmasi hapus KP ===
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  const fetchKP = async () => {
    setLoading(true);
    setError("");
    setWarning(null);
    try {
      const res = await api.get(`/kp/${studentId}`, { headers });
      if (res.data?.kp_id) setDetail(res.data);
      else setDetail(null);
      if (res.data?.peringatan) setWarning(res.data.peringatan);
    } catch (err) {
      const code = err?.response?.status;
      if (code === 404) {
        setDetail(null);
        setWarning(null);
      } else setError(err?.response?.data?.message || "Gagal memuat data KP.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKP();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, token]);

  // === NEW: dengarkan event global agar refresh tanpa reload halaman ===
  useEffect(() => {
    const handler = (e) => {
      if (String(e?.detail?.id) === String(studentId)) {
        fetchKP();
      }
    };
    window.addEventListener("mhs:mk:refresh", handler);
    return () => window.removeEventListener("mhs:mk:refresh", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, token]);

  const hasDetail = useMemo(() => !!detail?.kp_id, [detail]);

  const handleSave = async (payload) => {
    try {
      if (mode === "add") {
        await api.post(`/kp/${studentId}`, payload, { headers });
      } else {
        await api.put(`/kp/${studentId}`, payload, { headers });
      }
      setShowModal(false);
      await fetchKP();
      window.dispatchEvent(
        new CustomEvent("mhs:mk:refresh", { detail: { id: studentId } })
      );
      setSuccess({
        title: mode === "add" ? "Data KP Ditambahkan" : "Data KP Diperbarui",
        message:
          mode === "add"
            ? "Kerja Praktek berhasil ditambahkan."
            : "Perubahan Kerja Praktek berhasil disimpan.",
      });
    } catch (err) {
      alert(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal menyimpan data KP."
      );
    }
  };

  // === Ubah: tombol Hapus kini membuka modal konfirmasi ===
  const handleDelete = () => {
    setShowConfirmDelete(true);
  };

  // === Aksi hapus saat konfirmasi ditekan ===
  const doConfirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/kp/${studentId}`, { headers });
      await fetchKP();
      window.dispatchEvent(
        new CustomEvent("mhs:mk:refresh", { detail: { id: studentId } })
      );
      setSuccess({
        title: "Data KP Dihapus",
        message: "Kerja Praktek berhasil dihapus.",
      });
    } catch (err) {
      alert(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal menghapus KP."
      );
    } finally {
      setDeleting(false);
      setShowConfirmDelete(false);
    }
  };

  // === Render ===================================================================================
  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold text-primary m-0 d-flex align-items-center gap-2">
          <FaTools /> Kerja Praktek (KP)
        </h4>
        <div className="d-flex gap-2">
          {!hasDetail && (
            <Button
              variant="primary"
              onClick={() => {
                setMode("add");
                setShowModal(true);
              }}
            >
              <FaPlus className="me-1" /> Tambah KP
            </Button>
          )}
          {hasDetail && (
            <>
              <Button
                variant="outline-primary"
                onClick={() => {
                  setMode("edit");
                  setShowModal(true);
                }}
              >
                <FaEdit className="me-1" /> Edit
              </Button>
              <Button variant="outline-danger" onClick={handleDelete}>
                <FaTrashAlt className="me-1" /> Hapus
              </Button>
            </>
          )}
        </div>
      </div>

      {loading && <p className="text-muted">🔄 Memuat data KP…</p>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && warning?.pesan && (
        <div className="alert alert-warning d-flex align-items-start gap-2">
          <FaExclamationTriangle className="mt-1" />
          <div>
            <div className="fw-semibold">{warning.pesan}</div>
            {Array.isArray(warning.matakuliah) && warning.matakuliah.length > 0 && (
              <ul className="mb-0 mt-2">
                {warning.matakuliah.map((m) => (
                  <li key={m.id}>
                    {m.nama_mk} ({m.sks} SKS, kurikulum {m.kurikulum})
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {!loading && !error && hasDetail && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Tempat KP</th>
                <th>Mulai</th>
                <th>Selesai</th>
                <th>Supervisor</th>
                <th>Dosen Pembimbing KP</th>
                {/* Kolom gabungan */}
                <th style={{ minWidth: 320 }}>Matakuliah (KP)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <b>{detail.tempat_kp || "-"}</b>
                </td>
                <td>{fmt(detail.tgl_mulai)}</td>
                <td>{fmt(detail.tgl_selesai)}</td>
                <td>{detail.nama_supervisor || "-"}</td>
                <td>{detail.nama_dosen_pembimbing_kp || "-"}</td>

                {/* === Cell gabungan MK + SKS + Kurikulum === */}
                <td>
                  {detail.matakuliah ? (
                    <div className="d-flex flex-column">
                      <div className="d-flex align-items-center flex-wrap gap-2">
                        {/* Kode MK (badge gelap kecil) */}
                        {detail.matakuliah.kode_mk ? (
                          <span className="badge bg-dark bg-opacity-75">
                            {detail.matakuliah.kode_mk}
                          </span>
                        ) : null}
                        {/* Nama MK */}
                        <span className="fw-semibold">
                          {detail.matakuliah.nama_mk || "-"}
                        </span>
                      </div>
                      <div className="d-flex flex-wrap gap-2 mt-1">
                        {/* SKS */}
                        {detail.matakuliah.sks != null && (
                          <span className="badge rounded-pill text-bg-primary">
                            {detail.matakuliah.sks} SKS
                          </span>
                        )}
                        {/* Kurikulum */}
                        {detail.matakuliah.kurikulum != null && (
                          <span className="badge rounded-pill text-bg-success">
                            Kurikulum {detail.matakuliah.kurikulum}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <span className="text-muted">-</span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && !hasDetail && !warning?.pesan && (
        <div className="text-muted">Belum ada data KP.</div>
      )}

      {showModal && (
        <KPModal
          show={showModal}
          onHide={() => setShowModal(false)}
          mode={mode}
          studentId={studentId}
          initial={
            hasDetail
              ? {
                  tempat_kp: detail.tempat_kp,
                  tgl_mulai: (detail.tgl_mulai || "").substring(0, 10),
                  tgl_selesai: (detail.tgl_selesai || "").substring(0, 10),
                  nama_supervisor: detail.nama_supervisor || "",
                  dosen_pembimbing_kp_id:
                    detail.dosen_pembimbing_kp?.id ??
                    detail.dosen_pembimbing_kp_id ??
                    "",
                  dosen_pembimbing_kp_nama:
                    detail.nama_dosen_pembimbing_kp || "",
                  matakuliah_id: detail.matakuliah?.id ?? "",
                }
              : null
          }
          onSubmit={handleSave}
        />
      )}

      {/* === Modal Konfirmasi Hapus KP === */}
      {showConfirmDelete && (
        <Modal
          show
          onHide={() => (!deleting ? setShowConfirmDelete(false) : null)}
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Hapus Kerja Praktek</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Yakin ingin menghapus data <strong>Kerja Praktek</strong> ini?
            <br />
            <small className="text-muted">
              Tindakan ini akan menghapus data KP beserta keterkaitannya.
            </small>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowConfirmDelete(false)}
              disabled={deleting}
            >
              Batal
            </Button>
            <Button variant="danger" onClick={doConfirmDelete} disabled={deleting}>
              {deleting ? "Menghapus..." : "Hapus"}
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Success Notification Modal */}
      {success && (
        <Modal show onHide={() => setSuccess(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" /> {success.title}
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
    </div>
  );
}
