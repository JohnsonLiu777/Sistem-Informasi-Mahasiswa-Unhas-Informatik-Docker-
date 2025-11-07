// src/components/mahasiswa/SkripsiSection.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import { format, parseISO } from "date-fns";
import { id as localeID } from "date-fns/locale";
import {
  FaBook,
  FaEdit,
  FaPlus,
  FaTrashAlt,
  FaCheckCircle,
  FaLock,
  FaInfoCircle,
} from "react-icons/fa";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import SkripsiModal from "./SkripsiModal";

/**
 * Update: Prefill modal saat ADD
 * - Hasil: prefill judul & dosen dari Proposal
 * - Tutup: prefill judul & dosen dari Hasil
 * (tanggal & matakuliah tetap kosong)
 *
 * Tetap:
 * - Kolom "Judul" lebih lebar dan tipografinya tegas
 * - Dosen tanpa ikon
 * - Aksi: Edit & Hapus; jika belum ada → Add
 * - Notifikasi terkunci di bawah tombol Add + tooltip
 * - Guard alur: Hasil butuh Proposal; Tutup butuh Hasil
 * - URL fleksibel via .env VITE_SKRIPSI_USE_ID_PREFIX
 */

function fmt(d) {
  if (!d) return "—";
  try {
    const dt = typeof d === "string" ? parseISO(d) : new Date(d);
    return format(dt, "dd MMM yyyy", { locale: localeID });
  } catch {
    return "—";
  }
}

const normalizeId = (raw) => {
  const s = String(raw ?? "").trim();
  const m = s.match(/(\d+)/);
  return m ? m[1] : s;
};

const USE_ID_PREFIX =
  (import.meta?.env?.VITE_SKRIPSI_USE_ID_PREFIX ?? "0") === "1";

// ——— small UI helpers
const HrRow = () => (
  <tr>
    <td colSpan={6} className="p-0">
      <hr className="my-0" />
    </td>
  </tr>
);

const SubtleCallout = ({ reason }) => {
  const content = (
    <div
      className="text-danger small d-flex align-items-start gap-2 mt-2 rounded-2 px-2 py-1"
      style={{ background: "#fff5f5", border: "1px solid #f4cccc" }}
    >
      <FaLock className="mt-1" />
      <div className="d-flex flex-column">
        <span className="fw-semibold">Tindakan dikunci</span>
        <span className="text-muted d-flex align-items-center gap-1">
          <FaInfoCircle /> {reason}
        </span>
      </div>
    </div>
  );
  return (
    <OverlayTrigger placement="top" overlay={<Tooltip>{reason}</Tooltip>}>
      <span className="d-inline-block">{content}</span>
    </OverlayTrigger>
  );
};

/** Bangun object "initial" untuk SkripsiModal dari berbagai bentuk sumber:
 *  - Sumber nested (dosen_pembimbing: {id}) → ambil .id
 *  - Sumber flat (dosen_pembimbing_id) → langsung pakai
 */
const buildInitial = (src) => {
  if (!src) return null;
  const hasNested =
    !!(src.dosen_pembimbing || src.dosen_penguji_1 || src.matakuliah);

  return {
    judul: src.judul || "",
    tanggal: (src.tanggal || "").substring(0, 10), // boleh kosong
    dosen_pembimbing_id: hasNested
      ? src.dosen_pembimbing?.id || ""
      : src.dosen_pembimbing_id ?? "",
    dosen_penguji_1_id: hasNested
      ? src.dosen_penguji_1?.id || ""
      : src.dosen_penguji_1_id ?? "",
    dosen_penguji_2_id: hasNested
      ? src.dosen_penguji_2?.id || ""
      : src.dosen_penguji_2_id ?? "",
    matakuliah_id: hasNested
      ? src.matakuliah?.id ?? src.matakuliah_id ?? ""
      : src.matakuliah_id ?? "",
    matakuliah_kurikulum: hasNested
      ? src.matakuliah?.kurikulum ?? src.kurikulum ?? ""
      : src.matakuliah_kurikulum ?? src.kurikulum ?? "",
  };
};

