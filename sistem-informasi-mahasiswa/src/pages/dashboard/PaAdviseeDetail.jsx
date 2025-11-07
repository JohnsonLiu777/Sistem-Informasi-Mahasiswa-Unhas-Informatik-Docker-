// src/pages/dashboard/PaAdviseeDetail.jsx
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/Sidebar";
import {
  FaArrowLeft,
  FaBookOpen,
  FaFolderOpen,
  FaGraduationCap,
  FaUser,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaIdCard,
  FaCheckCircle,
  FaTimesCircle,
  FaCopy,
} from "react-icons/fa";

/* ========== Utilities ========== */
const formatDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? String(iso)
    : d.toLocaleString("id-ID", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
};

// Auth error helper (konsisten seperti halaman TA)
const handleAuthError = (e, navigate, logout, setErr) => {
  const status = e?.response?.status;
  const msg = e?.response?.data?.message;
  if (status === 401 || status === 403) {
    setErr(msg || (status === 401 ? "Token tidak sah" : "Akses ditolak"));
    // opsional:
    // logout?.();
    // navigate("/login");
    return true;
  }
  return false;
};

// Copy minimalis (ghost) + tooltip sederhana
const CopyButton = ({ value, title = "Salin" }) => {
  if (!value) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
    } catch {}
  };
  return (
    <button
      onClick={copy}
      className="btn btn-sm"
      style={{
        borderRadius: 10,
        border: "1px solid rgba(0,0,0,.08)",
        background: "rgba(0,0,0,.03)",
        lineHeight: 1,
        padding: "6px 8px",
      }}
      title={title}
      aria-label={title}
    >
      <FaCopy style={{ fontSize: 12, opacity: 0.8 }} />
    </button>
  );
};

