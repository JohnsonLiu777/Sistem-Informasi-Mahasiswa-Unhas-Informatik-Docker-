// src/pages/Mahasiswa.jsx
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import MahasiswaTable from "../../components/MahasiswaTable";
import Sidebar from "../../components/Sidebar";
import MahasiswaFormModal from "../../components/MahasiswaFormModal";
import ImportMatakuliahExcelModal from "../../components/ImportMatakuliahExcelModal";
import ExportAngkatanModal from "../../components/ExportAngkatanModal";
import DeleteAngkatanModal from "../../components/DeleteAngkatanModal";

import { Modal, Button } from "react-bootstrap";
import { FaCheckCircle } from "react-icons/fa";

export default function AdminDashboard() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [mahasiswa, setMahasiswa] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showImportMK, setShowImportMK] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [successAdd, setSuccessAdd] = useState(null);

  // ✅ state untuk delete per mahasiswa (inline modal)
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, nama, nim }
  const [deleting, setDeleting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(""); // notifikasi sukses umum

  const headers = { Authorization: `Bearer ${token}` };

  const fetchMahasiswa = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/mahasiswa/detail/filter", { headers });
      const arr = Array.isArray(res.data) ? res.data : [];
      arr.sort((a, b) => Number(b.id) - Number(a.id));
      setMahasiswa(arr);
    } catch (err) {
      setError(err?.response?.data?.message || "Gagal memuat data mahasiswa.");
    } finally {
      setLoading(false);
    }
  }, [token]); // headers berubah hanya jika token berubah

  useEffect(() => {
    if (token) fetchMahasiswa();
  }, [token, fetchMahasiswa]);

  const handleAddMahasiswaSuccess = (created) => {
    setShowModal(false);
    fetchMahasiswa();
    setSuccessAdd({
      message: "Mahasiswa berhasil ditambahkan.",
      data: created || {},
    });
  };

  const handleLogout = async () => {
    try {
      if (typeof logout === "function") await logout();
      else {
        localStorage.removeItem("token");
        window.location.href = "/";
      }
    } catch {
      window.location.href = "/";
    }
  };

  const openSidebar = () => {
    window.dispatchEvent(new CustomEvent("sidebar:toggle"));
  };

  // ========= Delete per-mahasiswa =========
  const askDelete = (mhs) => {
    if (!mhs) return;
    setDeleteTarget({ id: mhs.id, nama: mhs.nama, nim: mhs.nim });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    // Optimistic UI: simpan snapshot untuk rollback
    const prev = mahasiswa;
    setMahasiswa((list) => list.filter((x) => x.id !== deleteTarget.id));

    try {
      // Endpoint dari spesifikasi:
      // DELETE http://localhost:3000/api/mahasiswa/{id_mahasiswa}
      await api.delete(`/mahasiswa/${deleteTarget.id}`, { headers });

      setSuccessMsg("Mahasiswa berhasil dihapus.");
      setTimeout(() => setSuccessMsg(""), 2500);
      setDeleteTarget(null);
    } catch (err) {
      // rollback
      setMahasiswa(prev);

      const status = err?.response?.status;
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Gagal menghapus mahasiswa.";
      if (status === 401) setError("Token tidak ditemukan");
      else if (status === 403) setError("Token tidak sah / akses ditolak");
      else if (status === 404) setError("Mahasiswa tidak ditemukan");
      else setError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    if (!deleting) setDeleteTarget(null);
  };

  return (
    <div className="d-flex">
      <Sidebar />

      {/* Konten mengikuti kelas with-sidebar (diatur via CSS) */}
      <main className="flex-grow-1 with-sidebar">
        <div className="container py-4">
          {/* Header */}
          <div
            className="bg-white rounded shadow d-flex justify-content-between align-items-center px-3 px-sm-4 py-3 mb-4"
            style={{ borderLeft: "5px solid #5f38d0" }}
          >
            <div className="d-flex align-items-center">
              {/* Hamburger: tampil hanya di mobile */}
              <button
                className="btn btn-link btn-icon d-lg-none me-2"
                onClick={openSidebar}
                aria-label="Buka menu"
                aria-controls="sidenav"
                aria-expanded="false"
                title="Menu"
              >
                <i className="bi bi-list" style={{ fontSize: 26 }} />
              </button>

              <i
                className="bi bi-mortarboard-fill me-2"
                style={{ fontSize: 28, color: "#5f38d0" }}
              />
              <h4 className="mb-0 fw-bold text-dark">Daftar Mahasiswa</h4>
            </div>

            {/* Aksi kanan */}
            <div className="d-flex gap-2">
              <button
                className="btn btn-primary"
                onClick={() => setShowModal(true)}
              >
                <i className="bi bi-plus-lg me-1" />
                <span className="d-none d-sm-inline">Tambah Mahasiswa</span>
              </button>

              <button
                className="btn btn-success"
                onClick={() => setShowImportMK(true)}
                title="Import Excel Matakuliah Lulus"
              >
                <i className="bi bi-upload me-1" />
                <span className="d-none d-sm-inline">Update Matakuliah</span>
              </button>

              <button
                className="btn btn-secondary"
                onClick={() => setShowExport(true)}
                title="Backup CSV by Angkatan"
              >
                <i className="bi bi-download me-1" />
                <span className="d-none d-sm-inline">Backup CSV</span>
              </button>

              <button
                className="btn btn-danger"
                onClick={() => setShowDelete(true)}
                title="Hapus Massal by Angkatan"
              >
                <i className="bi bi-trash me-1" />
                <span className="d-none d-sm-inline">Hapus Angkatan</span>
              </button>
            </div>
          </div>

          {/* Status */}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}
          {isLoading && <p className="text-muted">🔄 Memuat data mahasiswa…</p>}
          {error && <div className="alert alert-danger">{error}</div>}

          {/* Tabel */}
          {!isLoading && mahasiswa.length > 0 && (
            <MahasiswaTable
              data={mahasiswa}
              onRefresh={fetchMahasiswa}
              onAskDelete={askDelete} // ✅ kirim handler ke tabel
            />
          )}
          {!isLoading && mahasiswa.length === 0 && !error && (
            <div className="alert alert-warning">Data mahasiswa kosong.</div>
          )}
        </div>
      </main>

      {/* Modal Tambah Mahasiswa */}
      <MahasiswaFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
        onSuccess={handleAddMahasiswaSuccess}
      />

      {/* Modal Import MK Lulus (massive via Excel) */}
      <ImportMatakuliahExcelModal
        show={showImportMK}
        onHide={() => setShowImportMK(false)}
        onAfterImport={() => {
          // kalau daftar terpengaruh, bisa aktifkan refresh:
          // fetchMahasiswa();
        }}
      />

      {/* Modal Export Mahasiswa Per Angkatan */}
      <ExportAngkatanModal
        show={showExport}
        onHide={() => setShowExport(false)}
        mahasiswa={mahasiswa}
      />

      {/* Modal Delete Mahasiswa Per Angkatan */}
      <DeleteAngkatanModal
        show={showDelete}
        onHide={() => setShowDelete(false)}
        mahasiswa={mahasiswa}
        onDeleted={() => {
          fetchMahasiswa();
        }}
      />

      {/* Modal Sukses tambah mahasiswa */}
      {successAdd && (
        <Modal show onHide={() => setSuccessAdd(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" />
              Mahasiswa Ditambahkan
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">{successAdd.message}</div>
            <div className="p-3 bg-light rounded border">
              <div className="mb-2">
                <span className="text-muted">Nama:</span>{" "}
                <strong>{successAdd.data?.nama || "-"}</strong>
              </div>
              <div className="mb-2">
                <span className="text-muted">NIM:</span>{" "}
                <strong>{successAdd.data?.nim || "-"}</strong>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="secondary" onClick={() => setSuccessAdd(null)}>
              Tutup
            </Button>
            {successAdd.data?.id && (
              <Button
                variant="primary"
                onClick={() => {
                  const id = successAdd.data.id;
                  setSuccessAdd(null);
                  navigate(`/mahasiswa/${id}`);
                }}
              >
                Lihat Detail
              </Button>
            )}
          </Modal.Footer>
        </Modal>
      )}

      {/* ✅ Modal Konfirmasi Hapus per Mahasiswa (inline) */}
      {deleteTarget && (
        <Modal show onHide={cancelDelete} centered>
          <Modal.Header closeButton>
            <Modal.Title>Hapus Mahasiswa</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Yakin ingin menghapus{" "}
            <strong>{deleteTarget?.nama || `ID ${deleteTarget?.id}`}</strong>
            {deleteTarget?.nim ? ` (${deleteTarget.nim})` : ""}?<br />
            <small className="text-muted">
              Tindakan ini juga akan menghapus seluruh relasi terkait mahasiswa.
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
    </div>
  );
}
