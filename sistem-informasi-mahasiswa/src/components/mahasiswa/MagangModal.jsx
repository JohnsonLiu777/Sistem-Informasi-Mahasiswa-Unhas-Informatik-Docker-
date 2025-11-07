// src/components/mahasiswa/MagangModal.jsx
import { useEffect, useMemo, useState } from "react";
import { Modal, Button, Form, Alert, Spinner } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import {
  FaUniversity,
  FaCalendarAlt,
  FaFilter,
  FaSearch,
  FaTimes,
  FaPlusCircle,
  FaInfoCircle,
  FaHistory,
  FaTrashAlt,
} from "react-icons/fa";

const HIDE_CATEGORY_IDS = [4, 5]; // Seminar Hasil, Skripsi
const HIDE_CATEGORY_NAMES = new Set(["Seminar Hasil", "Skripsi"]);

// KP definitions
const KP_CATEGORY_ID = 3;
const KP_NAMES = new Set(["Kerja Praktek", "Kerja Praktek I", "Kerja Praktek II"]);

// --- helpers
function ymd(d) {
  if (!d) return "";
  try { return new Date(d).toISOString().slice(0, 10); } catch { return ""; }
}
const isKP = (c) =>
  Number(c?.kategori_id) === KP_CATEGORY_ID ||
  KP_NAMES.has(String(c?.nama_kategori || c?.kategori || "").trim());

// Ambil kode MK dari berbagai kemungkinan field
const getKode = (obj = {}) =>
  obj.kode_mk ?? obj.kode ?? obj.kodeMK ?? obj.kode_matkul ?? obj.code ?? null;

