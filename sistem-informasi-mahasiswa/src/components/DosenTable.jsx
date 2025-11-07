// src/components/DosenTable.jsx
import { useMemo, useState } from "react";
import { FaSort, FaSortDown, FaSortUp, FaEye, FaTrash, FaSearch } from "react-icons/fa";

export default function DosenTable({ data, onDetail, onDelete }) {
  const [sortKey, setSortKey] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const filtered = useMemo(() => {
    if (!searchTerm) return data;
    const q = searchTerm.toLowerCase();
    return data.filter(
      (d) =>
        String(d.nama || "").toLowerCase().includes(q) ||
        String(d.nip || "").toString().toLowerCase().includes(q)
    );
  }, [data, searchTerm]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const s = [...filtered].sort((a, b) => {
      const A = a[sortKey], B = b[sortKey];
      if (typeof A === "number") return sortOrder === "asc" ? A - B : B - A;
      return sortOrder === "asc"
        ? String(A).localeCompare(String(B))
        : String(B).localeCompare(String(A));
    });
    return s;
  }, [filtered, sortKey, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const paginated = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return sorted.slice(start, start + itemsPerPage);
  }, [sorted, safePage, itemsPerPage]);

  const handleSort = (key) => {
    if (sortKey === key) setSortOrder((p) => (p === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const renderSortIcon = (key) => {
    if (sortKey !== key) return <FaSort className="ms-1 text-muted" />;
    return sortOrder === "asc" ? (
      <FaSortUp className="ms-1 text-muted" />
    ) : (
      <FaSortDown className="ms-1 text-muted" />
    );
  };

  const start = sorted.length ? (safePage - 1) * itemsPerPage + 1 : 0;
  const end = Math.min(safePage * itemsPerPage, sorted.length);

  return (
    <div className="table-container bg-white p-4 rounded shadow">
      {/* Search + per-page */}
      <div className="mb-4">
        <div className="input-group">
          <span className="input-group-text bg-white border-end-0">
            <FaSearch className="text-muted" />
          </span>
          <input
            type="text"
            className="form-control border-start-0"
            placeholder="Cari nama atau NIP dosen..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Cari dosen"
          />
        </div>

        <div className="col-md-2 mt-4">
          <label className="form-label">Tampilkan</label>
          <select
            className="form-select"
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            aria-label="Jumlah baris per halaman"
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
            <option value="150">150</option>
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="text-white" style={{ backgroundColor: "#4630c2" }}>
            <tr>
              <th>No</th>
              <th onClick={() => handleSort("nip")} style={{ cursor: "pointer" }}>
                NIP {renderSortIcon("nip")}
              </th>
              <th onClick={() => handleSort("nama")} style={{ cursor: "pointer" }}>
                Nama {renderSortIcon("nama")}
              </th>
              <th className="text-center">Detail</th>
              <th className="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((d, idx) => (
              <tr key={d.id}>
                <td>{(safePage - 1) * itemsPerPage + idx + 1}</td>
                <td className="fw-semibold">{d.nip}</td>
                <td>{d.nama}</td>
                <td className="text-center">
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => onDetail?.(d.id)}
                    title="Lihat detail"
                    aria-label={`Lihat detail ${d.nama}`}
                  >
                    <FaEye />
                  </button>
                </td>
                <td className="text-center">
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onDelete?.(d.id)}
                    title="Hapus dosen"
                    aria-label={`Hapus ${d.nama}`}
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
            {paginated.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">
                  Tidak ada data.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="d-flex justify-content-between align-items-center mt-3">
        <div className="text-muted small">
          Menampilkan {start} – {end} dari {sorted.length} data
        </div>
        <div className="d-flex align-items-center gap-2">
          <nav>
            <ul className="pagination mb-0">
              <li className={`page-item ${safePage === 1 ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  &laquo;
                </button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => (
                <li
                  key={i}
                  className={`page-item ${safePage === i + 1 ? "active" : ""}`}
                >
                  <button className="page-link" onClick={() => setCurrentPage(i + 1)}>
                    {i + 1}
                  </button>
                </li>
              ))}
              <li className={`page-item ${safePage === totalPages ? "disabled" : ""}`}>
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
    </div>
  );
}
