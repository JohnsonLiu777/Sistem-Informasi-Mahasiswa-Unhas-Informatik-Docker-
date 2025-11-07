// src/pages/dashboard/Dosen.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/Sidebar";
import DosenTable from "../../components/DosenTable";
import DosenFormModal from "../../components/DosenFormModal";
import DosenStatsTab from "../../components/dosen/DosenStatsTab";
import { Modal, Button } from "react-bootstrap";
import { FaCheckCircle } from "react-icons/fa";

export default function DosenPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("daftar"); // "daftar" | "statistik"

  const [dosen, setDosen] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);

  // Modal sukses tambah dosen
  const [successAdd, setSuccessAdd] = useState(null);

  // Modal konfirmasi hapus
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Notifikasi sukses umum (hapus)
  const [successMsg, setSuccessMsg] = useState("");

  // Broadcast perubahan data dosen (untuk DosenStatsTab)
  const dispatchDosenChanged = (action, id) => {
    try {
      window.dispatchEvent(new CustomEvent("dosen:changed", { detail: { action, id } }));
    } catch {}
  };

  const fetchDosen = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/dosen", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const sorted = [...(Array.isArray(res.data) ? res.data : [])].sort(
        (a, b) => Number(b.id) - Number(a.id)
      );
      setDosen(sorted);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal memuat data dosen."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDosen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleViewDetail = (id) => navigate(`/dosen/${id}`);

  // Trigger modal konfirmasi dari tabel
  const handleDelete = (id) => {
    const target = dosen.find((d) => d.id === id);
    setDeleteTarget(
      target ? { id: target.id, nama: target.nama, nip: target.nip } : { id }
    );
  };

  // ✅ Konfirmasi hapus
  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    setDeleting(true);

    try {
      await api.delete(`/dosen/${deleteTarget.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccessMsg("Dosen berhasil dihapus.");
      setTimeout(() => setSuccessMsg(""), 2500);

      await fetchDosen();
      dispatchDosenChanged("delete", deleteTarget.id);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Gagal menghapus dosen.";
      setError(msg);
      setTimeout(() => setError(""), 3500);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const cancelDelete = () => {
    if (!deleting) setDeleteTarget(null);
  };

  // ✅ Fitur Export CSV
  const handleExportCSV = async () => {
    try {
      const res = await api.get("/dosen/export/csv", {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob", // menerima file CSV sebagai blob
      });

      // Buat link unduhan
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "data_dosen.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Gagal mengekspor data dosen.";
      alert(msg);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1" style={{ marginLeft: "250px" }}>
        <div className="container py-4">
          <div
            className="bg-white rounded shadow px-4 py-3 mb-3"
            style={{ borderLeft: "5px solid #5f38d0" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <i
                  className="bi bi-person-badge-fill me-2"
                  style={{ fontSize: 28, color: "#5f38d0" }}
                />
                <h4 className="mb-0 fw-bold text-dark">Dosen</h4>
              </div>

              {/* Tombol Aksi (Tambah + Export) */}
              {activeTab === "daftar" && (
                <div className="d-flex gap-2">
                  <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <i className="bi bi-plus-lg me-1" /> Tambah Dosen
                  </button>
                  <button className="btn btn-success" onClick={handleExportCSV}>
                    <i className="bi bi-file-earmark-spreadsheet me-1" /> Export CSV
                  </button>
                </div>
              )}
            </div>

            {/* Nav Tabs */}
            <ul className="nav nav-tabs mt-3">
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "daftar" ? "active" : ""}`}
                  onClick={() => setActiveTab("daftar")}
                >
                  Daftar
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${activeTab === "statistik" ? "active" : ""}`}
                  onClick={() => setActiveTab("statistik")}
                >
                  Statistik
                </button>
              </li>
            </ul>
          </div>

          {/* Alerts */}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}
          {error && <div className="alert alert-danger">{error}</div>}

          {/* Tab Content */}
          {activeTab === "daftar" && (
            <>
              {isLoading ? (
                <p className="text-muted">🔄 Memuat data dosen...</p>
              ) : (
                <DosenTable
                  data={dosen}
                  onDetail={handleViewDetail}
                  onDelete={handleDelete}
                />
              )}
            </>
          )}

          {activeTab === "statistik" && <DosenStatsTab />}
        </div>
      </div>

      {/* Modal Tambah Dosen */}
      <DosenFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
        onSuccess={(newDosen) => {
          setDosen((prev) => [newDosen, ...prev]);
          setShowModal(false);
          setSuccessAdd({
            message: "Dosen berhasil ditambahkan.",
            data: newDosen || {},
          });
          dispatchDosenChanged("create", newDosen?.id);
        }}
      />

      {/* Modal Sukses Tambah Dosen */}
      {successAdd && (
        <Modal show onHide={() => setSuccessAdd(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" />
              Dosen Ditambahkan
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">{successAdd.message}</div>
            <div className="p-3 bg-light rounded border">
              <div className="mb-2">
                <span className="text-muted">Nama:</span>{" "}
                <strong>{successAdd.data?.nama || "-"}</strong>
              </div>
              <div className="mb-0">
                <span className="text-muted">NIP:</span>{" "}
                <strong>{successAdd.data?.nip || "-"}</strong>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="secondary" onClick={() => setSuccessAdd(null)}>
              Tutup
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Modal Konfirmasi Hapus Dosen */}
      {deleteTarget && (
        <Modal show onHide={cancelDelete} centered>
          <Modal.Header closeButton>
            <Modal.Title>Hapus Dosen</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Yakin ingin menghapus{" "}
            <strong>{deleteTarget?.nama || `ID ${deleteTarget?.id}`}</strong>
            {deleteTarget?.nip ? ` (${deleteTarget.nip})` : ""}?<br />
            <small className="text-muted">
              Tindakan ini permanen dan dapat memengaruhi data terkait.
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