export default function MagangModal({
  show,
  onHide,
  studentId,
  onSubmit,
  initial = null, // { tempat_magang, tgl_mulai, tgl_selesai, nama_supervisor, matakuliah_ids: [], selected_courses?: [] }
  saving = false,
}) {
  const { token } = useAuth();

  // ====== Form state
  const [form, setForm] = useState({
    tempat_magang: "",
    tgl_mulai: "",
    tgl_selesai: "",
    nama_supervisor: "",
    matakuliah_ids: [],
  });

  // Pilihan awal (untuk tombol "Kembalikan ke pilihan awal")
  const [originalSelection, setOriginalSelection] = useState([]);

  // ====== Remote data
  const [courses, setCourses] = useState([]); // daftar tersedia (setelah cleaning/filter)
  const [selectedFallbackMap, setSelectedFallbackMap] = useState(new Map()); // id -> course-like object

  // ====== UI state
  const [loadingInit, setLoadingInit] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [error, setError] = useState("");

  // ====== Filters (server) + search (client)
  const [kategoriOptions, setKategoriOptions] = useState([]);
  const [kategoriId, setKategoriId] = useState("");
  const [kurikulum, setKurikulum] = useState("");
  const [search, setSearch] = useState("");

  // ====== Paging (client)
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  // Status KP mahasiswa (punya KP detail/konversi)
  const [hasKP, setHasKP] = useState(false);
  const [kpInfo, setKpInfo] = useState(null);

  const originalIdSet = useMemo(
    () => new Set(Array.isArray(originalSelection) ? originalSelection : []),
    [originalSelection]
  );

  // === Load kategori + status KP
  useEffect(() => {
    if (!show) return;
    (async () => {
      try {
        setLoadingInit(true);
        setError("");

        const [katRes, kpRes] = await Promise.allSettled([
          api.get("/kategori-matakuliah", { headers: { Authorization: `Bearer ${token}` } }),
          api.get(`/kp/${studentId}`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (katRes.status === "fulfilled") {
          const kats = (Array.isArray(katRes.value.data) ? katRes.value.data : []).filter(
            (k) => !HIDE_CATEGORY_IDS.includes(Number(k.id))
          );
          setKategoriOptions(kats);
        } else setKategoriOptions([]);

        let kp = false;
        if (kpRes.status === "fulfilled") {
          const data = kpRes.value.data;
          if (data?.kp_id) kp = true;
          if (data?.peringatan?.matakuliah?.length) {
            kp = true;
            setKpInfo(data.peringatan);
          }
        }
        setHasKP(kp);
      } catch {
        // ignore
      } finally {
        setLoadingInit(false);
      }
    })();
  }, [show, token, studentId]);

  // === Fetch daftar courses tersedia
  const fetchCourses = async () => {
    if (!show) return;
    setLoadingCourses(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      if (kategoriId) qs.append("kategori_id", kategoriId);
      if (kurikulum) qs.append("kurikulum", kurikulum);

      const url =
        `/mahasiswa/${studentId}/matakuliah-belum-dilulusi/filter` +
        (qs.toString() ? `?${qs}` : "");
      const r = await api.get(url, { headers: { Authorization: `Bearer ${token}` } });

      const list = Array.isArray(r.data?.matakuliah) ? r.data.matakuliah : [];

      // 1) eksklusi kategori tersembunyi
      let cleaned = list.filter((c) => {
        const byId = HIDE_CATEGORY_IDS.includes(Number(c?.kategori_id));
        const byName = HIDE_CATEGORY_NAMES.has(String(c?.nama_kategori || c?.kategori || "").trim());
        return !byId && !byName;
      });

      // 2) **IZINKAN KP saat EDIT** agar bisa mengganti KP lama → jangan sembunyikan KP
      // (pada ADD, juga boleh tampil; pembatasan jumlah KP ada di togglePick & validasi)
      setCourses(cleaned);
    } catch (e) {
      setCourses([]);
      setError(
        e?.response?.data?.error ||
          e?.response?.data?.message ||
          "Gagal memuat daftar mata kuliah."
      );
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    if (!show) return;
    fetchCourses();
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, kategoriId, kurikulum, token, studentId]);

  // === Inisialisasi EDIT / ADD (+ fallback)
  useEffect(() => {
    if (!show) return;
    if (initial) {
      const initIds = Array.isArray(initial.matakuliah_ids) ? initial.matakuliah_ids : [];
      setForm({
        tempat_magang: initial.tempat_magang || "",
        tgl_mulai: initial.tgl_mulai || ymd(new Date()),
        tgl_selesai: initial.tgl_selesai || "",
        nama_supervisor: initial.nama_supervisor || "",
        matakuliah_ids: initIds,
      });
      setOriginalSelection(initIds);

      // Fallback menyimpan field lengkap (kode_mk termasuk alias)
      const fallback = new Map();
      (initial.selected_courses || []).forEach((m) => {
        const id = Number(m.id ?? m.matakuliah_id);
        if (!Number.isNaN(id)) {
          fallback.set(id, {
            id,
            kode_mk: getKode(m),
            nama_mk: m.nama_mk ?? null,
            sks: m.sks ?? null,
            nama_kategori: m.nama_kategori || m.kategori || null,
            kategori: m.kategori || m.nama_kategori || null,
            kategori_id: m.kategori_id ?? null,
            kurikulum: m.kurikulum ?? null,
          });
        }
      });
      setSelectedFallbackMap(fallback);
    } else {
      setForm({
        tempat_magang: "",
        tgl_mulai: ymd(new Date()),
        tgl_selesai: "",
        nama_supervisor: "",
        matakuliah_ids: [],
      });
      setOriginalSelection([]);
      setSelectedFallbackMap(new Map());
    }
    setSearch("");
    setKategoriId("");
    setKurikulum("");
    setError("");
  }, [show, initial]);

  // === Kurikulum options
  const kurikulumOptions = useMemo(() => {
    const s = new Set(
      courses
        .map((c) => c?.kurikulum)
        .filter((v) => v !== null && v !== undefined && String(v).trim() !== "")
    );
    return [...s].sort((a, b) => Number(b) - Number(a));
  }, [courses]);

  // === Debounce search
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  // === Filter client-side by search
  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) =>
      `${getKode(c) ?? ""} ${c.nama_mk ?? ""} ${c.nama_kategori ?? c.kategori ?? ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [courses, debouncedSearch]);

  // === Paging
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const start = (page - 1) * perPage;
  const pageData = filtered.slice(start, start + perPage);

  // === Peta cepat
  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);

  // === Selected rows (MERGE courses ⟂ fallback → kode_mk selalu terisi jika ada di salah satu)
  const selectedRows = useMemo(() => {
    return form.matakuliah_ids.map((id) => {
      const base = courseMap.get(id) || {};
      const fb = selectedFallbackMap.get(id) || {};
      return {
        id,
        kode_mk: getKode(base) ?? getKode(fb) ?? "-",
        nama_mk: base.nama_mk ?? fb.nama_mk ?? `MK #${id}`,
        sks: base.sks ?? fb.sks ?? "-",
        nama_kategori: base.nama_kategori ?? base.kategori ?? fb.nama_kategori ?? fb.kategori ?? "-",
        kategori_id: base.kategori_id ?? fb.kategori_id ?? null,
        kurikulum: base.kurikulum ?? fb.kurikulum ?? "-",
      };
    });
  }, [form.matakuliah_ids, courseMap, selectedFallbackMap]);

  const totalPickedSKS = useMemo(
    () => selectedRows.reduce((acc, c) => acc + Number(c.sks || 0), 0),
    [selectedRows]
  );

  // === togglePick: mengizinkan REPLACE KP (konfirmasi), dan unlist → kembali ke daftar tersedia
  const togglePick = (id) => {
    setForm((prev) => {
      const picked = prev.matakuliah_ids;
      const has = picked.includes(id);

      if (has) {
        // UNSELECT
        const nextIds = picked.filter((x) => x !== id);

        // Jika item tidak ada di daftar tersedia, tambahkan dari fallback agar muncul lagi
        if (!courseMap.has(id)) {
          const fb = selectedFallbackMap.get(id);
          if (fb) {
            setCourses((prevCourses) =>
              prevCourses.some((c) => c.id === id) ? prevCourses : [...prevCourses, fb]
            );
          }
        }
        return { ...prev, matakuliah_ids: nextIds };
      } else {
        // SELECT
        const course = courseMap.get(id) || selectedFallbackMap.get(id);
        const addingKP = course && isKP(course);

        // Hitung KP yang sudah dipilih & cari id KP lama (jika ada)
        let existingKPId = null;
        let currentKPCount = 0;
        for (const mkId of picked) {
          const c = courseMap.get(mkId) || selectedFallbackMap.get(mkId);
          if (c && isKP(c)) {
            currentKPCount += 1;
            existingKPId = mkId;
          }
        }

        // Jika menambah KP ke-2 → tawarkan REPLACE
        if (addingKP && currentKPCount >= 1 && existingKPId !== id) {
          const ok = window.confirm("Anda sudah memilih satu mata kuliah Kerja Praktek. Ganti dengan yang baru?");
          if (!ok) return prev;
          // replace KP lama dengan KP baru
          const withoutOld = picked.filter((x) => x !== existingKPId);
          return { ...prev, matakuliah_ids: [...withoutOld, id] };
        }

        // (Opsional) Jika ingin tetap blok KP baru yang bukan pilihan awal saat sudah punya KP konversi di sistem:
        // if (addingKP && hasKP && !originalIdSet.has(id)) {
        //   alert("Tidak boleh menambah matakuliah KP baru pada pengajuan ini.");
        //   return prev;
        // }

        // Normal add
        return { ...prev, matakuliah_ids: [...picked, id] };
      }
    });
  };
  const isPicked = (id) => form.matakuliah_ids.includes(id);

  // === Validasi tanggal & KP akhir (safety net)
  const isDateOrderValid =
    form.tgl_mulai && form.tgl_selesai
      ? new Date(form.tgl_selesai) >= new Date(form.tgl_mulai)
      : true;

  const kpCountSelected = useMemo(() => {
    return form.matakuliah_ids.reduce((n, id) => {
      const c = courseMap.get(id) || selectedFallbackMap.get(id);
      return n + (c && isKP(c) ? 1 : 0);
    }, 0);
  }, [form.matakuliah_ids, courseMap, selectedFallbackMap]);

  const valid =
    form.tempat_magang &&
    form.tgl_mulai &&
    form.tgl_selesai &&
    isDateOrderValid &&
    form.nama_supervisor &&
    form.matakuliah_ids.length > 0 &&
    kpCountSelected <= 1;

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (!valid) {
      if (kpCountSelected > 1) {
        setError("Tidak boleh memilih lebih dari satu matakuliah kategori Kerja Praktek.");
        return;
      }
      setError("Lengkapi form & pilih minimal satu mata kuliah untuk dikonversi.");
      return;
    }
    setError("");
    await onSubmit?.(form);
  };

  const resetFilters = () => {
    setKategoriId("");
    setKurikulum("");
    setSearch("");
    setPage(1);
  };

  const restoreOriginal = () => {
    setForm((f) => ({ ...f, matakuliah_ids: [...originalSelection] }));
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered backdrop="static">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title className="d-flex align-items-center gap-2">
            <FaUniversity /> {initial ? "Edit" : "Tambah"} Detail Magang
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {error && <Alert variant="danger" className="mb-3">{error}</Alert>}
          {!isDateOrderValid && (
            <Alert variant="warning" className="mb-3">Tanggal selesai harus ≥ tanggal mulai.</Alert>
          )}

          {hasKP && (
            <Alert variant="warning" className="mb-3 d-flex align-items-start gap-2">
              <FaInfoCircle className="mt-1" />
              <div>
                Mahasiswa ini memiliki data/konversi <strong>Kerja Praktek</strong>. Anda dapat
                mengganti pilihan KP dengan memilih KP lain; sistem akan menawarkan <em>replace</em>.
                {kpInfo?.pesan && <div className="mt-2">{kpInfo.pesan}</div>}
              </div>
            </Alert>
          )}

          {/* ====== Form Magang ====== */}
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <Form.Label className="fw-semibold">Tempat Magang</Form.Label>
              <Form.Control
                value={form.tempat_magang}
                onChange={(e) => setForm((f) => ({ ...f, tempat_magang: e.target.value }))}
                placeholder="Perusahaan / Instansi"
                required
              />
            </div>
            <div className="col-md-3">
              <Form.Label className="fw-semibold"><FaCalendarAlt className="me-1" /> Tgl Mulai</Form.Label>
              <Form.Control
                type="date"
                value={form.tgl_mulai}
                onChange={(e) => setForm((f) => ({ ...f, tgl_mulai: e.target.value }))}
                required
              />
            </div>
            <div className="col-md-3">
              <Form.Label className="fw-semibold"><FaCalendarAlt className="me-1" /> Tgl Selesai</Form.Label>
              <Form.Control
                type="date"
                value={form.tgl_selesai}
                onChange={(e) => setForm((f) => ({ ...f, tgl_selesai: e.target.value }))}
                required
              />
            </div>

            <div className="col-md-6">
              <Form.Label className="fw-semibold">Supervisor</Form.Label>
              <Form.Control
                value={form.nama_supervisor}
                onChange={(e) => setForm((f) => ({ ...f, nama_supervisor: e.target.value }))}
                placeholder="Nama supervisor di perusahaan"
                required
              />
            </div>
          </div>

          {/* ====== Dipilih (editable) ====== */}
          {(initial || form.matakuliah_ids.length > 0) && (
            <div className="mb-3 p-3 bg-light border rounded">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <strong>Matakuliah dipilih untuk konversi</strong>
                {initial && originalSelection.length > 0 && (
                  <Button size="sm" variant="outline-secondary" onClick={restoreOriginal}>
                    <FaHistory className="me-1" /> Kembalikan ke pilihan awal
                  </Button>
                )}
              </div>

              {selectedRows.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-sm align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: 40 }}></th>
                        <th>Kode</th>
                        <th>Mata Kuliah</th>
                        <th>SKS</th>
                        <th>Kategori</th>
                        <th>Kurikulum</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedRows.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <Button
                              size="sm"
                              variant="outline-danger"
                              onClick={() => togglePick(c.id)} // UNLIST
                              title="Batalkan pilihan"
                            >
                              <FaTrashAlt />
                            </Button>
                          </td>
                          <td className="fw-semibold">{c.kode_mk || "-"}</td>
                          <td>{c.nama_mk || `MK #${c.id}`}</td>
                          <td><span className="badge bg-success bg-opacity-75 rounded-pill">{c.sks ?? "-"}</span></td>
                          <td><span className="badge bg-secondary bg-opacity-75">{c.nama_kategori || "-"}</span></td>
                          <td>{c.kurikulum ?? "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-muted">Belum ada matakuliah dipilih.</div>
              )}

              <div className="mt-2 small">
                Dipilih: <strong>{form.matakuliah_ids.length}</strong> MK &nbsp;|&nbsp; Total SKS: <strong>{totalPickedSKS}</strong>
              </div>
              {form.matakuliah_ids.length > 0 && (
                <Button
                  variant="link"
                  className="text-danger text-decoration-none p-0 mt-1"
                  onClick={() => setForm((f) => ({ ...f, matakuliah_ids: [] }))}
                >
                  <FaTimes className="me-1" /> Bersihkan semua pilihan
                </Button>
              )}
            </div>
          )}

          {/* ====== Filter + List Tersedia ====== */}
          <div className="row g-3">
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
                      <option key={k.id} value={k.id}>{k.nama_kategori}</option>
                    ))}
                  </Form.Select>
                </div>

                <div className="mb-3">
                  <Form.Label className="small text-muted mb-1">Kurikulum</Form.Label>
                  <Form.Select value={kurikulum} onChange={(e) => setKurikulum(e.target.value)}>
                    <option value="">Semua</option>
                    {kurikulumOptions.map((y) => (
                      <option key={y} value={y}>{y}</option>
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
                      onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    />
                  </div>
                </div>

                <Button variant="outline-secondary" size="sm" onClick={resetFilters}>
                  Reset
                </Button>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="border rounded">
                <div className="d-flex justify-content-between align-items-center p-2 border-bottom">
                  <div className="small text-muted">
                    {loadingCourses ? "Memuat…" : `Menampilkan ${filtered.length} mata kuliah`}
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <Form.Label className="small mb-0 me-1">Tampilkan</Form.Label>
                    <Form.Select
                      size="sm"
                      value={perPage}
                      onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
                      style={{ width: 90 }}
                    >
                      {[5, 10, 25, 50, 100].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </Form.Select>
                  </div>
                </div>

                <div style={{ maxHeight: 360, overflowY: "auto" }}>
                  {loadingCourses ? (
                    <div className="p-3 text-muted">
                      <Spinner animation="border" size="sm" className="me-2" />
                      Memuat daftar mata kuliah…
                    </div>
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
                          <tr key={c.id} className={isPicked(c.id) ? "table-active" : ""}>
                            <td>
                              <Form.Check
                                type="checkbox"
                                checked={isPicked(c.id)}
                                onChange={() => togglePick(c.id)}
                                aria-label={`pilih ${c.nama_mk}`}
                              />
                            </td>
                            <td className="fw-semibold">{getKode(c) || "-"}</td>
                            <td>{c.nama_mk}</td>
                            <td><span className="badge bg-primary bg-opacity-75 rounded-pill">{c.sks}</span></td>
                            <td><span className="badge bg-secondary bg-opacity-75">{c.nama_kategori || c.kategori || "-"}</span></td>
                            <td>{c.kurikulum ?? "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-3 text-muted">Tidak ada mata kuliah yang sesuai.</div>
                  )}
                </div>

                {!loadingCourses && filtered.length > perPage && (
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

              {/* Ringkasan chip */}
              <div className="mt-3 p-3 bg-light rounded border">
                <div className="mb-2">
                  Dipilih: <strong>{form.matakuliah_ids.length}</strong> MK &nbsp;|&nbsp; Total SKS: <strong>{totalPickedSKS}</strong>
                </div>
                {form.matakuliah_ids.length > 0 && (
                  <div className="d-flex flex-wrap gap-2">
                    {form.matakuliah_ids.map((id) => {
                      const base = courseMap.get(id) || {};
                      const fb = selectedFallbackMap.get(id) || {};
                      const label =
                        getKode(base) ?? getKode(fb) ?? base.nama_mk ?? fb.nama_mk ?? `MK #${id}`;
                      return (
                        <span
                          key={id}
                          className="badge rounded-pill text-bg-primary"
                          style={{ cursor: "pointer" }}
                          title="Klik untuk batalkan"
                          onClick={() => togglePick(id)}
                        >
                          {label}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer className="d-flex justify-content-between">
          <div className="d-flex align-items-center gap-2">
            {form.matakuliah_ids.length > 0 ? (
              <>
                <span className="badge bg-primary">Dipilih: {form.matakuliah_ids.length}</span>
                <span className="badge bg-success">Total SKS: {totalPickedSKS}</span>
                <Button
                  variant="link"
                  className="text-danger text-decoration-none p-0"
                  onClick={() => setForm((f) => ({ ...f, matakuliah_ids: [] }))}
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
            <Button variant="secondary" onClick={onHide} disabled={saving}>Tutup</Button>
            <Button
              variant="primary"
              type="submit"
              disabled={!valid || loadingInit || loadingCourses || saving}
            >
              <FaPlusCircle className="me-1" /> {initial ? "Perbarui" : "Simpan & Konversi"}
            </Button>
          </div>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
