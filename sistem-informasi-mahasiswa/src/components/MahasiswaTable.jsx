// src/components/MahasiswaTable.jsx
import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSort,
  FaSortDown,
  FaSortUp,
  FaEye,
  FaTrash,
  FaSearch,
} from "react-icons/fa";

export default function MahasiswaTable({ data, onAskDelete, onRefresh }) {
  const navigate = useNavigate();
  const [sortKey, setSortKey] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [filters, setFilters] = useState({
    angkatan: "",
    status: "",
    tahap_skripsi: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleViewDetail = (id) => {
    navigate(`/mahasiswa/${id}`);
  };

  const angkatanList = useMemo(() => {
    const list = data.map((m) => m.angkatan);
    return [...new Set(list)].sort((a, b) => b - a);
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter((mhs) => {
      const byAngkatan = filters.angkatan
        ? mhs.angkatan == filters.angkatan
        : true;
      const byStatus = filters.status ? mhs.status === filters.status : true;
      const byTahap = filters.tahap_skripsi
        ? mhs.status_skripsi === filters.tahap_skripsi
        : true;
      const bySearch = searchTerm
        ? String(mhs.nama || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
          String(mhs.nim || "").toString().includes(searchTerm)
        : true;
      return byAngkatan && byStatus && byTahap && bySearch;
    });
  }, [data, filters, searchTerm]);

  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      if (!sortKey) return 0;
      const valA = a[sortKey];
      const valB = b[sortKey];

      if (typeof valA === "number") {
        return sortOrder === "asc" ? valA - valB : valB - valA;
      }
      return sortOrder === "asc"
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [filteredData, sortKey, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / itemsPerPage));

  const paginatedData = useMemo(() => {
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, currentPage, itemsPerPage, totalPages]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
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

  const start = sortedData.length ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const end = Math.min(currentPage * itemsPerPage, sortedData.length);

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
      if (currentPage > maxVisible) pages.push("...");

      const start = Math.max(2, currentPage - 2);
      const end = Math.min(totalPages - 1, currentPage + 2);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - (maxVisible - 1)) pages.push("...");
      pages.push(totalPages);
    }

    return pages.map((p, i) =>
      p === "..." ? (
        <li key={`ellipsis-${i}`} className="page-item disabled">
          <span className="page-link">…</span>
        </li>
      ) : (
        <li key={p} className={`page-item ${currentPage === p ? "active" : ""}`}>
          <button className="page-link" onClick={() => setCurrentPage(p)}>
            {p}
          </button>
        </li>
      )
    );
  };

  return (
    <div className="table-container bg-white p-4 rounded shadow">
      {/* Search bar */}
      <div className="mb-4 d-flex gap-2">
        <div className="input-group" style={{ maxWidth: 420 }}>
          <span className="input-group-text bg-white border-end-0">
            <FaSearch className="text-muted" />
          </span>
          <input
            type="text"
            className="form-control border-start-0"
            placeholder="Cari nama atau NIM mahasiswa..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="row mb-3">
        <div className="col-md-3">
          <label className="form-label">Filter Angkatan</label>
          <select
            className="form-select"
            value={filters.angkatan}
            onChange={(e) => {
              setFilters({ ...filters, angkatan: e.target.value });
              setCurrentPage(1);
            }}
          >
            <option value="">Semua</option>
            {angkatanList.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <label className="form-label">Status Mahasiswa</label>
          <select
            className="form-select"
            value={filters.status}
            onChange={(e) => {
              setFilters({ ...filters, status: e.target.value });
              setCurrentPage(1);
            }}
          >
            <option value="">Semua</option>
            <option value="Lulus">Lulus</option>
            <option value="Belum Lulus">Belum Lulus</option>
            <option value="Drop Off">Drop Off</option>
          </select>
        </div>

        <div className="col-md-3">
          <label className="form-label">Tahap Skripsi</label>
          <select
            className="form-select"
            value={filters.tahap_skripsi}
            onChange={(e) => {
              setFilters({ ...filters, tahap_skripsi: e.target.value });
              setCurrentPage(1);
            }}
          >
            <option value="">Semua</option>
            <option value="belum_proposal">Belum Proposal</option>
            <option value="sudah_proposal">Sudah Proposal</option>
            <option value="sudah_hasil">Seminar Hasil</option>
            <option value="sudah_tutup">Seminar Tutup</option>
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
            {[5, 10, 25, 50, 100, 150].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="text-white" style={{ backgroundColor: "#4630c2" }}>
            <tr>
              <th>No</th>
              <th onClick={() => handleSort("nim")} style={{ cursor: "pointer" }}>
                NIM {renderSortIcon("nim")}
              </th>
              <th>Nama</th>
              <th onClick={() => handleSort("angkatan")} style={{ cursor: "pointer" }}>
                Angkatan {renderSortIcon("angkatan")}
              </th>
              <th>Dosen PA</th>
              <th>Status</th>
              <th>Tahap Skripsi</th>
              <th className="text-center">Detail</th>
              <th className="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((mhs, index) => (
              <tr key={mhs.id}>
                <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                <td className="fw-semibold">{mhs.nim}</td>
                <td>{mhs.nama}</td>
                <td>
                  <span className="badge bg-primary bg-opacity-75 rounded-pill">
                    {mhs.angkatan}
                  </span>
                </td>
                <td>{mhs.nama_dosen_pa || "-"}</td>
                <td>
                  <span className={`badge rounded-pill bg-${badgeColor(mhs.status)}`}>
                    {mhs.status}
                  </span>
                </td>
                <td>
                  <span className={`badge-stage ${tahapBadgeClass(mhs.status_skripsi)}`}>
                    {formatTahap(mhs.status_skripsi)}
                  </span>
                </td>
                <td className="text-center">
                  <button
                    className="btn btn-sm btn-outline-primary"
                    aria-label={`Lihat detail ${mhs.nama}`}
                    title="Detail"
                    onClick={() => handleViewDetail(mhs.id)}
                  >
                    <FaEye />
                  </button>
                </td>
                <td className="text-center">
                  <button
                    className="btn btn-sm btn-outline-danger"
                    aria-label={`Hapus ${mhs.nama}`}
                    title="Hapus"
                    onClick={() => onAskDelete?.(mhs)}
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center text-muted py-4">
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
          Menampilkan {sortedData.length ? start : 0} - {sortedData.length ? end : 0} dari {sortedData.length} data
        </div>
        <div>
          <nav>
            <ul className="pagination mb-0">
              <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                >
                  &laquo;
                </button>
              </li>

              {/* ✅ Pagination dinamis dengan ellipsis */}
              {renderPageNumbers()}

              <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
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

function formatTahap(tahap) {
  switch (tahap) {
    case "belum_proposal": return "Belum Proposal";
    case "sudah_proposal": return "Sudah Proposal";
    case "sudah_hasil": return "Seminar Hasil";
    case "sudah_tutup": return "Seminar Tutup";
    default: return "-";
  }
}

function tahapBadgeClass(v) {
  switch (v) {
    case "belum_proposal": return "badge-stage--belum";
    case "sudah_proposal": return "badge-stage--proposal";
    case "sudah_hasil": return "badge-stage--hasil";
    case "sudah_tutup": return "badge-stage--tutup";
    default: return "badge-stage--default";
  }
}

function badgeColor(status) {
  switch (status) {
    case "Lulus": return "success";
    case "Belum Lulus": return "warning";
    case "Drop Off": return "danger";
    default: return "secondary";
  }
}
