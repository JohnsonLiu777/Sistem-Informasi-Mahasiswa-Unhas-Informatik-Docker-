// src/pages/dashboard/ExaminerStudents.jsx
import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/Sidebar";
import {
  FaSearch,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaCalendarAlt,
  FaUserTag,
} from "react-icons/fa";

/* ===== Utils ===== */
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

const handleAuthError = (e, setErr) => {
  const status = e?.response?.status;
  const msg = e?.response?.data?.message;
  if (status === 401 || status === 403) {
    setErr(msg || (status === 401 ? "Token tidak sah" : "Akses ditolak"));
    return true;
  }
  return false;
};

export default function ExaminerStudents() {
  const { token } = useAuth();

  // server data
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // UI filters
  const [searchTerm, setSearchTerm] = useState("");
  const [angkatan, setAngkatan] = useState("");
  const [peran, setPeran] = useState(""); // "" | penguji_1 | penguji_2

  // sort & pagination
  const [sortKey, setSortKey] = useState("tanggal"); // nim | nama | angkatan | tahap | judul | tanggal
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const fetchData = async (signal) => {
    setLoading(true);
    setErr("");
    try {
      const qs = angkatan ? `?angkatan=${encodeURIComponent(angkatan)}` : "";
      const res = await api.get(`/dosen/pengujian/mahasiswa${qs}`, { headers, signal });

      const p1 = res.data?.penguji_1?.mahasiswa ?? [];
      const p2 = res.data?.penguji_2?.mahasiswa ?? [];
      const combined = [
        ...p1.map((x) => ({ ...x, id: x.mahasiswa_id, peran: "penguji_1" })),
        ...p2.map((x) => ({ ...x, id: x.mahasiswa_id, peran: "penguji_2" })),
      ];

      setItems(Array.isArray(combined) ? combined : []);
    } catch (e) {
      if (e.name === "CanceledError" || e.code === "ERR_CANCELED") return;
      if (handleAuthError(e, setErr)) return;
      setErr(e?.response?.data?.message || "Gagal memuat data mahasiswa diuji.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, angkatan]);

  // options angkatan
  const angkatanOptions = useMemo(() => {
    const set = new Set(items.map((x) => x.angkatan).filter((v) => v != null));
    return Array.from(set).sort((a, b) => Number(b) - Number(a));
  }, [items]);

  // filter
  const filtered = useMemo(() => {
    const s = searchTerm.trim().toLowerCase();
    return items.filter((x) => {
      const bySearch = s
        ? String(x.nama || "").toLowerCase().includes(s) ||
          String(x.nim || "").toLowerCase().includes(s) ||
          String(x.judul || "").toLowerCase().includes(s)
        : true;
      const byPeran = peran ? x.peran === peran : true;
      const byAngkatan = angkatan ? String(x.angkatan) === String(angkatan) : true;
      return bySearch && byPeran && byAngkatan;
    });
  }, [items, searchTerm, peran, angkatan]);

  // sort
  const sorted = useMemo(() => {
    const arr = [...filtered];
    if (!sortKey) return arr;
    arr.sort((a, b) => {
      let A = a?.[sortKey];
      let B = b?.[sortKey];

      if (sortKey === "tanggal") {
        A = A ? new Date(A).getTime() : 0;
        B = B ? new Date(B).getTime() : 0;
        return sortOrder === "asc" ? A - B : B - A;
      }
      if (typeof A === "number" && typeof B === "number") {
        return sortOrder === "asc" ? A - B : B - A;
      }
      return sortOrder === "asc"
        ? String(A ?? "").localeCompare(String(B ?? ""))
        : String(B ?? "").localeCompare(String(A ?? ""));
    });
    return arr;
  }, [filtered, sortKey, sortOrder]);

  // pagination
  const totalPages = Math.ceil(sorted.length / itemsPerPage) || 1;
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sorted.slice(start, start + itemsPerPage);
  }, [sorted, currentPage, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, peran, angkatan, itemsPerPage]);

  const handleSort = (key) => {
    if (sortKey === key) setSortOrder((p) => (p === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const sortIcon = (key) => {
    if (sortKey !== key) return <FaSort className="ms-1 text-muted" />;
    return sortOrder === "asc" ? <FaSortUp className="ms-1 text-muted" /> : <FaSortDown className="ms-1 text-muted" />;
  };

  const openSidebar = () => window.dispatchEvent(new CustomEvent("sidebar:toggle"));

  const PeranBadge = ({ value }) => {
    const label = value === "penguji_1" ? "Penguji 1" : value === "penguji_2" ? "Penguji 2" : "—";
    const color = value === "penguji_1" ? "info" : value === "penguji_2" ? "secondary" : "light";
    return <span className={`badge rounded-pill text-bg-${color}`}>{label}</span>;
  };

  const TahapBadge = ({ value }) => {
    const v = String(value || "").toLowerCase(); // proposal | hasil | tutup
    const map = { proposal: "warning", hasil: "primary", tutup: "success" };
    const color = map[v] || "light";
    const label =
      v === "proposal" ? "Seminar Proposal" :
      v === "hasil"    ? "Seminar Hasil" :
      v === "tutup"    ? "Seminar Tutup" : "—";
    return <span className={`badge rounded-pill text-bg-${color}`}>{label}</span>;
  };

  return (
    <div className="d-flex">
      <Sidebar />

      <main className="flex-grow-1 with-sidebar">
        <div className="container py-4">
          {/* Header */}
          <div
            className="bg-white rounded shadow d-flex justify-content-between align-items-center px-3 px-sm-4 py-3 mb-4"
            style={{ borderLeft: "5px solid #5f38d0" }}
          >
            <div className="d-flex align-items-center">
              <button
                className="btn btn-link btn-icon d-lg-none me-2"
                onClick={openSidebar}
                aria-label="Buka menu"
                title="Menu"
              >
                <i className="bi bi-list" style={{ fontSize: 26 }} />
              </button>

              <i className="bi bi-clipboard2-check-fill me-2" style={{ fontSize: 28, color: "#5f38d0" }} />
              <h4 className="mb-0 fw-bold text-dark">Mahasiswa Diuji</h4>
            </div>
            <div />
          </div>

          {/* Search & Filters */}
          <div className="bg-white p-4 rounded shadow mb-3">
            <div className="row g-3 align-items-end">
              <div className="col-lg-5">
                <label className="form-label">Pencarian</label>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <FaSearch className="text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Cari nama, NIM, atau judul skripsi…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-lg-3">
                <label className="form-label">Filter Angkatan</label>
                <select className="form-select" value={angkatan} onChange={(e) => setAngkatan(e.target.value)}>
                  <option value="">Semua</option>
                  {angkatanOptions.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              <div className="col-lg-2">
                <label className="form-label d-flex align-items-center gap-2">
                  <FaUserTag /> Peran
                </label>
                <select className="form-select" value={peran} onChange={(e) => setPeran(e.target.value)}>
                  <option value="">Semua</option>
                  <option value="penguji_1">Penguji 1</option>
                  <option value="penguji_2">Penguji 2</option>
                </select>
              </div>

              <div className="col-lg-2">
                <label className="form-label d-flex align-items-center gap-2">
                  <FaCalendarAlt /> Tampilkan
                </label>
                <select
                  className="form-select"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                </select>
              </div>
            </div>
          </div>

          {err && <div className="alert alert-danger">{err}</div>}

          {loading && !err && (
            <div className="card shadow-sm p-4">
              <div className="placeholder-glow">
                {Array.from({ length: 6 }).map((_, i) => (
                  <p key={i}>
                    <span className="placeholder col-2 me-2" />
                    <span className="placeholder col-3 me-2" />
                    <span className="placeholder col-1" />
                  </p>
                ))}
              </div>
            </div>
          )}

          {!loading && !err && (
            <div className="table-container bg-white p-4 rounded shadow">
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="text-white" style={{ backgroundColor: "#4630c2" }}>
                    <tr>
                      <th style={{ width: 70 }}>No</th>
                      <th onClick={() => handleSort("nim")} style={{ cursor: "pointer" }}>
                        NIM {sortIcon("nim")}
                      </th>
                      <th onClick={() => handleSort("nama")} style={{ cursor: "pointer" }}>
                        Nama {sortIcon("nama")}
                      </th>
                      <th onClick={() => handleSort("angkatan")} style={{ cursor: "pointer" }}>
                        Angkatan {sortIcon("angkatan")}
                      </th>
                      <th>Peran</th>
                      <th onClick={() => handleSort("tahap")} style={{ cursor: "pointer" }}>
                        Tahap {sortIcon("tahap")}
                      </th>
                      <th onClick={() => handleSort("judul")} style={{ cursor: "pointer" }}>
                        Judul {sortIcon("judul")}
                      </th>
                      <th onClick={() => handleSort("tanggal")} style={{ cursor: "pointer" }}>
                        Tanggal {sortIcon("tanggal")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center text-muted py-4">
                          Tidak ada mahasiswa yang Anda uji.
                        </td>
                      </tr>
                    ) : (
                      paginated.map((row, i) => (
                        <tr key={`${row.id}-${row.peran}-${i}`}>
                          <td>{(currentPage - 1) * itemsPerPage + i + 1}</td>
                          <td className="fw-semibold">{row.nim}</td>
                          <td>{row.nama}</td>
                          <td>
                            <span className="badge bg-primary bg-opacity-75 rounded-pill">
                              {row.angkatan ?? "-"}
                            </span>
                          </td>
                          <td><PeranBadge value={row.peran} /></td>
                          <td><TahapBadge value={row.tahap} /></td>
                          <td className="text-truncate" style={{ maxWidth: 480 }}>
                            {row.judul || <span className="text-muted">—</span>}
                          </td>
                          <td>{formatDate(row.tanggal)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="d-flex justify-content-between align-items-center mt-3">
                <div className="text-muted small">
                  Menampilkan {(currentPage - 1) * itemsPerPage + 1} -{" "}
                  {Math.min(currentPage * itemsPerPage, sorted.length)} dari {sorted.length} data
                </div>
                <nav>
                  <ul className="pagination mb-0">
                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      >
                        &laquo;
                      </button>
                    </li>
                    {Array.from({ length: totalPages }, (_, idx) => (
                      <li
                        key={idx}
                        className={`page-item ${currentPage === idx + 1 ? "active" : ""}`}
                      >
                        <button className="page-link" onClick={() => setCurrentPage(idx + 1)}>
                          {idx + 1}
                        </button>
                      </li>
                    ))}
                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      >
                        &raquo;
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
