// src/components/mahasiswa/EditMahasiswaModal.jsx
import { useEffect, useState } from "react";
import { Modal, Button, Form, Spinner, Alert } from "react-bootstrap";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function EditMahasiswaModal({ show, onHide, student, onSubmit }) {
  const { token } = useAuth();

  const [form, setForm] = useState({
    nim: "",
    nama: "",
    tanggal_lahir: "",
    angkatan: "",
    alamat: "",
    no_telp: "",
    no_telp_ortu: "",
    dosen_pa_id: "",
    status: student?.status ?? "",
  });

  const [lecturers, setLecturers] = useState([]);
  const [loadingLecturers, setLoadingLecturers] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!show) return;
    // prefill dari props student (TIDAK DIUBAH)
    setForm({
      nim: student?.nim ?? "",
      nama: student?.nama ?? "",
      tanggal_lahir: (student?.tanggal_lahir || "").substring(0, 10),
      angkatan: student?.angkatan ?? "",
      alamat: student?.alamat ?? "",
      no_telp: student?.no_telp ?? "",
      no_telp_ortu: student?.no_telp_ortu ?? "",
      dosen_pa_id: student?.dosen_pa_id ?? student?.dosen_pa?.id ?? "",
      status: student?.status ?? "",
    });

    // fetch dosen (TIDAK DIUBAH)
    const fetchLecturers = async () => {
      setLoadingLecturers(true);
      try {
        const res = await api.get("/dosen", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLecturers(Array.isArray(res.data) ? res.data : []);
      } catch {
        setLecturers([]);
      } finally {
        setLoadingLecturers(false);
      }
    };
    fetchLecturers();
  }, [show, student, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      // bentuk payload seperti semula (TIDAK DIUBAH)
      const payload = {
        ...form,
        angkatan: form.angkatan === "" ? "" : Number(form.angkatan),
        dosen_pa_id: form.dosen_pa_id === "" ? "" : Number(form.dosen_pa_id),
      };

      // panggil handler submit milik parent (TIDAK DIUBAH)
      await onSubmit?.(payload);

      // TUTUP MODAL seperti biasanya (TIDAK DIUBAH)
      onHide?.();

      // === SATU TAMBAHAN KECIL: trigger event agar StudentDetailCard menampilkan notifikasi ===
      window.dispatchEvent(
        new CustomEvent("mhs:student:edited", {
          detail: {
            title: "Mahasiswa Diperbarui",
            message: "Data mahasiswa berhasil disimpan.",
          },
        })
      );
      // === END TAMBAHAN ===
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal menyimpan perubahan."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>Edit Data Mahasiswa</Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>NIM</Form.Label>
                <Form.Control
                  type="text"
                  name="nim"
                  value={form.nim}
                  onChange={handleChange}
                  placeholder="Contoh: D121211044"
                  required
                />
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Nama</Form.Label>
                <Form.Control
                  type="text"
                  name="nama"
                  value={form.nama}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Tanggal Lahir</Form.Label>
                <Form.Control
                  type="date"
                  name="tanggal_lahir"
                  value={form.tanggal_lahir}
                  onChange={handleChange}
                />
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Angkatan</Form.Label>
                <Form.Control
                  type="number"
                  name="angkatan"
                  value={form.angkatan}
                  onChange={handleChange}
                  placeholder="Contoh: 2023"
                />
              </Form.Group>
            </div>

            <div className="col-md-12">
              <Form.Group className="mb-3">
                <Form.Label>Alamat</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="alamat"
                  value={form.alamat}
                  onChange={handleChange}
                  placeholder="Contoh: Jl. Merdeka No. 45"
                />
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Nomor Telepon</Form.Label>
                <Form.Control
                  type="text"
                  name="no_telp"
                  value={form.no_telp}
                  onChange={handleChange}
                  placeholder="0812-3456-7890"
                />
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Nomor Orangtua/Wali</Form.Label>
                <Form.Control
                  type="text"
                  name="no_telp_ortu"
                  value={form.no_telp_ortu}
                  onChange={handleChange}
                  placeholder="0812-xxxx-xxxx"
                />
              </Form.Group>
            </div>

            <div className="col-md-12">
              <Form.Group className="mb-3">
                <Form.Label>Dosen PA</Form.Label>
                {loadingLecturers ? (
                  <div className="form-control d-flex align-items-center">
                    <Spinner size="sm" animation="border" className="me-2" />
                    Memuat daftar dosen...
                  </div>
                ) : (
                  <Form.Select
                    name="dosen_pa_id"
                    value={form.dosen_pa_id}
                    onChange={handleChange}
                  >
                    <option value="">
                      {lecturers?.length ? "-- Pilih Dosen PA --" : "Tidak ada data dosen"}
                    </option>
                    {lecturers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nip} — {d.nama}
                      </option>
                    ))}
                  </Form.Select>
                )}
              </Form.Group>
            </div>

            <div className="col-md-12">
              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="">-- Pilih Status --</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Cuti">Cuti</option>
                  <option value="Drop Off">Drop Off</option>
                  <option value="Lulus">Lulus</option>
                </Form.Select>
              </Form.Group>
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide} disabled={submitting}>
            Batal
          </Button>
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Menyimpan...
              </>
            ) : (
              "Simpan Perubahan"
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
