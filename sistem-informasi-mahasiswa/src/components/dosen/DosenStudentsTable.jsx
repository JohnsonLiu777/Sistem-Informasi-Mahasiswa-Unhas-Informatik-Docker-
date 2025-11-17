import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSort, FaSortUp, FaSortDown, FaEye } from "react-icons/fa";

export default function DosenStudentTable({
  title,               // ReactNode dengan ikon
  columns,             // [{key,label,badge?,render?}]
  data,
  angkatanOptions = [],
  angkatanValue,
  onAngkatanChange,
  showDetailButton = true,
}) {
  const navigate = useNavigate();

  // ---- Hooks SELALU di top-level
  const [sortKey, setSortKey] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Filter tambahan
  const [statusValue, setStatusValue] = useState("");
  const [tahapValue, setTahapValue] = useState("");

  // Filtering
  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return (data || []).filter((m) => {
      const matchSearch =
        !s
          ? true
          : String(m?.nim ?? "").toLowerCase().includes(s) ||
            String(m?.nama ?? "").toLowerCase().includes(s);

      const matchAngkatan = angkatanValue
        ? String(m?.angkatan) === String(angkatanValue)
        : true;

      const matchStatus = statusValue ? m?.status === statusValue : true;

      const matchTahap = tahapValue
        ? m?.status_skripsi === tahapValue
        : true;

      return matchSearch && matchAngkatan && matchStatus && matchTahap;
    });
  }, [data, search, angkatanValue, statusValue, tahapValue]);

  // Sorting
  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const A = a?.[sortKey], B = b?.[sortKey];
      if (typeof A === "number" && typeof B === "number")
        return sortOrder === "asc" ? A - B : B - A;
      return sortOrder === "asc"
        ? String(A ?? "").localeCompare(String(B ?? ""))
        : String(B ?? "").localeCompare(String(A ?? ""));
    });
  }, [filtered, sortKey, sortOrder]);

  // Pagination
  const start = (page - 1) * perPage;
  const paginated = sorted.slice(start, start + perPage);
  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));

  const sortIcon = (key) =>
    sortKey !== key ? <FaSort className="ms-1 text-muted" /> :
    sortOrder === "asc" ? <FaSortUp className="ms-1 text-muted" /> : <FaSortDown className="ms-1 text-muted" />;

    // === Pagination generator dengan ellipsis ===
const renderPageNumbers = () => {
  const pages = [];
  const maxVisible = 5;

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    pages.push(1);
    if (page > maxVisible) pages.push("...");

    const start = Math.max(2, page - 2);
    const end = Math.min(totalPages - 1, page + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (page < totalPages - (maxVisible - 1)) pages.push("...");
    pages.push(totalPages);
  }

  return pages.map((p, i) =>
    p === "..." ? (
      <li key={`ellipsis-${i}`} className="page-item disabled">
        <span className="page-link">…</span>
      </li>
    ) : (
      <li key={p} className={`page-item ${page === p ? "active" : ""}`}>
        <button className="page-link" onClick={() => setPage(p)}>
          {p}
        </button>
      </li>
    )
  );
};

  return (
    <div className="bg-white rounded shadow p-4 mb-4">
      <div className="d-flex flex-wrap gap-2 align-items-end mb-3">
        <h5 className="mb-0 fw-bold">{title}</h5>

        <div className="ms-auto d-flex gap-2 flex-wrap">
          {/* Filter Angkatan */}
          <div>
            <label className="form-label mb-1 small">Filter Angkatan</label>
            <select
              className="form-select"
              value={angkatanValue}
              onChange={(e) => { onAngkatanChange?.(e.target.value); setPage(1); }}
            >
              <option value="">Semua</option>
              {angkatanOptions.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Filter Status */}
          <div>
            <label className="form-label mb-1 small">Status Mahasiswa</label>
            <select
              className="form-select"
              value={statusValue}
              onChange={(e) => { setStatusValue(e.target.value); setPage(1); }}
            >
              <option value="">Semua</option>
              <option value="Lulus">Lulus</option>
              <option value="Belum Lulus">Belum Lulus</option>
              <option value="Drop Off">Drop Off</option>
            </select>
          </div>

          {/* Filter Tahap Skripsi */}
          <div>
            <label className="form-label mb-1 small">Tahap Skripsi</label>
            <select
              className="form-select"
              value={tahapValue}
              onChange={(e) => { setTahapValue(e.target.value); setPage(1); }}
            >
              <option value="">Semua</option>
              <option value="belum_proposal">Belum Proposal</option>
              <option value="sudah_proposal">Sudah Proposal</option>
              <option value="sudah_hasil">Seminar Hasil</option>
              <option value="sudah_tutup">Seminar Tutup</option>
            </select>
          </div>

          {/* Search */}
          <div>
            <label className="form-label mb-1 small">Cari</label>
            <input
              className="form-control"
              placeholder="Nama atau NIM…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          {/* Per Page */}
          <div>
            <label className="form-label mb-1 small">Tampilkan</label>
            <select
              className="form-select"
              value={perPage}
              onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            >
              {[5, 10, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="text-white" style={{ backgroundColor: "#4630c2" }}>
            <tr>
              <th>No</th>
              {columns.map((c) => (
                <th key={c.key} style={{ cursor: "pointer" }} onClick={() => {
                  if (c.key === sortKey) setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
                  else { setSortKey(c.key); setSortOrder("asc"); }
                }}>
                  {c.label} {sortIcon(c.key)}
                </th>
              ))}
              {showDetailButton && <th className="text-center" style={{ width: 90 }}>Detail</th>}
            </tr>
          </thead>
          <tbody>
            {paginated.map((row, idx) => (
              <tr key={row.id || `${row.nim}-${idx}`}>
                <td>{start + idx + 1}</td>
                {columns.map((c) => {
                  const val = row[c.key];
                  if (c.render) return <td key={c.key}>{c.render(val, row)}</td>;
                  if (c.badge)
                    return (
                      <td key={c.key}>
                        <span className="badge bg-primary bg-opacity-75 rounded-pill">{val ?? "-"}</span>
                      </td>
                    );
                  return <td key={c.key}>{val ?? "-"}</td>;
                })}
                {showDetailButton && (
                  <td className="text-center">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => navigate(`/mahasiswa/${row.id}`)}
                      title="Lihat Detail Mahasiswa"
                    >
                      <FaEye />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {paginated.length === 0 && (
              <tr>
                <td colSpan={columns.length + (showDetailButton ? 2 : 1)} className="text-center text-muted">
                  Tidak ada data.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="d-flex justify-content-between align-items-center">
        <div className="small text-muted">
          Menampilkan {sorted.length === 0 ? 0 : start + 1} – {Math.min(start + perPage, sorted.length)} dari {sorted.length} data
        </div>
        <nav>
          <ul className="pagination mb-0">
            <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))}>&laquo;</button>
            </li>
           <ul className="pagination mb-0">

             
              {/* Halaman dengan ellipsis */}
              {renderPageNumbers()}

            

            </ul>

            <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage((p) => p + 1)}>&raquo;</button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
