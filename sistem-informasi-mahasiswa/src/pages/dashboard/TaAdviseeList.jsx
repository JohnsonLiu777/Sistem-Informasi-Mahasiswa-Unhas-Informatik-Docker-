import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "../../components/Sidebar";
import {
  FaSearch,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaEye,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";

/* Helper auth error */
const handleAuthError = (e, navigate, logout, setErr) => {
  const status = e?.response?.status;
  const msg = e?.response?.data?.message;
  if (status === 401 || status === 403) {
    setErr(msg || (status === 401 ? "Token tidak sah" : "Akses ditolak"));
    // opsional: logout?.(); navigate("/login");
    return true;
  }
  return false;
};

export default function TaAdviseeList() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [angkatan, setAngkatan] = useState("");

  const [sortKey, setSortKey] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const fetchData = async (signal) => {
    setLoading(true);
    setErr("");
    try {
      const qs = angkatan ? `?angkatan=${encodeURIComponent(angkatan)}` : "";
      const res = await api.get(`/dosen/ta/mahasiswa${qs}`, { headers, signal });
      const data = Array.isArray(res.data?.data) ? res.data.data : [];
      // Samakan shape (id dipakai untuk routing)
      const normalized = data.map((d) => ({
        ...d,
        id: d.id ?? d.mahasiswa_id, // fallback
      }));
      setItems(normalized);
    } catch (e) {
      if (e.name === "CanceledError" || e.code === "ERR_CANCELED") return;
      if (handleAuthError(e, navigate, null, setErr)) return;
      setErr(e?.response?.data?.message || "Gagal memuat data bimbingan TA.");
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

  const angkatanOptions = useMemo(() => {
    const set = new Set(items.map((x) => x.angkatan).filter(Boolean));
    return Array.from(set).sort((a, b) => Number(b) - Number(a));
  }, [items]);

  const filtered = useMemo(() => {
    const s = searchTerm.trim().toLowerCase();
    return items.filter((x) => {
      const bySearch = s
        ? String(x.nama || "").toLowerCase().includes(s) ||
          String(x.nim || "").toLowerCase().includes(s)
        : true;
      const byAngkatan = angkatan ? String(x.angkatan) === String(angkatan) : true;
      return bySearch && byAngkatan;
    });
  }, [items, searchTerm, angkatan]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const arr = [...filtered];
    arr.sort((a, b) => {
      const A = a?.[sortKey];
      const B = b?.[sortKey];
      if (typeof A === "number" && typeof B === "number") {
        return sortOrder === "asc" ? A - B : B - A;
      }
      return sortOrder === "asc"
        ? String(A ?? "").localeCompare(String(B ?? ""))
        : String(B ?? "").localeCompare(String(A ?? ""));
    });
    return arr;
  }, [filtered, sortKey, sortOrder]);

  const totalPages = Math.ceil(sorted.length / itemsPerPage) || 1;
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sorted.slice(start, start + itemsPerPage);
  }, [sorted, currentPage, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, angkatan, itemsPerPage]);

  const handleSort = (key) => {
    if (sortKey === key) setSortOrder((p) => (p === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const sortIcon = (key) => {
    if (sortKey !== key) return <FaSort className="ms-1 text-muted" />;
    return sortOrder === "asc" ? (
      <FaSortUp className="ms-1 text-muted" />
    ) : (
      <FaSortDown className="ms-1 text-muted" />
    );
  };

  const StatusIcon = ({ ok, labelOk = "Ada", labelNo = "Tidak ada" }) =>
    ok ? (
      <span className="d-inline-flex align-items-center" title={labelOk} aria-label={labelOk}>
        <FaCheckCircle className="me-1 text-success" />
        <span className="d-none d-md-inline text-success fw-semibold">Ada</span>
      </span>
    ) : (
      <span className="d-inline-flex align-items-center" title={labelNo} aria-label={labelNo}>
        <FaTimesCircle className="me-1 text-danger" />
        <span className="d-none d-md-inline text-danger fw-semibold">Tidak</span>
      </span>
    );

  const openSidebar = () => window.dispatchEvent(new CustomEvent("sidebar:toggle"));

  return (
    <div className="d-flex">
      <Sidebar />

      <main className="flex-grow-1 with-sidebar">
        <div className="container py-4">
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

              <i className="bi bi-mortarboard-fill me-2" style={{ fontSize: 28, color: "#5f38d0" }} />
              <h4 className="mb-0 fw-bold text-dark">Mahasiswa Bimbingan TA</h4>
            </div>
            <div />
          </div>

          {/* Search & Filter */}
          <div className="bg-white p-4 rounded shadow mb-3">
            <div className="mb-4">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0">
                  <FaSearch className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Cari nama atau NIM mahasiswa..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label">Filter Angkatan</label>
                <select
                  className="form-select"
                  value={angkatan}
                  onChange={(e) => setAngkatan(e.target.value)}
                >
                  <option value="">Semua</option>
                  {angkatanOptions.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-2">
                <label className="form-label">Tampilkan</label>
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
                  <option value ="100">100</option>
                </select>
              </div>

              <div className="col-md-7 d-flex align-items-end justify-content-md-end">
                <div className="text-muted small">
                  {loading ? "🔄 Memuat data…" : `Total: ${sorted.length} data`}
                </div>
              </div>
            </div>
          </div>

          {err && <div className="alert alert-danger">{err}</div>}

          {loading && !err && (
            <div className="table-container bg-white p-4 rounded shadow">
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead className="text-white" style={{ backgroundColor: "#4630c2" }}>
                    <tr>
                      <th style={{ width: 70 }}>No</th>
                      <th>NIM</th><th>Nama</th><th>Angkatan</th>
                      <th>Jumlah MK</th><th>Total SKS</th><th>KP</th><th>Magang</th><th>Skripsi</th><th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 8 }).map((_, i) => (
                      <tr key={i}>
                        {Array.from({ length: 10 }).map((__, j) => (
                          <td key={j}><span className="placeholder col-8" /></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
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
                      <th onClick={() => handleSort("nim")} style={{ cursor: "pointer" }}
                          aria-sort={sortKey === "nim" ? (sortOrder === "asc" ? "ascending" : "descending") : "none"}>
                        NIM {sortIcon("nim")}
                      </th>
                      <th onClick={() => handleSort("nama")} style={{ cursor: "pointer" }}
                          aria-sort={sortKey === "nama" ? (sortOrder === "asc" ? "ascending" : "descending") : "none"}>
                        Nama {sortIcon("nama")}
                      </th>
                      <th onClick={() => handleSort("angkatan")} style={{ cursor: "pointer" }}
                          aria-sort={sortKey === "angkatan" ? (sortOrder === "asc" ? "ascending" : "descending") : "none"}>
                        Angkatan {sortIcon("angkatan")}
                      </th>
                      <th onClick={() => handleSort("jumlah_matakuliah")} style={{ cursor: "pointer" }}
                          aria-sort={sortKey === "jumlah_matakuliah" ? (sortOrder === "asc" ? "ascending" : "descending") : "none"}>
                        Jumlah MK {sortIcon("jumlah_matakuliah")}
                      </th>
                      <th onClick={() => handleSort("total_sks")} style={{ cursor: "pointer" }}
                          aria-sort={sortKey === "total_sks" ? (sortOrder === "asc" ? "ascending" : "descending") : "none"}>
                        Total SKS {sortIcon("total_sks")}
                      </th>
                      <th>KP</th>
                      <th>Magang</th>
                      <th>Skripsi</th>
                      <th className="text-center" style={{ width: 120 }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="text-center text-muted py-4">
                          Tidak ada mahasiswa bimbingan TA.
                        </td>
                      </tr>
                    ) : (
                      paginated.map((mhs, i) => {
                        const skripsiAda = Array.isArray(mhs.tahapan_skripsi) && mhs.tahapan_skripsi.length > 0;
                        return (
                          <tr key={mhs.id}>
                            <td>{(currentPage - 1) * itemsPerPage + i + 1}</td>
                            <td className="fw-semibold">{mhs.nim}</td>
                            <td>{mhs.nama}</td>
                            <td>
                              <span className="badge bg-primary bg-opacity-75 rounded-pill">
                                {mhs.angkatan ?? "-"}
                              </span>
                            </td>
                            <td>{mhs.jumlah_matakuliah ?? 0}</td>
                            <td>{mhs.total_sks ?? 0}</td>
                            <td>
                              {mhs.kp ? (
                                <span className="d-inline-flex align-items-center" title="KP ada">
                                  <FaCheckCircle className="me-1 text-success" />
                                  <span className="d-none d-md-inline text-success fw-semibold">Ada</span>
                                </span>
                              ) : (
                                <span className="d-inline-flex align-items-center" title="KP belum ada">
                                  <FaTimesCircle className="me-1 text-danger" />
                                  <span className="d-none d-md-inline text-danger fw-semibold">Tidak</span>
                                </span>
                              )}
                            </td>
                            <td>
                              {mhs.magang ? (
                                <span className="d-inline-flex align-items-center" title="Magang ada">
                                  <FaCheckCircle className="me-1 text-success" />
                                  <span className="d-none d-md-inline text-success fw-semibold">Ada</span>
                                </span>
                              ) : (
                                <span className="d-inline-flex align-items-center" title="Magang belum ada">
                                  <FaTimesCircle className="me-1 text-danger" />
                                  <span className="d-none d-md-inline text-danger fw-semibold">Tidak</span>
                                </span>
                              )}
                            </td>
                            <td>
                              {skripsiAda ? (
                                <span className="d-inline-flex align-items-center" title="Skripsi ada">
                                  <FaCheckCircle className="me-1 text-success" />
                                  <span className="d-none d-md-inline text-success fw-semibold">Ada</span>
                                </span>
                              ) : (
                                <span className="d-inline-flex align-items-center" title="Skripsi belum ada">
                                  <FaTimesCircle className="me-1 text-danger" />
                                  <span className="d-none d-md-inline text-danger fw-semibold">Tidak</span>
                                </span>
                              )}
                            </td>
                            <td className="text-center">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => navigate(`/ta/${mhs.id}`, { state: { mhs } })}
                                title="Lihat Detail"
                              >
                                <FaEye />
                              </button>
                            </td>
                          </tr>
                        );
                      })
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
                      <button className="page-link" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>
                        &laquo;
                      </button>
                    </li>
                    {Array.from({ length: totalPages }, (_, idx) => (
                      <li key={idx} className={`page-item ${currentPage === idx + 1 ? "active" : ""}`}>
                        <button className="page-link" onClick={() => setCurrentPage(idx + 1)}>
                          {idx + 1}
                        </button>
                      </li>
                    ))}
                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                      <button className="page-link" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}>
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
