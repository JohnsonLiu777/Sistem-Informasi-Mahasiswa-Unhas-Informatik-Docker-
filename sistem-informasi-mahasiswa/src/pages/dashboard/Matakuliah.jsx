// src/pages/dashboard/Matakuliah.jsx
import { useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import { FaCheckCircle } from "react-icons/fa";

import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";

import MatakuliahTable from "../../components/matakuliah/MatakuliahTable";
import MatakuliahFormModal from "../../components/matakuliah/MatakuliahFormModal";

import KategoriTable from "../../components/matakuliah/KategoriTable";
import KategoriFormModal from "../../components/matakuliah/KategoriFormModal";

/* ===== Utils ringkas ===== */
// ✅ Diperbarui agar memanusiakan pesan Foreign Key Constraint
const fmtErr = (err, fallback) => {
  const status = err?.response?.status;
  const raw =
    err?.response?.data?.error ||
    err?.response?.data?.message ||
    err?.message ||
    "";

  // Jika backend sudah mengirim 409 dengan pesan ramah, gunakan langsung
  if (status === 409 && raw) return String(raw);

  // Deteksi berbagai pola pesan FK dari MySQL/ORM
  const lower = String(raw).toLowerCase();
  const isFkError =
    lower.includes("foreign key") ||
    lower.includes("constraint fails") ||
    lower.includes("er_row_is_referenced") ||
    lower.includes("1451"); // errno MySQL

  if (isFkError) {
    return "Kategori ini tidak dapat dihapus karena sudah digunakan dalam matakuliah aktif.";
  }

  return raw || fallback;
};

/** Normalisasi properti matakuliah agar konsisten di UI (untuk modal sukses) */
const normalizeMK = (raw = {}) => ({
  id: raw.id ?? raw.mk_id,
  kode: raw.kode ?? raw.kode_mk ?? raw.kodemk,
  nama: raw.nama ?? raw.nama_mk ?? raw.namamk,
  sks: raw.sks ?? raw.jumlah_sks ?? raw.jml_sks,
  kurikulum: raw.kurikulum ?? raw.tahun_kurikulum ?? raw.kurikulum_tahun,
  kategori:
    raw.nama_kategori ??
    raw.kategori_nama ??
    raw.kategori_label ??
    raw.kategori ??
    raw.kategori_id,
  __raw: raw,
});

/** Ambil nama label kategori dari daftar kategori berdasar id/value */
const getKategoriLabel = (kategoriOptions, idOrValue) => {
  if (!idOrValue) return "";
  const key = String(idOrValue);
  const found =
    kategoriOptions?.find(
      (k) =>
        String(k?.id) === key ||
        String(k?.kategori_id) === key ||
        String(k?.value) === key
    ) || null;
  return (
    found?.nama_kategori ||
    found?.kategori_nama ||
    found?.label ||
    found?.nama ||
    ""
  );
};

export default function MatakuliahPage() {
  const { token } = useAuth();

  // Tabs: "daftar" | "kategori"
  const [activeTab, setActiveTab] = useState("daftar");

  /* ==== State Matakuliah (Tab Daftar) ==== */
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // filter (dikontrol di page, UI di tabel)
  const [kategoriOptions, setKategoriOptions] = useState([]);
  const [kategoriValue, setKategoriValue] = useState("");
  const [kurikulumOptions, setKurikulumOptions] = useState([]);
  const [kurikulumValue, setKurikulumValue] = useState("");

  // Modal: Form tambah/edit MK
  const [showMkModal, setShowMkModal] = useState(false);
  const [editInitial, setEditInitial] = useState(null);
  const [formKey, setFormKey] = useState(0);

  // Modal: Konfirmasi hapus MK
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Alert bar & modal sukses
  const [successMsg, setSuccessMsg] = useState("");
  const [successAdd, setSuccessAdd] = useState(null);

  /* ==== State Kategori (Tab Kategori) ==== */
  const [kategori, setKategori] = useState([]);
  const [loadingKategori, setLoadingKategori] = useState(false);
  const [kategoriError, setKategoriError] = useState("");
  const [showKategoriModal, setShowKategoriModal] = useState(false);
  const [kategoriEditInitial, setKategoriEditInitial] = useState(null);
  const [successKategoriAdd, setSuccessKategoriAdd] = useState(null);
  const [kategoriDeleteTarget, setKategoriDeleteTarget] = useState(null);
  const [kategoriDeleting, setKategoriDeleting] = useState(false);

  /* ====== Fetchers ====== */
  const fetchMatakuliah = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get("/matakuliah", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(res.data) ? res.data : [];
      const sorted = [...list].sort((a, b) => Number(b?.id) - Number(a?.id));
      setItems(sorted);
    } catch (e) {
      setErr(fmtErr(e, "Gagal memuat data matakuliah."));
    } finally {
      setLoading(false);
    }
  };

  const fetchKategoriOptions = async () => {
    try {
      const res = await api.get("/kategori-matakuliah", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setKategoriOptions(Array.isArray(res.data) ? res.data : []);
    } catch {
      setKategoriOptions([]);
    }
  };

  const preloadKurikulumOptions = async () => {
    try {
      const r = await api.get("/matakuliah/filter", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const uniq = new Set(
        (Array.isArray(r.data) ? r.data : [])
          .map((x) => x?.kurikulum)
          .filter((v) => v)
      );
      setKurikulumOptions([...uniq].sort((a, b) => Number(b) - Number(a)));
    } catch {
      setKurikulumOptions(
        [...new Set(items.map((x) => x?.kurikulum).filter(Boolean))].sort(
          (a, b) => Number(b) - Number(a)
        )
      );
    }
  };

  const fetchKategori = async () => {
    setLoadingKategori(true);
    setKategoriError("");
    try {
      const res = await api.get("/kategori-matakuliah", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setKategori(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setKategoriError(fmtErr(e, "Gagal memuat kategori."));
    } finally {
      setLoadingKategori(false);
    }
  };

  useEffect(() => {
    fetchMatakuliah();
    fetchKategoriOptions();
    preloadKurikulumOptions();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!kurikulumOptions?.length && items?.length) {
      setKurikulumOptions(
        [...new Set(items.map((x) => x?.kurikulum).filter(Boolean))].sort(
          (a, b) => Number(b) - Number(a)
        )
      );
    }
  }, [items, kurikulumOptions?.length]);

  /* ====== Handlers: Matakuliah ====== */
  const openCreateMk = () => {
    setEditInitial(null);
    setFormKey((k) => k + 1);
    setShowMkModal(true);
  };

  const openEditMk = (mk) => {
    setEditInitial(mk || null);
    setFormKey((k) => k + 1);
    setShowMkModal(true);
  };

  const onDeleteMk = (mkId) => {
    const target =
      items.find((m) => Number(m?.id) === Number(mkId)) || { id: mkId };
    setDeleteTarget(target);
  };

  const confirmDeleteMk = async () => {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    try {
      await api.delete(`/matakuliah/${deleteTarget.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccessMsg("Matakuliah berhasil dihapus.");
      setTimeout(() => setSuccessMsg(""), 2500);
      await fetchMatakuliah();
    } catch (e) {
      setErr(fmtErr(e, "Gagal menghapus matakuliah."));
      setTimeout(() => setErr(""), 3500);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const cancelDeleteMk = () => {
    if (!deleting) setDeleteTarget(null);
  };

  // ✅ Fitur Export CSV
  const handleExportCSV = async () => {
    try {
      const res = await api.get("/matakuliah/export/csv", {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      // Ubah blob ke teks agar bisa perbaiki format
      const text = await res.data.text();

      // Bungkus kode_mk dan kurikulum agar Excel tidak ubah menjadi angka
      const lines = text.split("\n").map((line, i) => {
        if (i === 0) return line.trim(); // header
        const parts = line.split(";");
        if (parts.length >= 5) {
          const kode = parts[0].replace(/"/g, "").trim();
          const nama = parts[1]?.trim() || "";
          const sks = parts[2]?.trim() || "";
          const kur = parts[3]?.trim() || "";
          const kat = parts[4]?.trim() || "";
          return `"${kode}";${nama};${sks};"${kur}";${kat}`;
        }
        return line;
      });

      const fixedCSV = lines.join("\n");
      const blob = new Blob([fixedCSV], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "data_matakuliah.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Gagal mengekspor data matakuliah.";
      alert(msg);
    }
  };

  /* ====== Handlers: Kategori ====== */
  const openCreateKategori = () => {
    setKategoriEditInitial(null);
    setShowKategoriModal(true);
  };

  const openEditKategori = (k) => {
    setKategoriEditInitial(k || null);
    setShowKategoriModal(true);
  };

  const onDeleteKategori = (id) => {
    const target =
      kategori.find((k) => Number(k?.id) === Number(id)) || { id };
    setKategoriDeleteTarget(target);
  };

  const confirmDeleteKategori = async () => {
    if (!kategoriDeleteTarget?.id) return;
    setKategoriDeleting(true);
    try {
      await api.delete(`/kategori-matakuliah/${kategoriDeleteTarget.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchKategori();
      setSuccessMsg("Kategori berhasil dihapus.");
      setTimeout(() => setSuccessMsg(""), 2500);
      fetchKategoriOptions();
    } catch (e) {
      setKategoriError(fmtErr(e, "Gagal menghapus kategori."));
      setTimeout(() => setKategoriError(""), 3500);
    } finally {
      setKategoriDeleting(false);
      setKategoriDeleteTarget(null);
    }
  };

  const cancelDeleteKategori = () => {
    if (!kategoriDeleting) setKategoriDeleteTarget(null);
  };

  /* ====== Render ====== */
  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1" style={{ marginLeft: "250px" }}>
        <div className="container py-4">
          {/* Header */}
          <div
            className="bg-white rounded shadow px-4 py-3 mb-3"
            style={{ borderLeft: "5px solid #5f38d0" }}
          >
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <i
                  className="bi bi-journal-bookmark-fill me-2"
                  style={{ fontSize: 28, color: "#5f38d0" }}
                />
                <h4 className="mb-0 fw-bold text-dark">Matakuliah</h4>
              </div>

              <div className="d-flex gap-2">
                {activeTab === "daftar" && (
                  <>
                    <button className="btn btn-primary" onClick={openCreateMk}>
                      <i className="bi bi-plus-lg me-1" /> Tambah Matakuliah
                    </button>
                    <button className="btn btn-success" onClick={handleExportCSV}>
                      <i className="bi bi-file-earmark-spreadsheet me-1" /> Export CSV
                    </button>
                  </>
                )}
                {activeTab === "kategori" && (
                  <button className="btn btn-primary" onClick={openCreateKategori}>
                    <i className="bi bi-plus-lg me-1" /> Tambah Kategori
                  </button>
                )}
              </div>
            </div>

            {/* Tabs */}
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
                  className={`nav-link ${activeTab === "kategori" ? "active" : ""}`}
                  onClick={() => {
                    setActiveTab("kategori");
                    fetchKategori();
                  }}
                >
                  Kategori
                </button>
              </li>
            </ul>
          </div>

          {/* Alerts */}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}
          {err && activeTab === "daftar" && <div className="alert alert-danger">{err}</div>}
          {kategoriError && activeTab === "kategori" && (
            <div className="alert alert-danger">{kategoriError}</div>
          )}

          {/* Content */}
          {activeTab === "daftar" ? (
            loading ? (
              <p className="text-muted">🔄 Memuat data matakuliah...</p>
            ) : (
              <MatakuliahTable
                data={items}
                onEdit={openEditMk}
                onDelete={(id) => onDeleteMk(id)}
                kategoriOptions={kategoriOptions}
                kurikulumOptions={kurikulumOptions}
                kategoriValue={kategoriValue}
                kurikulumValue={kurikulumValue}
                onKategoriChange={setKategoriValue}
                onKurikulumChange={setKurikulumValue}
              />
            )
          ) : loadingKategori ? (
            <p className="text-muted">🔄 Memuat kategori...</p>
          ) : (
            <KategoriTable
              data={kategori}
              onEdit={openEditKategori}
              onDelete={onDeleteKategori}
            />
          )}
        </div>
      </div>

      {/* ===== Modals: Matakuliah ===== */}

      {/* Form Tambah/Edit Matakuliah */}
      <MatakuliahFormModal
        key={formKey}                 // paksa remount tiap kali buka
        show={showMkModal}
        onHide={() => setShowMkModal(false)}
        initial={editInitial}
        kategoriOptions={kategoriOptions}
        onSuccess={(savedRaw) => {
          // 1) Normalisasi untuk modal sukses
          const normalized = normalizeMK(savedRaw);

          // 2) Enrich untuk TABEL: pastikan punya label kategori
          const kategoriLabel =
            savedRaw?.nama_kategori ??
            savedRaw?.kategori_nama ??
            savedRaw?.kategori ??
            getKategoriLabel(kategoriOptions, savedRaw?.kategori_id);

          const enrichedForTable = {
            ...savedRaw,
            nama_kategori: savedRaw?.nama_kategori ?? kategoriLabel,
            kategori_nama: savedRaw?.kategori_nama ?? kategoriLabel,
            kategori: savedRaw?.kategori ?? kategoriLabel,
          };

          if (editInitial?.id) {
            // EDIT
            setItems((prev) =>
              prev.map((x) =>
                Number(x.id) === Number(editInitial.id) ? { ...x, ...enrichedForTable } : x
              )
            );
          } else {
            // CREATE — jika server tak mengembalikan id, re-fetch agar baris siap di-edit
            if (enrichedForTable?.id) {
              setItems((prev) => [enrichedForTable, ...prev]);
            } else {
              fetchMatakuliah();
            }

            // Modal sukses
            setSuccessAdd({
              message: "Matakuliah berhasil ditambahkan.",
              data: normalized,
            });
          }

          setShowMkModal(false);
        }}
        // Pastikan hasil Import Excel langsung muncul di tabel
        onImported={fetchMatakuliah}
      />

      {/* Modal Sukses Tambah Matakuliah */}
      {successAdd && (
        <Modal show onHide={() => setSuccessAdd(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" />
              Matakuliah Ditambahkan
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">{successAdd.message}</div>
            <div className="p-3 bg-light rounded border">
              <div className="mb-2">
                <span className="text-muted">Kode:</span>{" "}
                <strong>{successAdd.data?.kode || "-"}</strong>
              </div>
              <div className="mb-2">
                <span className="text-muted">Nama:</span>{" "}
                <strong>{successAdd.data?.nama || "-"}</strong>
              </div>
              <div className="mb-2">
                <span className="text-muted">SKS:</span>{" "}
                <strong>{successAdd.data?.sks ?? "-"}</strong>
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

      {/* Modal Konfirmasi Hapus Matakuliah */}
      {deleteTarget && (
        <Modal show onHide={cancelDeleteMk} centered>
          <Modal.Header closeButton>
            <Modal.Title>Hapus Matakuliah</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Yakin ingin menghapus{" "}
            <strong>
              {deleteTarget?.nama ||
                deleteTarget?.nama_mk ||
                deleteTarget?.kode ||
                deleteTarget?.kode_mk ||
                `ID ${deleteTarget?.id}`}
            </strong>
            ?<br />
            <small className="text-muted">
              Tindakan ini permanen dan dapat memengaruhi data terkait.
            </small>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={cancelDeleteMk} disabled={deleting}>
              Batal
            </Button>
            <Button variant="danger" onClick={confirmDeleteMk} disabled={deleting}>
              {deleting ? "Menghapus..." : "Hapus"}
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* ===== Modals: Kategori (Tab Kategori) ===== */}
      <KategoriFormModal
        show={showKategoriModal}
        onHide={() => setShowKategoriModal(false)}
        initial={kategoriEditInitial}
        onSuccess={(saved, mode) => {
          // refresh data & options
          fetchKategori();
          fetchKategoriOptions();
          setShowKategoriModal(false);

          if (mode === "add") {
            setSuccessKategoriAdd({
              message: "Kategori berhasil ditambahkan.",
              data: {
                nama: saved?.nama_kategori ?? "-",
                detail: saved?.detail ?? "-",
              },
            });
          } else {
            setSuccessMsg("Kategori berhasil diperbarui.");
            setTimeout(() => setSuccessMsg(""), 2500);
          }
        }}
      />

      {/* Modal Sukses Tambah Kategori */}
      {successKategoriAdd && (
        <Modal show onHide={() => setSuccessKategoriAdd(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" />
              Kategori Ditambahkan
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">{successKategoriAdd.message}</div>
            <div className="p-3 bg-light rounded border">
              <div className="mb-2">
                <span className="text-muted">Nama:</span>{" "}
                <strong>{successKategoriAdd.data?.nama}</strong>
              </div>
              <div className="mb-0">
                <span className="text-muted">Detail:</span>{" "}
                <strong>{successKategoriAdd.data?.detail}</strong>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="secondary" onClick={() => setSuccessKategoriAdd(null)}>
              Tutup
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Modal Konfirmasi Hapus Kategori */}
      {kategoriDeleteTarget && (
        <Modal show onHide={cancelDeleteKategori} centered>
          <Modal.Header closeButton>
            <Modal.Title>Hapus Kategori</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Yakin ingin menghapus{" "}
            <strong>
              {kategoriDeleteTarget?.nama_kategori ||
                `ID ${kategoriDeleteTarget?.id}`}
            </strong>
            ?
            <br />
            <small className="text-muted">
              Tindakan ini permanen dan dapat memengaruhi data terkait.
            </small>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={cancelDeleteKategori}
              disabled={kategoriDeleting}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={confirmDeleteKategori}
              disabled={kategoriDeleting}
            >
              {kategoriDeleting ? "Menghapus..." : "Hapus"}
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
}
