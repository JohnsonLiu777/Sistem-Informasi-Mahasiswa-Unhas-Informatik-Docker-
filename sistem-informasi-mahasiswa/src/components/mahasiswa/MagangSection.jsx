// src/components/mahasiswa/MagangSection.jsx
import { useEffect, useState, useCallback } from "react";
import { Button, Modal } from "react-bootstrap";
import { FaBriefcase, FaPlus, FaEdit, FaTrashAlt, FaCheckCircle } from "react-icons/fa";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { format, parseISO } from "date-fns";
import { id as localeID } from "date-fns/locale";
import MagangModal from "./MagangModal";

function fmt(d) {
  if (!d) return "-";
  try {
    const dt = typeof d === "string" ? parseISO(d) : new Date(d);
    return format(dt, "dd MMM yyyy", { locale: localeID });
  } catch {
    return "-";
  }
}

export default function MagangSection({ studentId }) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState("add"); // "add" | "edit"
  const [editing, setEditing] = useState(null);

  // prevent double submit
  const [saving, setSaving] = useState(false);

  // success notification modal
  const [success, setSuccess] = useState(null); // {title, message, magang}

  // === NEW: Konfirmasi hapus
  const [deleteTarget, setDeleteTarget] = useState(null); // item magang yang mau dihapus
  const [deleting, setDeleting] = useState(false);

  // fetch list magang (return array agar bisa dipakai setelah save)
  const fetchMagang = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/magang/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const arr = Array.isArray(res.data) ? res.data : [];
      setItems(arr);
      return arr;
    } catch (err) {
      const code = err?.response?.status;
      if (code === 404) {
        setItems([]);
        return [];
      } else {
        setError(err?.response?.data?.message || "Gagal memuat data magang.");
        return [];
      }
    } finally {
      setLoading(false);
    }
  }, [studentId, token]);

  useEffect(() => {
    fetchMagang();
  }, [fetchMagang]);

  const handleSave = async (payload) => {
    try {
      setSaving(true);
      let createdId = null;
      if (mode === "add") {
        const res = await api.post(`/magang/${studentId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        createdId = res?.data?.magang_id ?? null;
      } else if (mode === "edit" && editing) {
        await api.put(`/magang/${editing.magang_id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        createdId = editing.magang_id;
      }

      setShowModal(false);
      setEditing(null);

      // refresh & ambil detail magang yang baru disimpan untuk pop-up
      const fresh = await fetchMagang();
      const justSaved =
        createdId != null
          ? fresh.find((x) => Number(x.magang_id) === Number(createdId))
          : null;

      setSuccess({
        title: mode === "add" ? "Magang Ditambahkan" : "Magang Diperbarui",
        message:
          mode === "add"
            ? "Magang berhasil ditambahkan dan matakuliah dikonversi."
            : "Perubahan data magang berhasil disimpan.",
        magang: justSaved || null,
      });

      // refresh MK dilulusi (CoursesSection dengar event ini)
      window.dispatchEvent(
        new CustomEvent("mhs:mk:refresh", { detail: { id: studentId } })
      );
    } catch (err) {
      alert(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal menyimpan data magang."
      );
    } finally {
      setSaving(false);
    }
  };

  // === OLD: sebelumnya pakai window.confirm di onClick Hapus (kita ganti modal konfirmasi) :contentReference[oaicite:2]{index=2}
  const openDeleteConfirm = (it) => {
    setDeleteTarget(it);
  };
  const cancelDelete = () => {
    if (!deleting) setDeleteTarget(null);
  };
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/magang/${deleteTarget.magang_id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchMagang();
      window.dispatchEvent(
        new CustomEvent("mhs:mk:refresh", { detail: { id: studentId } })
      );
      setSuccess({
        title: "Magang Dihapus",
        message:
          "Detail magang berhasil dihapus dan pembatalan konversi (jika ada) telah dilakukan.",
        magang: null,
      });
    } catch (err) {
      alert(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal menghapus data magang."
      );
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold text-primary m-0 d-flex align-items-center gap-2">
          <FaBriefcase /> Magang
        </h4>
        <Button
          variant="primary"
          onClick={() => {
            setMode("add");
            setEditing(null);
            setShowModal(true);
          }}
        >
          <FaPlus className="me-1" /> Tambah Magang
        </Button>
      </div>

      {loading && <p className="text-muted">🔄 Memuat data magang…</p>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && items.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: "22%" }}>Tempat</th>
                <th style={{ width: 130 }}>Mulai</th>
                <th style={{ width: 130 }}>Selesai</th>
                <th style={{ width: 130 }}>Supervisor</th>
                <th style={{ width: "38%" }}>Mata Kuliah (konversi)</th>
                <th style={{ width: 180 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.magang_id}>
                  <td ><b>{it.tempat_magang || "-"}</b></td>
                  <td>{fmt(it.tgl_mulai)}</td>
                  <td>{fmt(it.tgl_selesai)}</td>
                  <td>{it.nama_supervisor || "-"}</td>
                  <td>
                    {Array.isArray(it.matakuliah) && it.matakuliah.length > 0 ? (
                      <ul className="mb-0 ps-3">
                        {it.matakuliah.map((m) => (
                          <li key={m.matakuliah_id} className="mb-1">
                            <span className="fw-semibold">{m.nama_mk}</span>{" "}
                            {m.kode_mk && (
                              <span className="badge bg-dark bg-opacity-75 me-1">
                                {m.kode_mk}
                              </span>
                            )}
                            {m.sks && (
                              <span className="badge bg-primary bg-opacity-75 me-1">
                                {m.sks} SKS
                              </span>
                            )}
                            {m.kurikulum && (
                              <span className="badge bg-success bg-opacity-75">
                                Kurikulum {m.kurikulum}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => {
                          setMode("edit");
                          setEditing(it);
                          setShowModal(true);
                        }}
                      >
                        <FaEdit className="me-1" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => openDeleteConfirm(it)}
                      >
                        <FaTrashAlt className="me-1" /> Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="text-muted">Belum ada data magang.</div>
      )}

      {showModal && (
        <MagangModal
          show={showModal}
          onHide={() => setShowModal(false)}
          mode={mode}
          studentId={studentId}
          saving={saving}
          initial={
            editing
              ? {
                  tempat_magang: editing.tempat_magang,
                  tgl_mulai: (editing.tgl_mulai || "").substring(0, 10),
                  tgl_selesai: (editing.tgl_selesai || "").substring(0, 10),
                  nama_supervisor: editing.nama_supervisor || "",
                  matakuliah_ids: Array.isArray(editing.matakuliah)
                    ? editing.matakuliah.map((m) => m.matakuliah_id)
                    : [],
                  // penting: kirim detail MK terpilih agar bisa ditampilkan meski disembunyikan dari list
                  selected_courses: Array.isArray(editing.matakuliah)
                    ? editing.matakuliah.map((m) => ({
                        id: m.matakuliah_id ?? m.id,
                        kode_mk: m.kode_mk,
                        nama_mk: m.nama_mk,
                        sks: m.sks,
                        kategori: m.kategori || m.nama_kategori,
                        nama_kategori: m.nama_kategori || m.kategori,
                        kurikulum: m.kurikulum,
                        kategori_id: m.kategori_id,
                      }))
                    : [],
                }
              : null
          }
          onSubmit={handleSave}
        />
      )}

      {/* === Modal Konfirmasi Hapus === */}
      {deleteTarget && (
        <Modal show onHide={cancelDelete} centered>
          <Modal.Header closeButton>
            <Modal.Title>Hapus Data Magang</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Yakin ingin menghapus data magang
            {deleteTarget?.tempat_magang ? (
              <> di <strong>{deleteTarget.tempat_magang}</strong></>
            ) : null}
            ?
            <br />
            <small className="text-muted">
              Tindakan ini juga akan membatalkan konversi mata kuliah terkait (jika ada).
            </small>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={cancelDelete} disabled={deleting}>
              Batal
            </Button>
            <Button variant="danger" onClick={confirmDelete} disabled={deleting}>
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
              <FaCheckCircle className="text-success" />
              {success.title}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">{success.message}</div>

            {success.magang && (
              <>
                <div className="small text-muted mb-2">
                  {success.magang.tempat_magang ? (
                    <>
                      Tempat: <strong>{success.magang.tempat_magang}</strong>
                    </>
                  ) : null}
                  {success.magang.tgl_mulai || success.magang.tgl_selesai ? (
                    <>
                      {" "}
                      | Periode: <strong>{fmt(success.magang.tgl_mulai)}</strong> –{" "}
                      <strong>{fmt(success.magang.tgl_selesai)}</strong>
                    </>
                  ) : null}
                </div>

                <div className="fw-semibold mb-1">Mata Kuliah (konversi):</div>
                {Array.isArray(success.magang.matakuliah) &&
                success.magang.matakuliah.length > 0 ? (
                  <ul className="mb-0">
                    {success.magang.matakuliah.map((m) => (
                      <li key={m.matakuliah_id} className="mb-1">
                        <span className="fw-semibold">{m.nama_mk}</span>{" "}
                        {m.kode_mk && (
                          <span className="badge bg-dark bg-opacity-75 me-1">
                            {m.kode_mk}
                          </span>
                        )}
                        {m.sks && (
                          <span className="badge bg-primary bg-opacity-75 me-1">
                            {m.sks} SKS
                          </span>
                        )}
                        {m.kurikulum && (
                          <span className="badge bg-success bg-opacity-75">
                            Kurikulum {m.kurikulum}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-muted">—</div>
                )}
              </>
            )}
          </Modal.Body>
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