// Chip kontak serbaguna (ikon + label + nilai + copy)
const ContactChip = ({ icon, label, value, tel = false }) => {
  const display = value || "—";
  const content =
    tel && value ? (
      <a href={`tel:${value}`} className="text-decoration-none">
        {display}
      </a>
    ) : (
      <span>{display}</span>
    );

  return (
    <div
      className="d-inline-flex align-items-center gap-2 px-3 py-2 shadow-sm"
      style={{
        borderRadius: 14,
        border: "1px solid rgba(0,0,0,.06)",
        background: "#fff",
        transition: "background .12s ease",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(70,48,194,.02)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
    >
      <span
        className="d-inline-flex align-items-center justify-content-center rounded"
        style={{
          width: 26,
          height: 26,
          background: "rgba(70,48,194,.12)",
          color: "#4630c2",
          fontSize: 12,
        }}
        aria-hidden
      >
        {icon}
      </span>

      <div className="d-flex flex-column" style={{ minWidth: 120 }}>
        <span className="text-muted small">{label}</span>
        <span className="fw-semibold">{content}</span>
      </div>

      {value && <CopyButton value={value} title={`Salin ${label}`} />}
    </div>
  );
};

// Separator titik yang responsif (tidak mengganggu wrapping)
const Dot = () => <span className="d-none d-xl-inline text-muted" style={{ opacity: 0.5 }}>•</span>;

const StatusPill = ({ ok, labelOk = "Ada", labelNo = "Tidak" }) =>
  ok ? (
    <span className="badge bg-success">
      <FaCheckCircle className="me-1" />
      {labelOk}
    </span>
  ) : (
    <span className="badge bg-danger">
      <FaTimesCircle className="me-1" />
      {labelNo}
    </span>
  );

const StatCard = ({ icon, label, value }) => (
  <div className="card h-100 shadow-sm" style={{ borderRadius: 14 }}>
    <div className="card-body d-flex">
      <div
        className="rounded-circle d-flex align-items-center justify-content-center me-3"
        style={{
          width: 44,
          height: 44,
          background: "rgba(70,48,194,.12)",
          color: "#4630c2",
          flex: "0 0 44px",
        }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-muted small">{label}</div>
        <div className="fw-bold text-truncate">{value}</div>
      </div>
    </div>
  </div>
);

const InitialAvatar = ({ name }) => {
  const initials = useMemo(() => {
    const clean = String(name || "U").replace(/[^a-zA-Z0-9 ]/g, " ").trim();
    const p = clean.split(/\s+/);
    return (p[0]?.[0] || "U").toUpperCase() + (p[1]?.[0] || "").toUpperCase();
  }, [name]);
  return (
    <div
      className="rounded-circle d-flex align-items-center justify-content-center shadow-sm"
      style={{
        width: 72,
        height: 72,
        background: "rgba(70,48,194,.12)",
        color: "#4630c2",
        fontWeight: 800,
        fontSize: 24,
      }}
    >
      {initials}
    </div>
  );
};

/* ========== Data normalizers (robust utk variasi endpoint) ========== */
const normalizeKP = (kp) => {
  if (!kp) return null;
  if (kp.status_kp || kp.matakuliah_kp_terkonversi) {
    return {
      mode: "konversi",
      status: kp.status_kp || "—",
      terkonversi: Array.isArray(kp.matakuliah_kp_terkonversi)
        ? kp.matakuliah_kp_terkonversi
        : [],
    };
  }
  return {
    mode: "detail",
    tempat: kp.tempat_kp || kp.tempat || "—",
    mulai: formatDate(kp.tanggal_mulai || kp.tgl_mulai),
    selesai: formatDate(kp.tanggal_selesai || kp.tgl_selesai),
    supervisor: kp.supervisor || kp.nama_supervisor || "—",
    dosenPembimbing:
      kp.dosen_pembimbing_kp?.nama || kp.nama_dosen_pembimbing_kp || "—",
    mk: kp.matakuliah
      ? {
          kode_mk: kp.matakuliah.kode_mk || kp.matakuliah.kode || "—",
          nama_mk: kp.matakuliah.nama_mk || kp.matakuliah.nama || "—",
          sks: kp.matakuliah.sks,
          kurikulum: kp.matakuliah.kurikulum ?? kp.matakuliah.kurkulum,
          kategori: kp.matakuliah.kategori,
        }
      : null,
  };
};

const normalizeMagang = (magang) => {
  if (!magang) return [];
  if (Array.isArray(magang)) {
    return magang.map((it) => ({
      tempat: it.tempat_magang || it.tempat || "—",
      mulai: formatDate(it.tanggal_mulai || it.tgl_mulai),
      selesai: formatDate(it.tanggal_selesai || it.tgl_selesai),
      supervisor: it.supervisor || it.nama_supervisor || "—",
      mkList: Array.isArray(it.matakuliah_terkonversi)
        ? it.matakuliah_terkonversi
        : Array.isArray(it.matakuliah)
        ? it.matakuliah
        : [],
    }));
  }
  return [
    {
      tempat: magang.tempat_magang || magang.tempat || "—",
      mulai: formatDate(magang.tanggal_mulai || magang.tgl_mulai),
      selesai: formatDate(magang.tanggal_selesai || magang.tgl_selesai),
      supervisor: magang.supervisor || magang.nama_supervisor || "—",
      mkList: Array.isArray(magang.matakuliah_terkonversi)
        ? magang.matakuliah_terkonversi
        : Array.isArray(magang.matakuliah)
        ? magang.matakuliah
        : [],
    },
  ];
};

const normalizeSkripsi = (t = []) => {
  const lower = (s) => String(s || "").toLowerCase();
  const by = (k) => t.find((x) => lower(x.tahap) === k) || null;
  return { proposal: by("proposal"), hasil: by("hasil"), tutup: by("tutup") };
};

/* ========== Sections (read-only) ========== */
function SectionCourses({ items = [] }) {
  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <h4 className="fw-bold text-primary m-0 mb-3">Mata Kuliah Dilulusi</h4>
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="text-white" style={{ backgroundColor: "#4630c2" }}>
            <tr>
              <th>No</th>
              <th>Kode MK</th>
              <th>Mata Kuliah</th>
              <th>SKS</th>
              <th>Kurikulum</th>
              <th>Kategori</th>
              <th>Keterangan</th>
           
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center text-muted py-3">
                  Belum ada data.
                </td>
              </tr>
            ) : (
              items.map((m, i) => (
                <tr key={`${m.id || m.kode_mk}-${i}`}>
                  <td>{i + 1}</td>
                  <td className="fw-semibold">{m.kode_mk || "-"}</td>
                  <td>{m.nama_mk || "-"}</td>
                  <td>{m.sks ?? "-"}</td>
                  <td>
                    {m.kurikulum != null ? (
                      <span className="badge rounded-pill text-bg-success">
                        Kurikulum {m.kurikulum}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {m.kategori ? (
                      <span className="badge rounded-pill text-bg-primary">
                        {m.kategori}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {m.konversi_magang ? (
                      <span className="badge rounded-pill text-bg-warning">
                        {m.konversi_magang}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SectionKP({ raw }) {
  const data = normalizeKP(raw);
  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <h4 className="fw-bold text-primary m-0 mb-3">Kerja Praktek (KP)</h4>
      {!data ? (
        <div className="text-muted">Belum ada data KP.</div>
      ) : data.mode === "konversi" ? (
        <>
          <div className="mb-3">
            <div className="text-muted small">Status KP</div>
            <div className="fw-semibold">{data.status}</div>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Kode MK</th>
                  <th>Nama MK</th>
                  <th>SKS</th>
                  <th>Kurikulum</th>
                  <th>Kategori</th>
                </tr>
              </thead>
              <tbody>
                {data.terkonversi.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-3">
                      Tidak ada matakuliah terkonversi.
                    </td>
                  </tr>
                ) : (
                  data.terkonversi.map((m, i) => (
                    <tr key={`${m.id || m.kode_mk}-${i}`}>
                      <td>{i + 1}</td>
                      <td className="fw-semibold">{m.kode_mk || "-"}</td>
                      <td>{m.nama_mk || "-"}</td>
                      <td>{m.sks ?? "-"}</td>
                      <td>{m.kurikulum ?? "—"}</td>
                      <td>{m.kategori ?? "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Tempat KP</th>
                <th>Mulai</th>
                <th>Selesai</th>
                <th>Supervisor</th>
                <th>Dosen Pembimbing</th>
                <th style={{ minWidth: 320 }}>Matakuliah KP</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <b>{data.tempat}</b>
                </td>
                <td>{data.mulai}</td>
                <td>{data.selesai}</td>
                <td>{data.supervisor}</td>
                <td>{data.dosenPembimbing}</td>
                <td>
                  {data.mk ? (
                    <div className="d-flex flex-column">
                      <div className="d-flex align-items-center flex-wrap gap-2">
                        {data.mk.kode_mk && (
                          <span className="badge bg-dark bg-opacity-75">
                            {data.mk.kode_mk}
                          </span>
                        )}
                        <span className="fw-semibold">{data.mk.nama_mk}</span>
                      </div>
                      <div className="d-flex flex-wrap gap-2 mt-1">
                        {data.mk.sks != null && (
                          <span className="badge rounded-pill text-bg-primary">
                            {data.mk.sks} SKS
                          </span>
                        )}
                        {data.mk.kurikulum != null && (
                          <span className="badge rounded-pill text-bg-success">
                            Kurikulum {data.mk.kurikulum}
                          </span>
                        )}
                        {data.mk.kategori && (
                          <span className="badge rounded-pill text-bg-secondary">
                            {data.mk.kategori}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SectionMagang({ raw }) {
  const list = normalizeMagang(raw);
  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <h4 className="fw-bold text-primary m-0 mb-3">Magang</h4>
      {list.length === 0 ? (
        <div className="text-muted">Belum ada data magang.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Tempat</th>
                <th>Mulai</th>
                <th>Selesai</th>
                <th>Supervisor</th>
                <th>Matakuliah Terkonversi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((it, idx) => (
                <tr key={idx}>
                  <td>
                    <b>{it.tempat}</b>
                  </td>
                  <td>{it.mulai}</td>
                  <td>{it.selesai}</td>
                  <td>{it.supervisor}</td>
                  <td>
                    {Array.isArray(it.mkList) && it.mkList.length > 0 ? (
                      <ul className="mb-0 ps-3">
                        {it.mkList.map((m) => (
                          <li key={m.id || m.kode_mk} className="mb-1">
                            <span className="fw-semibold">
                              {m.nama_mk || m.nama}
                            </span>{" "}
                            {m.kode_mk && (
                              <span className="badge bg-dark bg-opacity-75 me-1">
                                {m.kode_mk}
                              </span>
                            )}
                            {m.sks != null && (
                              <span className="badge bg-primary bg-opacity-75 me-1">
                                {m.sks} SKS
                              </span>
                            )}
                            {m.kurikulum != null && (
                              <span className="badge bg-success bg-opacity-75">
                                Kurikulum {m.kurikulum}
                              </span>
                            )}
                            {m.kategori && (
                              <span className="badge bg-secondary bg-opacity-75 ms-1">
                                {m.kategori}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SectionSkripsi({ tahapan = [] }) {
  const { proposal, hasil, tutup } = normalizeSkripsi(tahapan);
  const Row = ({ title, it }) => (
    <tr className="align-middle">
      <td className="fw-semibold">{title}</td>
      <td>
        <div className="fw-bold">{it?.judul || "—"}</div>
      </td>
      <td>{formatDate(it?.tanggal)}</td>
      <td>
        <div className="small" style={{ minWidth: 240 }}>
          <div className="mb-1">
            <span className="text-muted">Pembimbing:</span>{" "}
            <span className="fw-semibold">
              {it?.dosen_pembimbing?.nama || "—"}
            </span>
          </div>
          <div className="mb-1">
            <span className="text-muted">Penguji 1:</span>{" "}
            <span className="fw-semibold">{it?.penguji_1?.nama || "—"}</span>
          </div>
          <div>
            <span className="text-muted">Penguji 2:</span>{" "}
            <span className="fw-semibold">{it?.penguji_2?.nama || "—"}</span>
          </div>
        </div>
      </td>
      <td className="text-nowrap">
        <StatusPill ok={!!it} />
      </td>
    </tr>
  );

  return (
    <div className="bg-white rounded shadow-sm p-4 mb-2">
      <h4 className="fw-bold text-primary m-0 mb-3">Skripsi</h4>
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>Tahap</th>
              <th>Judul</th>
              <th>Tanggal</th>
              <th>Dosen</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <Row title="Seminar Proposal" it={proposal} />
            <tr>
              <td colSpan={5} className="p-0">
                <hr className="my-0" />
              </td>
            </tr>
            <Row title="Seminar Hasil" it={hasil} />
            <tr>
              <td colSpan={5} className="p-0">
                <hr className="my-0" />
              </td>
            </tr>
            <Row title="Seminar Tutup" it={tutup} />
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ========== Page ========== */
export default function PaAdviseeDetail() {
  const { token, user, logout } = useAuth(); // tambahkan logout agar selaras dengan TA
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();

  const [mhs, setMhs] = useState(state?.mhs || null);
  const [loading, setLoading] = useState(!state?.mhs);
  const [err, setErr] = useState("");

  // fetchOne dengan AbortController + auth handling seperti TA
  const fetchOne = async (signal) => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get("/dosen/pa/mahasiswa", {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });
      const found = (res.data?.data ?? []).find(
        (x) => String(x.id) === String(id)
      );
      if (!found)
        setErr("Mahasiswa tidak ditemukan dalam bimbingan PA Anda.");
      setMhs(found || null);
    } catch (e) {
      if (e.name === "CanceledError" || e.code === "ERR_CANCELED") return;
      if (handleAuthError(e, navigate, logout, setErr)) return;
      setErr(e?.response?.data?.message || "Gagal memuat detail.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    if (!mhs) {
      const controller = new AbortController();
      fetchOne(controller.signal);
      return () => controller.abort();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, id]);

  const skripsiAda = useMemo(
    () => Array.isArray(mhs?.tahapan_skripsi) && mhs.tahapan_skripsi.length > 0,
    [mhs]
  );

  const canEdit =
    (user?.role &&
      ["admin", "super_admin", "superadmin", "super-admin"].includes(
        String(user.role).toLowerCase()
      )) ||
    false;

  const onEdit = () => {
    // ganti sesuai arsitektur (navigate/modal)
    alert("Edit Biodata (placeholder) — hubungkan ke form edit biodata.");
  };

  return (
    <div className="d-flex">
      <Sidebar />
      <main
        className="container-fluid"
        style={{ marginLeft: "var(--sidebar-w, 250px)" }}
      >
        <div className="py-3 py-lg-4">
          {/* ===== HEADER DETAIL ===== */}
          <div className="card shadow-sm mb-3" style={{ borderRadius: 12 }}>
            <div className="card-body d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center">
                <div
                  className="d-flex align-items-center justify-content-center rounded"
                  style={{
                    width: 44,
                    height: 44,
                    background: "rgba(70,48,194,0.15)",
                    color: "#4630c2",
                    fontSize: 20,
                  }}
                >
                  <FaGraduationCap />
                </div>
                <div className="ms-3">
                  <h5 className="mb-0 fw-bold">Detail Mahasiswa</h5>
                  <small className="text-muted">Profil &amp; pembaruan biodata</small>
                </div>
              </div>

              <div className="d-flex gap-2">
                {canEdit && (
                  <button
                    className="btn btn-primary d-flex align-items-center"
                    onClick={onEdit}
                  >
                    <FaUser className="me-2" /> Edit Biodata
                  </button>
                )}
                <button
                  className="btn btn-secondary d-flex align-items-center"
                  onClick={() => navigate(-1)}
                >
                  <FaArrowLeft className="me-2" /> Kembali
                </button>
              </div>
            </div>
          </div>

          {/* Loading & Error */}
          {loading && !err && (
            <div className="card shadow-sm mb-3" style={{ borderRadius: 16 }}>
              <div className="card-body">
                <div className="placeholder-glow">
                  <span className="placeholder col-2 me-2" />
                  <span className="placeholder col-3 me-2" />
                  <span className="placeholder col-1" />
                </div>
                <hr />
                <div className="placeholder-glow">
                  <span className="placeholder col-6 me-2" />
                  <span className="placeholder col-4" />
                </div>
              </div>
            </div>
          )}
          {err && <div className="alert alert-danger">{err}</div>}

          {mhs && !loading && !err && (
            <>
              {/* ===== Biodata & Ringkasan ===== */}
              <div className="card shadow-sm mb-3" style={{ borderRadius: 16 }}>
                <div className="card-body">
                  <div className="row g-4 align-items-start">
                    {/* Identitas utama */}
                    <div className="col-12 col-lg-7">
                      <div className="d-flex align-items-start flex-wrap">
                        <InitialAvatar name={mhs.nama} />
                        <div className="ms-3">
                          {/* NIM (tanpa label), dengan copy */}
                          <div
                            className="d-flex align-items-center fw-bold"
                            style={{ fontSize: 20 }}
                          >
                            <FaIdCard className="me-2 text-muted" />
                            <span>{mhs.nim}</span>
                            <CopyButton value={mhs.nim} />
                          </div>
                          {/* Nama */}
                          <div
                            className="mt-1 d-flex align-items-center"
                            style={{ fontSize: 18 }}
                          >
                            <FaUser className="me-2 text-muted" />
                            <span className="fw-semibold">{mhs.nama}</span>
                          </div>
                          {/* Angkatan */}
                          <div className="mt-2">
                            <span className="badge bg-primary bg-opacity-75 rounded-pill px-3 py-2">
                              Angkatan {mhs.angkatan ?? "—"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <hr className="my-3" />

                      {/* Alamat • Ortu • Telp — chip clean & responsif */}
                      <div className="d-flex flex-wrap align-items-center gap-3">
                        <ContactChip
                          icon={<FaMapMarkerAlt />}
                          label="Alamat"
                          value={mhs.alamat}
                        />
                        <Dot />
                        <ContactChip
                          icon={<FaPhoneAlt />}
                          label="No. Telp Ortu"
                          value={mhs.no_telp_ortu}
                          tel
                        />
                        <Dot />
                        <ContactChip
                          icon={<FaPhoneAlt />}
                          label="No. Telp"
                          value={mhs.no_telp}
                          tel
                        />
                      </div>
                    </div>

                    {/* Ringkasan angka/status */}
                    <div className="col-12 col-lg-5">
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(190px, 1fr))",
                          gap: 12,
                        }}
                      >
                        <StatCard
                          icon={<FaBookOpen />}
                          label="Jumlah MK"
                          value={mhs.jumlah_matakuliah ?? 0}
                        />
                        <StatCard
                          icon={<FaFolderOpen />}
                          label="Total SKS"
                          value={mhs.total_sks ?? 0}
                        />
                        <StatCard
                          icon={<FaFolderOpen />}
                          label="KP"
                          value={<StatusPill ok={!!mhs.kp} />}
                        />
                        <StatCard
                          icon={<FaFolderOpen />}
                          label="Magang"
                          value={<StatusPill ok={!!mhs.magang} />}
                        />
                        <StatCard
                          icon={<FaGraduationCap />}
                          label="Skripsi"
                          value={<StatusPill ok={skripsiAda} />}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ===== Sections ===== */}
              <SectionCourses
                items={
                  Array.isArray(mhs.matakuliah_lulus)
                    ? mhs.matakuliah_lulus
                    : []
                }
              />
              <SectionKP raw={mhs.kp || null} />
              <SectionMagang raw={mhs.magang || null} />
              <SectionSkripsi
                tahapan={
                  Array.isArray(mhs.tahapan_skripsi) ? mhs.tahapan_skripsi : []
                }
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
