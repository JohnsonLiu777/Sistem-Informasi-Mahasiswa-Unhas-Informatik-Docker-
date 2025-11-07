import { useEffect, useRef, useState } from "react";
import {
  Modal,
  Button,
  Form,
  Alert,
  Tabs,
  Tab,
} from "react-bootstrap";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { FaFileExcel } from "react-icons/fa";

export default function MatakuliahFormModal({
  show,
  onHide,
  initial,
  onSuccess,
  onImported, // parent: fetchMatakuliah
}) {
  const { token } = useAuth();

  const isEdit = Boolean(initial?.id);
  const [activeTab, setActiveTab] = useState("manual"); // "manual" | "import"

  // ====== State Manual
  const [form, setForm] = useState({
    kode_mk: "",
    nama_mk: "",
    sks: 0,
    kurikulum: "",
    kategori_id: "",
  });
  const [kategoriOptions, setKategoriOptions] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ====== State Import Excel
  const [excelFile, setExcelFile] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState("");
  const [results, setResults] = useState([]);         // sukses
  const [failedRecords, setFailedRecords] = useState([]); // gagal
  const fileInputRef = useRef(null);

  // ====== Effects
  useEffect(() => {
    if (show) {
      // Prefill form manual
      setForm({
        kode_mk: initial?.kode_mk ?? "",
        nama_mk: initial?.nama_mk ?? "",
        sks: Number(initial?.sks ?? 0),
        kurikulum: initial?.kurikulum ?? "",
        kategori_id: initial?.kategori_id ?? "",
      });
      setError("");

      // Reset tab import
      setActiveTab("manual");
      setExcelFile(null);
      setImportError("");
      setResults([]);
      setFailedRecords([]);
      if (fileInputRef.current) fileInputRef.current.value = null;

      // Ambil daftar kategori
      (async () => {
        try {
          const r = await api.get("/kategori-matakuliah", {
            headers: { Authorization: `Bearer ${token}` },
          });
          setKategoriOptions(Array.isArray(r.data) ? r.data : []);
        } catch {
          setKategoriOptions([]);
        }
      })();
    }
  }, [show, initial, token]);

  // ====== Handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === "sks" ? Number(value) : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (!form.kode_mk || !form.nama_mk || !form.sks || !form.kurikulum || !form.kategori_id) {
        throw new Error("Semua field wajib diisi: kode_mk, nama_mk, sks, kurikulum, kategori_id.");
      }

      if (isEdit) {
        await api.put(`/matakuliah/${initial.id}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        onSuccess?.(form);
      } else {
        const r = await api.post(`/matakuliah`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const saved = r?.data?.data ?? form;
        onSuccess?.(saved);
      }
      onHide?.();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Terjadi kesalahan saat menyimpan data matakuliah.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!excelFile) return;

    setIsImporting(true);
    setImportError("");
    setResults([]);
    setFailedRecords([]);

    try {
      const fd = new FormData();
      // sesuai spesifikasi backend untuk MK: key harus "excelFile"
      fd.append("excelFile", excelFile);

      const res = await api.post("/matakuliah/import-excel", fd, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const ok = res?.data?.results ?? [];
      const bad = res?.data?.failedRecords ?? [];
      setResults(ok);
      setFailedRecords(bad);

      // Trigger refresh SELALU agar yang sukses langsung tampil di tabel
      onImported?.();

      // reset input file
      setExcelFile(null);
      if (fileInputRef.current) fileInputRef.current.value = null;

      // Jika semua sukses → auto close; jika ada gagal → biarkan modal terbuka agar admin bisa review
      if (Array.isArray(bad) && bad.length === 0) {
        onHide?.();
      }
    } catch (err) {
      setImportError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal mengimpor data."
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      backdrop="static"
      size="lg"
      scrollable
    >
      <Modal.Header
        style={{ backgroundColor: "#5f38d0" }}
        className="text-white"
        closeButton
      >
        <Modal.Title>
          {!isEdit ? "Tambah Matakuliah" : "Edit Matakuliah"}
        </Modal.Title>
      </Modal.Header>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="px-3 pt-3"
      >
        {/* ==== TAB: FORM MANUAL ==== */}
        <Tab eventKey="manual" title="Form Manual">
          <Form onSubmit={handleSubmit} className="px-3 pt-3">
            {error && (
              <Alert variant="danger" dismissible onClose={() => setError("")}>
                {error}
              </Alert>
            )}

            <Form.Group className="mb-3">
              <Form.Label>
                Kode MK <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                name="kode_mk"
                value={form.kode_mk}
                onChange={handleChange}
                placeholder="Contoh: KP01"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                Nama MK <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                name="nama_mk"
                value={form.nama_mk}
                onChange={handleChange}
                placeholder="Contoh: Algoritma dan Pemrograman"
                required
              />
            </Form.Group>

            <div className="row">
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>
                    SKS <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    max={10}
                    name="sks"
                    value={form.sks}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>
                    Kurikulum <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="kurikulum"
                    value={form.kurikulum}
                    onChange={handleChange}
                    placeholder="Misal: 2023"
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-4">
                <Form.Group className="mb-3">
                  <Form.Label>
                    Kategori <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    name="kategori_id"
                    value={form.kategori_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="" disabled>
                      Pilih Kategori
                    </option>
                    {kategoriOptions.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.nama_kategori}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Text className="text-muted">
                    Kategori 3/4/5 bersifat tetap.
                  </Form.Text>
                </Form.Group>
              </div>
            </div>

            <Modal.Footer>
              <Button variant="secondary" onClick={onHide} disabled={submitting}>
                Batal
              </Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan"}
              </Button>
            </Modal.Footer>
          </Form>
        </Tab>

        {/* ==== TAB: IMPORT EXCEL (hanya saat tambah baru) ==== */}
        {!isEdit && (
          <Tab
            eventKey="import"
            title={
              <span>
                <FaFileExcel className="me-2" />
                Import Excel
              </span>
            }
          >
            <Form onSubmit={handleImport} className="px-3 pt-4">
              {importError && (
                <Alert
                  variant="danger"
                  dismissible
                  onClose={() => setImportError("")}
                >
                  {importError}
                </Alert>
              )}

              {(results.length > 0 || failedRecords.length > 0) && (
                <Alert
                  variant="info"
                  dismissible
                  onClose={() => {
                    setResults([]);
                    setFailedRecords([]);
                  }}
                >
                  <strong>Hasil Import:</strong>
                  <ul className="mb-0">
                    {results.map((r, i) => (
                      <li key={`ok-${i}`}>
                        {r.kode_mk} — {r.nama_mk} (SKS: {r.sks}
                        {r.kurikulum ? `, Kur: ${r.kurikulum}` : ""}) —{" "}
                        <strong>{r.status}</strong>
                      </li>
                    ))}
                    {failedRecords.map((r, i) => (
                      <li key={`fail-${i}`}>
                        {r.kode_mk ?? "-"} — {r.nama_mk ?? "-"}
                        {r.kurikulum ? ` (Kur: ${r.kurikulum})` : ""} —{" "}
                        <strong>{r.status ?? "Gagal"}</strong>
                        {r.error ? `: ${r.error}` : ""}
                      </li>
                    ))}
                  </ul>
                </Alert>
              )}

              <Alert variant="secondary">
                <div className="mb-2">
                  Unggah file Excel untuk menambahkan matakuliah secara massal.
                </div>
                <div className="small text-muted">
                  <strong>Catatan:</strong> Baris akan gagal jika{" "}
                  <em>Kode MK</em> sudah ada atau field wajib kosong (Kode MK,
                  Nama MK, SKS, Kurikulum).
                </div>
              </Alert>

              <Form.Group className="mb-3">
                <Form.Label>Upload File Excel (.xlsx/.xls)</Form.Label>
                <Form.Control
                  type="file"
                  accept=".xlsx,.xls"
                  ref={fileInputRef}
                  onChange={(e) => setExcelFile(e.target.files?.[0] ?? null)}
                  required
                />
              </Form.Group>

              <Modal.Footer className="d-flex justify-content-between">
                <a
                  href="/Template Upload Massal Matakuliah.xlsx"
                  download
                  className="btn btn-sm me-2"
                  style={{
                    backgroundColor: "#217346",
                    color: "#fff",
                    border: "1px solid #217346",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1e623d";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#217346";
                  }}
                >
                  📄 Download Template Excel
                </a>

                <div>
                  <Button
                    variant="secondary"
                    onClick={onHide}
                    className="me-2"
                    disabled={isImporting}
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    variant="success"
                    disabled={isImporting || !excelFile}
                  >
                    {isImporting ? "Mengimpor..." : "Import Sekarang"}
                  </Button>
                </div>
              </Modal.Footer>
            </Form>
          </Tab>
        )}
      </Tabs>
    </Modal>
  );
}
