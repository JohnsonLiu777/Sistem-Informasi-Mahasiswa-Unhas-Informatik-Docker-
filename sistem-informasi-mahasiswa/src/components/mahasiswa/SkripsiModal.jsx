// src/components/mahasiswa/SkripsiModal.jsx
import { useEffect, useMemo, useState } from "react";
import { Modal, Button, Form, Alert, Spinner } from "react-bootstrap";
import Select from "react-select";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import {
  FaCalendarAlt,
  FaPlusCircle,
  FaInfoCircle,
  FaFilter,
  FaChalkboardTeacher,
  FaUserTie,
} from "react-icons/fa";

/**
 * stage: "proposal" | "hasil" | "tutup"
 * mode : "add" | "edit"
 *
 * Perubahan:
 * - Dropdown Dosen & Matakuliah memakai react-select
 * - Pakai menuPlacement="bottom" + menuPortal agar dropdown tidak naik ke atas dan tidak terpotong modal.
 * - Icon pada label dosen pembimbing & penguji.
 */

const KAT_SEMINAR_HASIL_ID = 4;
const KAT_SKRIPSI_ID = 5;

export default function SkripsiModal({
  show,
  onHide,
  stage = "proposal",
  mode = "add",
  initial = null,
  saving = false,
  onSubmit,
}) {
  const { token } = useAuth();

  const [form, setForm] = useState({
    judul: "",
    tanggal: "",
    dosen_pembimbing_id: "",
    dosen_penguji_1_id: "",
    dosen_penguji_2_id: "",
    matakuliah_id: "", // untuk hasil/tutup
  });

  const [error, setError] = useState("");

  // ===== Remote data
  const [lecturers, setLecturers] = useState([]); // /dosen
  const [mkList, setMkList] = useState([]); // /matakuliah/filter
  const [loadingLect, setLoadingLect] = useState(false);
  const [loadingMK, setLoadingMK] = useState(false);

  // Filter MK (server)
  const [kurikulumFilter, setKurikulumFilter] = useState("");

  // stage -> kebutuhan MK & kategori
  const needMK = stage === "hasil" || stage === "tutup";
  const kategoriId = stage === "hasil" ? KAT_SEMINAR_HASIL_ID : stage === "tutup" ? KAT_SKRIPSI_ID : null;

  // ===== react-select helpers
  const menuPortal = typeof document !== "undefined" ? document.body : null;
  const selectStyles = {
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  };
  const toLecturerOption = (d) => ({
    value: d.id,
    label: `${d.nama}${d.nip ? ` (${d.nip})` : ""}`,
  });
  const toMkOption = (m) => ({
    value: m.id,
    label: `${m.kode_mk ? `${m.kode_mk} — ` : ""}${m.nama_mk}${m.sks ? ` (${m.sks} SKS)` : ""}${m.kurikulum ? ` · ${m.kurikulum}` : ""}`,
  });

  // ===== load lecturers
  useEffect(() => {
    if (!show) return;
    (async () => {
      try {
        setLoadingLect(true);
        const res = await api.get("/dosen", { headers: { Authorization: `Bearer ${token}` } });
        setLecturers(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        console.warn("Gagal memuat dosen:", e?.response?.data || e.message);
        setLecturers([]);
      } finally {
        setLoadingLect(false);
      }
    })();
  }, [show, token]);

  // ===== load matakuliah (hasil/tutup)
  const fetchMK = async () => {
    if (!show || !needMK || !kategoriId) return;
    setLoadingMK(true);
    try {
      const qs = new URLSearchParams();
      qs.append("kategori_id", String(kategoriId));
      if (kurikulumFilter) qs.append("kurikulum", String(kurikulumFilter));
      const url = `/matakuliah/filter${qs.toString() ? `?${qs}` : ""}`;
      const { data } = await api.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setMkList(Array.isArray(data) ? data : []);
    } catch (e) {
      console.warn("Gagal memuat matakuliah:", e?.response?.data || e.message);
      setMkList([]);
    } finally {
      setLoadingMK(false);
    }
  };

  useEffect(() => {
    fetchMK();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, stage, kategoriId, kurikulumFilter, token]);

  // ===== init form (add/edit)
  useEffect(() => {
    if (!show) return;
    if (initial) {
      setForm({
        judul: initial.judul || "",
        tanggal: initial.tanggal || "",
        dosen_pembimbing_id: initial.dosen_pembimbing_id || "",
        dosen_penguji_1_id: initial.dosen_penguji_1_id || "",
        dosen_penguji_2_id: initial.dosen_penguji_2_id || "",
        matakuliah_id: initial.matakuliah_id || "",
      });
      // optional: set kurikulum filter default dari nilai awal yang dikirim
      if (initial.matakuliah_kurikulum) {
        setKurikulumFilter(String(initial.matakuliah_kurikulum));
      }
    } else {
      setForm({
        judul: "",
        tanggal: "",
        dosen_pembimbing_id: "",
        dosen_penguji_1_id: "",
        dosen_penguji_2_id: "",
        matakuliah_id: "",
      });
      setKurikulumFilter("");
    }
    setError("");
  }, [show, initial]);

  // ===== derived
  const lecturerOptions = useMemo(() => lecturers.map(toLecturerOption), [lecturers]);
  const mkOptions = useMemo(() => mkList.map(toMkOption), [mkList]);

  const selectedPembimbing = lecturerOptions.find((o) => String(o.value) === String(form.dosen_pembimbing_id)) || null;
  const selectedPenguji1 = lecturerOptions.find((o) => String(o.value) === String(form.dosen_penguji_1_id)) || null;
  const selectedPenguji2 = lecturerOptions.find((o) => String(o.value) === String(form.dosen_penguji_2_id)) || null;
  const selectedMK = mkOptions.find((o) => String(o.value) === String(form.matakuliah_id)) || null;

  // rules: dosen tidak boleh sama
  const noDupDosen = useMemo(() => {
    const a = String(form.dosen_pembimbing_id || "").trim();
    const b = String(form.dosen_penguji_1_id || "").trim();
    const c = String(form.dosen_penguji_2_id || "").trim();
    if (!a || !b || !c) return true;
    const set = new Set([a, b, c]);
    return set.size === 3;
  }, [form]);

  const requiredOk =
    form.judul && form.tanggal && form.dosen_pembimbing_id && form.dosen_penguji_1_id && form.dosen_penguji_2_id;

  const valid = requiredOk && noDupDosen && (!needMK || String(form.matakuliah_id || "").trim() !== "");

  // ===== submit
  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (!requiredOk) {
      setError("Lengkapi seluruh field yang wajib diisi.");
      return;
    }
    if (!noDupDosen) {
      setError("Dosen pembimbing dan penguji tidak boleh sama / duplikat.");
      return;
    }
    if (needMK && String(form.matakuliah_id || "").trim() === "") {
      setError("Pilih matakuliah yang sesuai tahap ini.");
      return;
    }
    const payload = {
      judul: form.judul,
      tanggal: form.tanggal,
      dosen_pembimbing_id: Number(form.dosen_pembimbing_id),
      dosen_penguji_1_id: Number(form.dosen_penguji_1_id),
      dosen_penguji_2_id: Number(form.dosen_penguji_2_id),
    };
    if (needMK) payload.matakuliah_id = Number(form.matakuliah_id);
    await onSubmit?.(payload);
  };

  // kurikulum options (dari data mkList yang termuat sekarang)
  const kurikulumOptions = useMemo(() => {
    const s = new Set(
      (Array.isArray(mkList) ? mkList : [])
        .map((m) => m?.kurikulum)
        .filter((v) => v !== null && v !== undefined && String(v).trim() !== "")
    );
    return Array.from(s).sort((a, b) => Number(b) - Number(a));
  }, [mkList]);

  return (
    <Modal show={show} onHide={onHide} size="lg" centered backdrop="static">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title className="d-flex align-items-center gap-2">
            <FaUserTie /> {mode === "add" ? "Tambah" : "Edit"} Detail {stage === "proposal" ? "Seminar Proposal" : stage === "hasil" ? "Seminar Hasil" : "Seminar Tutup"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <AlertBanner stage={stage} />

          {error && <Alert variant="danger" className="mb-3">{error}</Alert>}

          <div className="row g-3">
            <div className="col-12">
              <Form.Label className="fw-semibold">Judul</Form.Label>
              <Form.Control
                value={form.judul}
                onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                placeholder="Judul skripsi/seminar"
                required
              />
            </div>

            <div className="col-md-4">
              <Form.Label className="fw-semibold">
                <FaCalendarAlt className="me-1" /> Tanggal
              </Form.Label>
              <Form.Control
                type="date"
                value={form.tanggal}
                onChange={(e) => setForm((f) => ({ ...f, tanggal: e.target.value }))}
                required
              />
            </div>

            {/* Dosen */}
            <div className="col-md-4">
              <Form.Label className="fw-semibold d-flex align-items-center gap-2">
                <FaChalkboardTeacher className="text-primary" /> Dosen Pembimbing
              </Form.Label>
              <Select
                options={lecturerOptions}
                value={selectedPembimbing}
                onChange={(opt) => setForm((f) => ({ ...f, dosen_pembimbing_id: opt?.value ?? "" }))}
                isClearable
                isSearchable
                placeholder="Pilih dosen..."
                menuPlacement="bottom"
                menuPortalTarget={menuPortal}
                styles={selectStyles}
                isDisabled={loadingLect}
              />
            </div>

            <div className="col-md-4">
              <Form.Label className="fw-semibold d-flex align-items-center gap-2">
                <FaUserTie className="text-success" /> Dosen Penguji 1
              </Form.Label>
              <Select
                options={lecturerOptions}
                value={selectedPenguji1}
                onChange={(opt) => setForm((f) => ({ ...f, dosen_penguji_1_id: opt?.value ?? "" }))}
                isClearable
                isSearchable
                placeholder="Pilih dosen..."
                menuPlacement="bottom"
                menuPortalTarget={menuPortal}
                styles={selectStyles}
                isDisabled={loadingLect}
              />
            </div>

            <div className="col-md-4">
              <Form.Label className="fw-semibold d-flex align-items-center gap-2">
                <FaUserTie className="text-danger" /> Dosen Penguji 2
              </Form.Label>
              <Select
                options={lecturerOptions}
                value={selectedPenguji2}
                onChange={(opt) => setForm((f) => ({ ...f, dosen_penguji_2_id: opt?.value ?? "" }))}
                isClearable
                isSearchable
                placeholder="Pilih dosen..."
                menuPlacement="bottom"           
                menuPortalTarget={menuPortal}    
                styles={selectStyles}             
                isDisabled={loadingLect}
              />
            </div>

            {/* MK dropdown + filter kurikulum (khusus hasil/tutup) */}
            {needMK && (
              <>
                <div className="col-md-4">
                  <Form.Label className="fw-semibold d-flex align-items-center gap-2">
                    <FaFilter className="text-muted" /> Kurikulum (opsional)
                  </Form.Label>
                  <Form.Select
                    value={kurikulumFilter}
                    onChange={(e) => setKurikulumFilter(e.target.value)}
                    disabled={loadingMK}
                  >
                    <option value="">Semua kurikulum</option>
                    {kurikulumOptions.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </Form.Select>
                  <div className="form-text">Mengubah ini akan memuat ulang daftar MK.</div>
                </div>

                <div className="col-md-8">
                  <Form.Label className="fw-semibold">
                    Matakuliah {stage === "hasil" ? "(Kategori Seminar Hasil)" : "(Kategori Skripsi)"}
                  </Form.Label>
                  <Select
                    options={mkOptions}
                    value={selectedMK}
                    onChange={(opt) => setForm((f) => ({ ...f, matakuliah_id: opt?.value ?? "" }))}
                    isClearable
                    isSearchable
                    placeholder={loadingMK ? "Memuat…" : "Pilih matakuliah…"}
                    menuPlacement="bottom"
                    menuPortalTarget={menuPortal}
                    styles={selectStyles}
                    isDisabled={loadingMK}
                  />
                </div>
              </>
            )}
          </div>

          <div className="mt-3">
            {!noDupDosen && (
              <Alert variant="warning" className="mb-0">
                <FaInfoCircle className="me-1" />
                Dosen pembimbing dan penguji tidak boleh sama / duplikat.
              </Alert>
            )}
          </div>
        </Modal.Body>

        <Modal.Footer>
          <div className="me-auto small text-muted">
            {loadingLect && <>Memuat dosen… <Spinner size="sm" animation="border" /></>}
            {needMK && loadingMK && <span className="ms-3">Memuat matakuliah… <Spinner size="sm" animation="border" /></span>}
          </div>
          <Button variant="secondary" onClick={onHide} disabled={saving}>
            Tutup
          </Button>
          <Button type="submit" variant="primary" disabled={!valid || saving}>
            <FaPlusCircle className="me-1" />
            {mode === "add" ? "Simpan" : "Perbarui"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

function AlertBanner({ stage }) {
  if (stage === "proposal") {
    return (
      <Alert variant="info" className="mb-3">
        <FaInfoCircle className="me-1" />
        <strong>Seminar Proposal:</strong> hanya bisa diisi satu kali. Dosen pembimbing dan penguji tidak boleh sama.
      </Alert>
    );
  }
  if (stage === "hasil") {
    return (
      <Alert variant="info" className="mb-3">
        <FaInfoCircle className="me-1" />
        <strong>Seminar Hasil:</strong> isi setelah Proposal. Dosen pembimbing ≠ penguji. Pilih MK kategori <em>Seminar Hasil</em> (bisa difilter kurikulum).
      </Alert>
    );
  }
  return (
    <Alert variant="info" className="mb-3">
      <FaInfoCircle className="me-1" />
      <strong>Seminar Tutup:</strong> isi setelah Hasil. Dosen pembimbing ≠ penguji. Pilih MK kategori <em>Skripsi</em> (bisa difilter kurikulum).
    </Alert>
  );
}