export default function SkripsiSection({ studentId }) {
  const { token } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState({ proposal: null, hasil: null, tutup: null });

  // modal state
  const [showModal, setShowModal] = useState(false);
  const [stage, setStage] = useState("proposal"); // proposal | hasil | tutup
  const [mode, setMode] = useState("add"); // add | edit
  const [editing, setEditing] = useState(null); // dipakai juga sebagai sumber prefill saat add
  const [saving, setSaving] = useState(false);

  const [success, setSuccess] = useState(null); // {title, message}

  // === NEW: modal konfirmasi hapus ===
  const [confirmKey, setConfirmKey] = useState(null); // "proposal" | "hasil" | "tutup"
  const [deleting, setDeleting] = useState(false);

  const headers = useMemo(
    () => ({ Authorization: `Bearer ${token}` }),
    [token]
  );

  const path = useCallback(
    (key) => {
      const sid = normalizeId(studentId);
      return USE_ID_PREFIX ? `/skripsi/id${sid}/${key}` : `/skripsi/${sid}/${key}`;
    },
    [studentId]
  );

  const fetchOne = useCallback(
    async (key) => {
      try {
        const res = await api.get(path(key), { headers });
        return res.data || null;
      } catch (e) {
        if (e?.response?.status === 404) return null;
        throw e;
      }
    },
    [headers, path]
  );

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [p, h, t] = await Promise.allSettled([
        fetchOne("proposal"),
        fetchOne("hasil"),
        fetchOne("tutup"),
      ]);
      setData({
        proposal: p.status === "fulfilled" ? p.value : null,
        hasil: h.status === "fulfilled" ? h.value : null,
        tutup: t.status === "fulfilled" ? t.value : null,
      });
    } catch (e) {
      setError(
        e?.response?.data?.error ||
          e?.response?.data?.message ||
          "Gagal memuat data skripsi."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchOne]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll, studentId, token]);

  // === OPEN MODAL (ADD/EDIT) =================================================
  const openAdd = (key) => {
    setStage(key);
    setMode("add");

    // Prefill otomatis:
    // - Hasil: tiru dari Proposal
    // - Tutup: tiru dari Hasil
    let defaults = null;
    if (key === "hasil" && data.proposal) {
      defaults = {
        judul: data.proposal.judul || "",
        dosen_pembimbing_id: data.proposal.dosen_pembimbing?.id || "",
        dosen_penguji_1_id: data.proposal.dosen_penguji_1?.id || "",
        dosen_penguji_2_id: data.proposal.dosen_penguji_2?.id || "",
        tanggal: "", // kosongkan
        matakuliah_id: "",
        matakuliah_kurikulum: "",
      };
    } else if (key === "tutup" && data.hasil) {
      defaults = {
        judul: data.hasil.judul || "",
        dosen_pembimbing_id: data.hasil.dosen_pembimbing?.id || "",
        dosen_penguji_1_id: data.hasil.dosen_penguji_1?.id || "",
        dosen_penguji_2_id: data.hasil.dosen_penguji_2?.id || "",
        tanggal: "",
        matakuliah_id: "",
        matakuliah_kurikulum: "",
      };
    } else {
      defaults = null; // proposal add → kosong
    }

    setEditing(defaults);
    setShowModal(true);
  };

  const openEdit = (key) => {
    setStage(key);
    setMode("edit");
    setEditing(data[key]); // kirim objek asli; akan diproses di buildInitial
    setShowModal(true);
  };

  // === SAVE ==================================================================
  const onSubmit = async (payload) => {
    try {
      setSaving(true);
      const url = path(stage);
      if (mode === "add") await api.post(url, payload, { headers });
      else await api.put(url, payload, { headers });

      setShowModal(false);
      setEditing(null);
      await fetchAll();

      setSuccess({
        title: mode === "add" ? "Data Ditambahkan" : "Data Diperbarui",
        message:
          mode === "add"
            ? `Detail ${stage} berhasil ditambahkan.`
            : `Detail ${stage} berhasil diperbarui.`,
      });
    } catch (e) {
      const code = e?.response?.status;
      const baseMsg =
        e?.response?.data?.error ||
        e?.response?.data?.message ||
        `Gagal menyimpan detail ${stage}.`;
      if (code === 404) {
        alert(
          `${baseMsg}\n\nCek:\n• ID mahasiswa valid?\n• Pola URL cocok? (dipakai: ${path(
            stage
          )})\n• .env VITE_SKRIPSI_USE_ID_PREFIX=${USE_ID_PREFIX ? "0" : "1"}`
        );
      } else {
        alert(baseMsg);
      }
    } finally {
      setSaving(false);
    }
  };

  // === UBAH: onDelete hanya membuka modal konfirmasi ===
  const onDelete = (key) => {
    setConfirmKey(key);
  };

  // === NEW: eksekusi hapus saat user konfirmasi di modal ===
  const confirmDelete = async () => {
    if (!confirmKey) return;
    setDeleting(true);
    try {
      await api.delete(path(confirmKey), { headers });
      await fetchAll();
      setSuccess({ title: "Data Dihapus", message: `Detail ${confirmKey} berhasil dihapus.` });
    } catch (e) {
      alert(
        e?.response?.data?.error ||
          e?.response?.data?.message ||
          `Gagal menghapus detail ${confirmKey}.`
      );
    } finally {
      setDeleting(false);
      setConfirmKey(null);
    }
  };

  // alasan terkunci (untuk tombol Add & callout)
  const lockReason = (key) => {
    if (key === "hasil" && !data.proposal) return "Isi Seminar Proposal terlebih dahulu.";
    if (key === "tutup" && !data.hasil) return "Isi Seminar Hasil terlebih dahulu.";
    return "";
  };

  // ====== Cells UI ===========================================================
  const TitleCell = ({ children }) => (
    <div className="text-break">
      <span className="fw-bold" style={{ fontSize: "1.06rem", lineHeight: 1.25 }}>
        {children}
      </span>
    </div>
  );

  const MatakuliahCell = ({ item }) => {
    if (!item) return <span className="text-muted">—</span>;
    const mk = item.matakuliah ?? (item.kode && item.nama ? item : null);
    if (!mk) return <span className="text-muted">—</span>;
    return (
      <div className="small">
        <div className="fw-semibold">{mk.kode || mk.kode_mk || "—"}</div>
        <div className="text-muted text-truncate" style={{ maxWidth: 260 }}>
          {mk.nama || mk.nama_mk || "—"}
        </div>
        <div className="d-flex flex-wrap gap-2 mt-1">
          {mk.sks ? (
            <span className="badge rounded-pill text-bg-primary">{mk.sks} SKS</span>
          ) : null}
          {mk.kurikulum ? (
            <span className="badge rounded-pill text-bg-success">
              Kurikulum {mk.kurikulum}
            </span>
          ) : null}
        </div>
      </div>
    );
  };

  const DosenCell = ({ it }) => {
    if (!it) return <span className="text-muted">—</span>;
    return (
      <div className="small" style={{ minWidth: 240 }}>
        <div className="mb-1">
          <span className="text-muted">Pembimbing:</span>{" "}
          <span className="fw-semibold">{it.dosen_pembimbing?.nama || "—"}</span>
        </div>
        <div className="mb-1">
          <span className="text-muted">Penguji 1:</span>{" "}
          <span className="fw-semibold">{it.dosen_penguji_1?.nama || "—"}</span>
        </div>
        <div>
          <span className="text-muted">Penguji 2:</span>{" "}
          <span className="fw-semibold">{it.dosen_penguji_2?.nama || "—"}</span>
        </div>
      </div>
    );
  };

  const ActionCell = ({ rowKey, item }) => {
    if (!item) {
      const reason = lockReason(rowKey);
      const disabled = !!reason;

      const addBtn = (
        <Button
          size="sm"
          variant={disabled ? "secondary" : "primary"}
          disabled={disabled}
          onClick={() => !disabled && openAdd(rowKey)}
          className="px-3"
        >
          <FaPlus className="me-1" /> Add
        </Button>
      );

      return (
        <div>
          {disabled ? (
            <OverlayTrigger placement="top" overlay={<Tooltip>{reason}</Tooltip>}>
              <span className="d-inline-block">{addBtn}</span>
            </OverlayTrigger>
          ) : (
            addBtn
          )}
          {disabled && <SubtleCallout reason={reason} />}
        </div>
      );
    }

    return (
      <div className="d-flex gap-2">
        <Button
          size="sm"
          variant="outline-primary"
          onClick={() => openEdit(rowKey)}
          className="px-3"
        >
          <FaEdit className="me-1" /> Edit
        </Button>
        <Button
          size="sm"
          variant="outline-danger"
          onClick={() => onDelete(rowKey)}
          className="px-3"
        >
          <FaTrashAlt className="me-1" /> Hapus
        </Button>
      </div>
    );
  };

  const Row = ({ keyName, title }) => {
    const it = data[keyName];
    return (
      <tr className="align-middle">
        <td className="fw-semibold">{title}</td>
        <td>
          <TitleCell>{it?.judul || "—"}</TitleCell>
        </td>
        <td>{fmt(it?.tanggal)}</td>
        <td><MatakuliahCell item={it} /></td>
        <td><DosenCell it={it} /></td>
        <td><ActionCell rowKey={keyName} item={it} /></td>
      </tr>
    );
  };

  // ==========================================================================

  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold text-primary m-0 d-flex align-items-center gap-2">
          <FaBook /> Skripsi
        </h4>
      </div>

      {loading && <p className="text-muted">🔄 Memuat data skripsi…</p>}
      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: 170 }}>Tahap</th>
                {/* Judul diperbesar & jadi kolom dominan */}
                <th style={{ width: "30%" }}>Judul</th>
                <th style={{ width: 150 }}>Tanggal</th>
                <th style={{ width: 220 }}>Matakuliah</th>
                <th style={{ width: 260 }}>Dosen</th>
                <th style={{ width: 180 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <Row keyName="proposal" title="Seminar Proposal" />
              <HrRow />
              <Row keyName="hasil" title="Seminar Hasil" />
              <HrRow />
              <Row keyName="tutup" title="Seminar Tutup" />
              <HrRow />
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <SkripsiModal
          show={showModal}
          onHide={() => {
            setShowModal(false);
            setEditing(null);
          }}
          stage={stage}
          mode={mode}
          saving={saving}
          // Bangun initial dari "editing". Saat ADD dengan prefill,
          // editing berisi object flat; saat EDIT, editing = data[stage] (nested).
          initial={buildInitial(editing)}
          onSubmit={onSubmit}
        />
      )}

      {/* === Modal Konfirmasi Hapus Skripsi === */}
      {confirmKey && (
        <Modal
          show
          centered
          onHide={() => (!deleting ? setConfirmKey(null) : null)}
        >
          <Modal.Header closeButton>
            <Modal.Title>
              Hapus Detail{" "}
              {confirmKey === "proposal"
                ? "Seminar Proposal"
                : confirmKey === "hasil"
                ? "Seminar Hasil"
                : "Seminar Tutup"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Yakin ingin menghapus detail <strong>{confirmKey}</strong>?
            <br />
            <small className="text-muted">
              Tindakan ini akan menghapus data tahap skripsi terkait.
            </small>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setConfirmKey(null)}
              disabled={deleting}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting ? "Menghapus..." : "Hapus"}
            </Button>
          </Modal.Footer>
        </Modal>
      )}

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
    </div>
  );
}
