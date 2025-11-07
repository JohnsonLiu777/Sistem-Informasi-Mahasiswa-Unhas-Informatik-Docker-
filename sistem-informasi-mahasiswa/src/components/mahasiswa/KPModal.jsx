// src/components/mahasiswa/KPModal.jsx
import { useEffect, useMemo, useState } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import { FaUsers } from "react-icons/fa";

export default function KPModal({
  show,
  onHide,
  mode = "add",               // "add" | "edit"
  studentId,
  initial,                     // optional prefill (lihat KPSection)
  onSubmit,
}) {
  const { token } = useAuth();
  const [form, setForm] = useState({
    tempat_kp: "",
    tgl_mulai: "",
    tgl_selesai: "",
    dosen_pembimbing_kp_id: "",
    nama_supervisor: "",
    matakuliah_id: "",
  });

  // Opsi dropdown
  const [lecturers, setLecturers] = useState([]);
  const [allKpCourses, setAllKpCourses] = useState([]); // seluruh MK KP (tanpa filter)
  const [kpCourses, setKpCourses] = useState([]);       // MK KP ter-filter
  const [kurikulum, setKurikulum] = useState("");       // filter kurikulum

  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  // ====== Fetch opsi dosen & semua MK KP (tanpa filter) ======
  useEffect(() => {
    if (!show) return;
    (async () => {
      setLoading(true);
      setErrMsg("");
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [dosenRes, mkRes] = await Promise.all([
          api.get("/dosen", { headers }),
          // Ambil SEMUA MK kategori KP (id=3) — nanti kita filter di client by "kurikulum"
          api.get("/matakuliah/filter?kategori_id=3", { headers }),
        ]);

        setLecturers(Array.isArray(dosenRes.data) ? dosenRes.data : []);

        const list = Array.isArray(mkRes.data) ? mkRes.data : [];
        const normalized = list.map((x) => ({
          id: x.id,
          nama_mk: x.nama_mk,
          sks: x.sks,
          kurikulum: x.kurikulum,
          kode_mk: x.kode_mk,
        }));
        setAllKpCourses(normalized);
        setKpCourses(normalized); // default: semua
      } catch (e) {
        setLecturers([]);
        setAllKpCourses([]);
        setKpCourses([]);
        setErrMsg(e?.response?.data?.message || "Gagal memuat opsi dosen/mata kuliah.");
      } finally {
        setLoading(false);
      }
    })();
  }, [show, token]);

  // ====== Filter MK berdasarkan kurikulum (client-side) ======
  useEffect(() => {
    if (!show) return;
    if (!kurikulum) {
      setKpCourses(allKpCourses);
    } else {
      setKpCourses(allKpCourses.filter((m) => String(m.kurikulum) === String(kurikulum)));
    }
  }, [kurikulum, allKpCourses, show]);

  // ====== Prefill form dari initial (map nama dosen → id jika perlu) ======
  useEffect(() => {
    if (!show) return;
    const base = {
      tempat_kp: "",
      tgl_mulai: "",
      tgl_selesai: "",
      dosen_pembimbing_kp_id: "",
      nama_supervisor: "",
      matakuliah_id: "",
    };
    const merged = { ...base, ...(initial || {}) };

    // Jika id dosen kosong tapi ada nama → coba cocokkan setelah daftar dosen tersedia
    if (!merged.dosen_pembimbing_kp_id && merged.dosen_pembimbing_kp_nama && lecturers.length) {
      const match = lecturers.find(
        (d) =>
          String(d.nama).trim().toLowerCase() ===
          String(merged.dosen_pembimbing_kp_nama).trim().toLowerCase()
      );
      if (match) merged.dosen_pembimbing_kp_id = String(match.id);
    }

    setForm({
      ...merged,
      dosen_pembimbing_kp_id: merged.dosen_pembimbing_kp_id
        ? String(merged.dosen_pembimbing_kp_id)
        : "",
      matakuliah_id: merged.matakuliah_id ? String(merged.matakuliah_id) : "",
    });
  }, [show, initial, lecturers]);

  // ====== Kurikulum options (unik & terurut desc) ======
  const kurikulumOptions = Array.from(
    new Set(allKpCourses.map((m) => m.kurikulum).filter((v) => v !== null && v !== undefined))
  )
    .sort((a, b) => Number(b) - Number(a));

  // ====== Validasi ======
  const dateInvalid =
    form.tgl_mulai && form.tgl_selesai
      ? new Date(form.tgl_selesai) < new Date(form.tgl_mulai)
      : false;

  const valid = useMemo(() => {
    const {
      tempat_kp,
      tgl_mulai,
      tgl_selesai,
      dosen_pembimbing_kp_id,
      nama_supervisor,
      matakuliah_id,
    } = form;
    if (dateInvalid) return false;
    return (
      tempat_kp &&
      tgl_mulai &&
      tgl_selesai &&
      dosen_pembimbing_kp_id &&
      nama_supervisor &&
      matakuliah_id
    );
  }, [form, dateInvalid]);

  const submit = (e) => {
    e?.preventDefault?.();
    setErrMsg("");
    if (dateInvalid) {
      setErrMsg("Tanggal selesai tidak boleh lebih awal dari tanggal mulai.");
      return;
    }
    if (!valid) return;
    onSubmit?.({
      tempat_kp: form.tempat_kp,
      tgl_mulai: form.tgl_mulai,
      tgl_selesai: form.tgl_selesai,
      dosen_pembimbing_kp_id: Number(form.dosen_pembimbing_kp_id),
      nama_supervisor: form.nama_supervisor,
      matakuliah_id: Number(form.matakuliah_id),
    });
  };

  // ====== Render ======
  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title className="d-flex align-items-center gap-2">
            {/* Ikon bergaya seperti contoh (ikon orang/kelompok di sebelah kiri judul) */}
            <FaUsers size={20} />
            {mode === "add" ? "Tambah Data KP" : "Edit Data KP"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {errMsg && (
            <Alert variant="danger" className="mb-3">
              {errMsg}
            </Alert>
          )}

          {loading ? (
            <div className="text-muted">Memuat opsi…</div>
          ) : (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Tempat KP</Form.Label>
                <Form.Control
                  value={form.tempat_kp}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, tempat_kp: e.target.value }))
                  }
                  required
                />
              </Form.Group>

              <div className="row">
                <Form.Group className="mb-3 col-md-6">
                  <Form.Label>Tanggal Mulai</Form.Label>
                  <Form.Control
                    type="date"
                    value={form.tgl_mulai}
                    onChange={(e) =>
                      setForm((s) => ({ ...s, tgl_mulai: e.target.value }))
                    }
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3 col-md-6">
                  <Form.Label>Tanggal Selesai</Form.Label>
                  <Form.Control
                    type="date"
                    value={form.tgl_selesai}
                    onChange={(e) =>
                      setForm((s) => ({ ...s, tgl_selesai: e.target.value }))
                    }
                    required
                    isInvalid={dateInvalid}
                  />
                  <Form.Control.Feedback type="invalid">
                    Tanggal selesai harus ≥ tanggal mulai.
                  </Form.Control.Feedback>
                </Form.Group>
              </div>

              <Form.Group className="mb-3">
                <Form.Label>Dosen Pembimbing KP</Form.Label>
                <Form.Select
                  value={form.dosen_pembimbing_kp_id}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      dosen_pembimbing_kp_id: e.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Pilih Dosen</option>
                  {lecturers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nama}
                      {d.nip ? ` (${d.nip})` : ""}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Nama Supervisor</Form.Label>
                <Form.Control
                  value={form.nama_supervisor}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      nama_supervisor: e.target.value,
                    }))
                  }
                  required
                />
              </Form.Group>

              {/* ===== Filter Kurikulum ===== */}
              <div className="row g-2 align-items-end">
                <Form.Group className="mb-2 col-md-5">
                  <Form.Label className="small text-muted">Filter Kurikulum</Form.Label>
                  <Form.Select
                    value={kurikulum}
                    onChange={(e) => setKurikulum(e.target.value)}
                  >
                    <option value="">Semua</option>
                    {kurikulumOptions.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-2 col-md-7">
                  <Form.Label>Pilih Mata Kuliah (Kategori KP)</Form.Label>
                  <Form.Select
                    value={form.matakuliah_id}
                    onChange={(e) =>
                      setForm((s) => ({ ...s, matakuliah_id: e.target.value }))
                    }
                    required
                  >
                    <option value="">Pilih MK KP</option>
                    {kpCourses.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.kode_mk ? `${m.kode_mk} — ` : ""}
                        {m.nama_mk} — {m.sks} SKS{" "}
                        {m.kurikulum ? `— Kurikulum ${m.kurikulum}` : ""}
                      </option>
                    ))}
                    {/* Bila sedang edit & item awal tidak ada di filter aktif, tetap tampilkan */}
                    {form.matakuliah_id &&
                      !kpCourses.some((x) => String(x.id) === String(form.matakuliah_id)) && (
                        <option value={form.matakuliah_id}>
                          (Terpilih) MK #{form.matakuliah_id}
                        </option>
                      )}
                  </Form.Select>
                </Form.Group>
              </div>

              <div className="small text-muted">
                List di atas hanya menampilkan matakuliah kategori <strong>Kerja Praktek</strong>.
                Gunakan filter kurikulum untuk mempersempit pilihan.
              </div>
            </>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Batal
          </Button>
          <Button variant="primary" type="submit" disabled={!valid}>
            {mode === "add" ? "Simpan" : "Perbarui"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
