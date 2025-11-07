// src/components/MahasiswaFormModal.jsx
import { useState, useEffect, useRef } from "react";
import {
  Modal,
  Button,
  Form,
  Spinner,
  Tab,
  Tabs,
  Alert,
} from "react-bootstrap";
import Select from "react-select";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { FaUserPlus, FaFileExcel } from "react-icons/fa";

export default function MahasiswaFormModal({ show, onHide, onSuccess }) {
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
  });

  const [dosenList, setDosenList] = useState([]);
  const [isLoadingDosen, setLoadingDosen] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState("manual");
  const [excelFile, setExcelFile] = useState(null);
  const [importResults, setImportResults] = useState([]);
  const [importError, setImportError] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (show) {
      fetchDosen();
      setImportResults([]);
      setImportError("");
      setExcelFile(null);
      if (fileInputRef.current) fileInputRef.current.value = null;
    }
  }, [show]);

  const fetchDosen = async () => {
    setLoadingDosen(true);
    try {
      const res = await api.get("/dosen", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDosenList(Array.isArray(res.data) ? res.data : []);
    } catch {
      setDosenList([]);
    } finally {
      setLoadingDosen(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const numericNames = new Set(["angkatan", "dosen_pa_id"]);
    setForm((prev) => ({
      ...prev,
      [name]: numericNames.has(name) ? (value === "" ? "" : Number(value)) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        ...form,
        angkatan: form.angkatan === "" ? "" : Number(form.angkatan),
        dosen_pa_id: form.dosen_pa_id === "" ? "" : Number(form.dosen_pa_id),
      };

      const res = await api.post("/mahasiswa", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      onSuccess?.(res.data?.data);
      onHide?.();

      // reset form
      setForm({
        nim: "",
        nama: "",
        tanggal_lahir: "",
        angkatan: "",
        alamat: "",
        no_telp: "",
        no_telp_ortu: "",
        dosen_pa_id: "",
      });
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Terjadi kesalahan saat menambahkan mahasiswa."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!excelFile) return;
    setIsImporting(true);
    setImportResults([]);
    setImportError("");
    try {
      const formData = new FormData();
      formData.append("file", excelFile);
      const res = await api.post("/mahasiswa/import-excel", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setImportResults(res.data.results || []);
      setExcelFile(null);
      if (fileInputRef.current) fileInputRef.current.value = null;
    } catch (err) {
      setImportError(err?.response?.data?.error || "Gagal mengimpor data.");
    } finally {
      setIsImporting(false);
    }
  };

  const currentYear = new Date().getFullYear();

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
          <FaUserPlus className="me-2" /> Tambah Mahasiswa
        </Modal.Title>
      </Modal.Header>

      <Tabs activeKey={activeTab} onSelect={setActiveTab} className="px-3 pt-3">
        {/* ========== FORM MANUAL ==================================== */}
        <Tab eventKey="manual" title="Form Manual">
          <Form onSubmit={handleSubmit} className="px-3 pt-3">
            {error && <Alert variant="danger">{error}</Alert>}

            <fieldset disabled={isSubmitting}>
              <div className="row">
                {/* ====== kolom form mahasiswa manual ====== */}
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>
                      NIM <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      name="nim"
                      value={form.nim}
                      onChange={handleChange}
                      required
                      autoFocus
                      placeholder="Contoh: D121211044"
                    />
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>
                      Nama Lengkap <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="text"
                      name="nama"
                      value={form.nama}
                      onChange={handleChange}
                      required
                      placeholder="Contoh: Jacob Hilmawan"
                    />
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>
                      Tanggal Lahir <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="date"
                      name="tanggal_lahir"
                      value={form.tanggal_lahir}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>
                      Angkatan <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Control
                      type="number"
                      name="angkatan"
                      value={form.angkatan}
                      onChange={handleChange}
                      required
                      min={2000}
                      max={currentYear + 1}
                      placeholder={`Contoh: ${currentYear}`}
                    />
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Nomor Telepon</Form.Label>
                    <Form.Control
                      type="tel"
                      name="no_telp"
                      value={form.no_telp}
                      onChange={handleChange}
                      placeholder="Contoh: 0812-3456-7890"
                      pattern="^[0-9+\-() ]{10,20}$"
                    />
                    <Form.Text className="text-muted">
                      10–20 digit/karakter angka dan simbol umum.
                    </Form.Text>
                  </Form.Group>
                </div>

                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Nomor Telepon Orang Tua</Form.Label>
                    <Form.Control
                      type="tel"
                      name="no_telp_ortu"
                      value={form.no_telp_ortu}
                      onChange={handleChange}
                      placeholder="Contoh: 0812-xxxx-xxxx"
                      pattern="^[0-9+\-() ]{10,20}$"
                    />
                    <Form.Text className="text-muted">
                      Opsional, 10–20 digit/karakter angka dan simbol umum.
                    </Form.Text>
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

                <div className="col-md-12">
                  <Form.Group className="mb-3">
                    <Form.Label>
                      Dosen PA <span className="text-danger">*</span>
                    </Form.Label>

                    {isLoadingDosen ? (
                      <div className="form-control text-muted d-flex align-items-center">
                        <Spinner animation="border" size="sm" className="me-2" />
                        Memuat dosen...
                      </div>
                    ) : (
                      <Select
                        options={dosenList.map((dosen) => ({
                          value: dosen.id,
                          label: `${dosen.nama} (${dosen.nip})`,
                        }))}
                        value={
                          dosenList.find((d) => d.id === Number(form.dosen_pa_id))
                            ? {
                                value: Number(form.dosen_pa_id),
                                label:
                                  `${dosenList.find((d) => d.id === Number(form.dosen_pa_id))?.nama}` +
                                  ` (${dosenList.find((d) => d.id === Number(form.dosen_pa_id))?.nip})`,
                              }
                            : null
                        }
                        onChange={(selected) =>
                          setForm((prev) => ({
                            ...prev,
                            dosen_pa_id: selected ? Number(selected.value) : "",
                          }))
                        }
                        placeholder={
                          dosenList.length
                            ? "Pilih Dosen PA"
                            : "Memuat daftar dosen..."
                        }
                        isClearable
                        isDisabled={!dosenList.length || isLoadingDosen || isSubmitting}
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                        menuPlacement="auto"
                        styles={{
                          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                        }}
                      />
                    )}
                  </Form.Group>
                </div>
              </div>
            </fieldset>

            <Modal.Footer>
              <Button variant="secondary" onClick={onHide} disabled={isSubmitting}>
                Batal
              </Button>
              <Button variant="primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan"
                )}
              </Button>
            </Modal.Footer>
          </Form>
        </Tab>

        {/* ========== IMPORT EXCEL ==================================== */}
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

            {/* 🔧 HASIL IMPORT: dengan scrollable area */}
            {importResults.length > 0 && (
              <Alert
                variant="info"
                dismissible
                onClose={() => setImportResults([])}
                className="position-relative"
                style={{
                  maxHeight: "300px",
                  overflowY: "auto",
                  backgroundColor: "#d9f5f9",
                  paddingRight: "1rem",
                }}
              >
                <strong>Hasil Import:</strong>
                <ul
                  className="mb-0 mt-2"
                  style={{ listStyle: "disc", paddingLeft: "1.5rem" }}
                >
                  {importResults.map((res, i) => (
                    <li
                      key={i}
                      style={{
                        color: res.status
                          ?.toLowerCase()
                          .includes("gagal")
                          ? "#b02a37"
                          : "#055160",
                        fontWeight: 500,
                      }}
                    >
                      {res.nim ? `NIM ${res.nim}` : "Baris Tidak Valid"} —{" "}
                      <strong>{res.status}</strong>{" "}
                      {res.error && `: ${res.error}`}
                    </li>
                  ))}
                </ul>
              </Alert>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Upload File Excel (.xlsx)</Form.Label>
              <Form.Control
                type="file"
                accept=".xlsx,.xls"
                ref={fileInputRef}
                onChange={(e) => setExcelFile(e.target.files[0])}
                required
              />
            </Form.Group>

            <Modal.Footer className="d-flex justify-content-between">
              <a
                href="/format Upload Mahasiswa Excel.xlsx"
                download
                className="btn btn-sm me-2"
                style={{
                  backgroundColor: "#217346",
                  color: "#fff",
                  border: "1px solid #217346",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = "#1e623d";
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = "#217346";
                }}
              >
                📄 Download Template Excel
              </a>

              <div>
                <Button
                  variant="secondary"
                  onClick={onHide}
                  disabled={isImporting}
                  className="me-2"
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
      </Tabs>
    </Modal>
  );
}
