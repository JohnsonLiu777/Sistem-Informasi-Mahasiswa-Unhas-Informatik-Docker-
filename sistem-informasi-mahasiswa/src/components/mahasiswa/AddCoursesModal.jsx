import { useEffect, useMemo, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import { FaSearch, FaFilter, FaPlusCircle, FaTimes, FaBookOpen } from "react-icons/fa";

// Kategori yang TIDAK boleh tampil & tidak boleh ditambahkan (KP tetap disaring di endpoint lain)
const PROHIBITED_CATEGORY_IDS = [3, 4, 5]; // KP, Semhas, Skripsi
const PROHIBITED_CATEGORY_NAMES = new Set(["Kerja Praktek", "Seminar Hasil", "Skripsi"]);

export default function AddCoursesModal({
  show,
  onHide,
  studentId,
  selectedCourses,
  setSelectedCourses,
  onConfirmAdd, // akan dipanggil sambil mengirim detail MK yang dipilih
}) {
  const { token } = useAuth();

  const [availableCourses, setAvailableCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // server-side filters
  const [kategoriOptions, setKategoriOptions] = useState([]);
  const [kategoriId, setKategoriId] = useState("");
  const [kurikulum, setKurikulum] = useState("");

  // client-side search & paging
  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  // ====== Fetch helpers
  const fetchKategoriOptions = async () => {
    try {
      const r = await api.get("/kategori-matakuliah", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(r.data) ? r.data : [];
      // Hilangkan kategori KP, Semhas, Skripsi dari dropdown
      setKategoriOptions(list.filter((k) => !PROHIBITED_CATEGORY_IDS.includes(Number(k.id))));
    } catch {
      setKategoriOptions([]);
    }
  };

  const fetchAvailable = async () => {
    if (!show) return;
    setIsLoading(true);
    try {
      const qs = new URLSearchParams();
      if (kategoriId) qs.append("kategori_id", kategoriId);
      if (kurikulum) qs.append("kurikulum", kurikulum);

      const url =
        `/mahasiswa/${studentId}/matakuliah-belum-dilulusi/filter` +
        (qs.toString() ? `?${qs}` : "");

      const res = await api.get(url, { headers: { Authorization: `Bearer ${token}` } });
      const list = Array.isArray(res.data?.matakuliah) ? res.data.matakuliah : [];

      // Filter-out: kategori terlarang + kurikulum null/empty
      const cleaned = list.filter((c) => {
        const byId = c?.kategori_id && PROHIBITED_CATEGORY_IDS.includes(Number(c.kategori_id));
        const byName = PROHIBITED_CATEGORY_NAMES.has(String(c?.nama_kategori || c?.kategori || "").trim());
        const hasKurikulum = !(c?.kurikulum === null || c?.kurikulum === undefined || String(c.kurikulum).trim() === "");
        return !byId && !byName && hasKurikulum;
      });

      setAvailableCourses(cleaned);
    } catch {
      setAvailableCourses([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!show) return;
    fetchKategoriOptions();
  }, [show]); // eslint-disable-line

  useEffect(() => {
    if (!show) return;
    fetchAvailable();
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, kategoriId, kurikulum]);

  // derive kurikulum options dari data aktif (tanpa null/empty)
  const kurikulumOptions = useMemo(() => {
    const s = new Set(
      availableCourses
        .map((c) => c?.kurikulum)
        .filter((v) => v !== undefined && v !== null && String(v).trim() !== "")
    );
    return [...s].sort((a, b) => Number(b) - Number(a));
  }, [availableCourses]);

  // ====== Client filtering & paging
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return availableCourses;
    return availableCourses.filter((c) =>
      `${c.kode_mk ?? ""} ${c.nama_mk ?? ""} ${c.nama_kategori ?? c.kategori ?? ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [availableCourses, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const start = (page - 1) * perPage;
  const pageData = filtered.slice(start, start + perPage);

  // ====== Selection
  const toggleSelect = (id) => {
    setSelectedCourses((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };
  const isSelected = (id) => selectedCourses.includes(id);

  const selectedTotalSKS = useMemo(() => {
    const map = new Map(availableCourses.map((c) => [c.id, Number(c.sks || 0)]));
    return selectedCourses.reduce((acc, id) => acc + (map.get(id) || 0), 0);
  }, [selectedCourses, availableCourses]);

  const resetFilters = () => {
    setKategoriId("");
    setKurikulum("");
    setSearch("");
    setPage(1);
  };

  // KIRIM DETAIL MK YANG DIPILIH KE PARENT
  const getPickedDetails = () =>
    availableCourses
      .filter((c) => selectedCourses.includes(c.id))
      .map((c) => ({
        id: c.id,
        kode_mk: c.kode_mk,
        nama_mk: c.nama_mk,
        sks: Number(c.sks || 0),
        kurikulum: c.kurikulum ?? null,
      }));

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center gap-2">
          <FaBookOpen /> Tambah Mata Kuliah Dilulusi
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="alert alert-info py-2 mb-3">
          Mata kuliah kategori <strong>Kerja Praktek</strong>, <strong>Seminar Hasil</strong>, dan{" "}
          <strong>Skripsi</strong> tidak dapat ditambahkan melalui form ini.
        </div>

        <div className="row g-3">
          {/* Sidebar Filters */}
          <div className="col-lg-4">
            <div className="border rounded p-3 h-100">
              <div className="d-flex align-items-center gap-2 mb-2">
                <FaFilter className="text-muted" />
                <strong>Filter</strong>
              </div>

              <div className="mb-3">
                <Form.Label className="small text-muted mb-1">Kategori</Form.Label>
                <Form.Select value={kategoriId} onChange={(e) => setKategoriId(e.target.value)}>
                  <option value="">Semua</option>
                  {kategoriOptions.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama_kategori}
                    </option>
                  ))}
                </Form.Select>
              </div>

              <div className="mb-3">
                <Form.Label className="small text-muted mb-1">Kurikulum</Form.Label>
                <Form.Select value={kurikulum} onChange={(e) => setKurikulum(e.target.value)}>
                  <option value="">Semua</option>
                  {kurikulumOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </Form.Select>
              </div>

              <div className="mb-3">
                <Form.Label className="small text-muted mb-1">Cari</Form.Label>
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <FaSearch className="text-muted" />
                  </span>
                  <input
                    className="form-control border-start-0"
                    placeholder="Nama / Kode / Kategori…"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                  />
                </div>
              </div>

              <div className="d-flex gap-2">
                <Button variant="outline-secondary" size="sm" onClick={resetFilters}>
                  Reset
                </Button>
              </div>
            </div>
          </div>

          {/* List */}
          <div className="col-lg-8">
            <div className="border rounded">
              <div className="d-flex justify-content-between align-items-center p-2 border-bottom">
                <div className="small text-muted">
                  {isLoading ? "Memuat…" : `Menampilkan ${filtered.length} mata kuliah`}
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Form.Label className="small mb-0 me-1">Tampilkan</Form.Label>
                  <Form.Select
                    size="sm"
                    value={perPage}
                    onChange={(e) => {
                      setPerPage(Number(e.target.value));
                      setPage(1);
                    }}
                    style={{ width: 90 }}
                  >
                    {[5, 10, 25, 50, 100].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </div>

              <div style={{ maxHeight: 360, overflowY: "auto" }}>
                {isLoading ? (
                  <div className="p-3 text-muted">Memuat daftar mata kuliah…</div>
                ) : pageData.length > 0 ? (
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light" style={{ position: "sticky", top: 0, zIndex: 1 }}>
                      <tr>
                        <th style={{ width: 48 }}></th>
                        <th>Kode</th>
                        <th>Mata Kuliah</th>
                        <th>SKS</th>
                        <th>Kategori</th>
                        <th>Kurikulum</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageData.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <Form.Check
                              type="checkbox"
                              checked={isSelected(c.id)}
                              onChange={() => toggleSelect(c.id)}
                              aria-label={`pilih ${c.nama_mk}`}
                            />
                          </td>
                          <td className="fw-semibold">{c.kode_mk || "-"}</td>
                          <td>{c.nama_mk}</td>
                          <td>
                            <span className="badge bg-primary bg-opacity-75 rounded-pill">{c.sks}</span>
                          </td>
                          <td>
                            <span className="badge bg-secondary bg-opacity-75">
                              {c.nama_kategori || c.kategori || "-"}
                            </span>
                          </td>
                          <td>{c.kurikulum}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-3 text-muted">Tidak ada mata kuliah yang sesuai.</div>
                )}
              </div>

              {/* Pagination */}
              {!isLoading && filtered.length > perPage && (
                <div className="d-flex justify-content-between align-items-center p-2 border-top">
                  <div className="small text-muted">
                    Menampilkan {start + 1} – {Math.min(start + perPage, filtered.length)} dari {filtered.length}
                  </div>
                  <nav>
                    <ul className="pagination pagination-sm mb-0">
                      <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
                        <button className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))}>
                          &laquo;
                        </button>
                      </li>
                      {Array.from({ length: totalPages }, (_, i) => (
                        <li key={i} className={`page-item ${page === i + 1 ? "active" : ""}`}>
                          <button className="page-link" onClick={() => setPage(i + 1)}>
                            {i + 1}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
                        <button className="page-link" onClick={() => setPage((p) => p + 1)}>
                          &raquo;
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer className="d-flex justify-content-between">
        <div className="d-flex align-items-center gap-2">
          {selectedCourses.length > 0 ? (
            <>
              <span className="badge bg-primary">Dipilih: {selectedCourses.length}</span>
              <span className="badge bg-success">Total SKS: {selectedTotalSKS}</span>
              <Button
                variant="link"
                className="text-danger text-decoration-none p-0"
                onClick={() => setSelectedCourses([])}
              >
                <FaTimes className="me-1" />
                Bersihkan pilihan
              </Button>
            </>
          ) : (
            <span className="text-muted small">Belum ada mata kuliah dipilih</span>
          )}
        </div>

        <div className="d-flex gap-2">
          <Button variant="secondary" onClick={onHide}>
            Tutup
          </Button>
          <Button
            variant="primary"
            disabled={selectedCourses.length === 0}
            onClick={() => onConfirmAdd(getPickedDetails())}
          >
            <FaPlusCircle className="me-1" /> Tambahkan
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
}
