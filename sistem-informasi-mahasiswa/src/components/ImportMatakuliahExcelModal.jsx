// src/components/ImportMatakuliahExcelModal.jsx
import { useState, useRef } from "react";
import { Modal, Button, Form, Alert, Spinner, Accordion, Badge } from "react-bootstrap";
import { FaFileExcel } from "react-icons/fa";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// Regex longgar utk mendeteksi "Mahasiswa dengan NIM <xxx> tidak ditemukan"
const NIM_NOT_FOUND_RE = /(Mahasiswa\s+dengan\s+)?NIM\s+([^\s]+)\s+tidak ditemukan/i;

export default function ImportMatakuliahExcelModal({ show, onHide, onAfterImport }) {
  const { token } = useAuth();
  const [excelFile, setExcelFile] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]); // daftar row hasil normalisasi
  const fileRef = useRef(null);

  const resetState = () => {
    setExcelFile(null);
    setIsImporting(false);
    setError("");
    setResults([]);
    if (fileRef.current) fileRef.current.value = null; // kosongkan input file (hilang teks "Choose file")
  };

  // Bangun row sintetis khusus error NIM tidak ditemukan
  const rowFromNIMNotFound = (nim, errMsg) => ({
    nim,
    nama_mahasiswa: "-",
    matakuliah: [
      {
        kode_mk: "-",
        nama_mk: "-",
        status: "Gagal",
        error: errMsg || `NIM ${nim} tidak ditemukan`,
      },
    ],
    __nim_not_found__: true,
    __nim__: nim,
    __row_error_message__: errMsg || `NIM ${nim} tidak ditemukan`,
  });

  // Tandai & rapikan row agar aman dirender
  const finalizeRow = (row) => {
    const safe = { nim: "-", nama_mahasiswa: "-", matakuliah: [], ...row };
    const rowErr = safe.__row_error_message__ || safe.error || "";
    const firstErr = (safe.matakuliah?.[0]?.error) || "";
    const textToScan = rowErr || firstErr || "";

    const m = textToScan ? NIM_NOT_FOUND_RE.exec(textToScan) : null;
    if (m) {
      const nim = m[2] || safe.nim || "-";
      // Pastikan ada 1 baris mk error agar Ringkasan menghitung "Gagal"
      if (!safe.matakuliah || safe.matakuliah.length === 0) {
        safe.matakuliah = [{
          kode_mk: "-",
          nama_mk: "-",
          status: "Gagal",
          error: rowErr || `NIM ${nim} tidak ditemukan`,
        }];
      }
      safe.__nim_not_found__ = true;
      safe.__nim__ = nim;
      safe.__row_error_message__ = rowErr || `NIM ${nim} tidak ditemukan`;
    } else {
      safe.__nim_not_found__ = false;
      safe.__nim__ = safe.nim || "-";
    }
    return safe;
  };

  // Normalisasi payload API (array / objek / error umum) -> array rows yang konsisten
  const normalizeResponse = (payload) => {
    if (Array.isArray(payload)) {
      return payload.map(r => finalizeRow(r));
    }
    if (payload && typeof payload === "object") {
      const errMsg = payload.error || payload.message || "";
      const notFound = NIM_NOT_FOUND_RE.exec(errMsg);
      if (notFound) {
        const nim = notFound[2];
        return [finalizeRow(rowFromNIMNotFound(nim, errMsg))];
      }
      if (payload.nim || payload.nama_mahasiswa || payload.matakuliah) {
        return [finalizeRow(payload)];
      }
      // Fallback error umum (tetap dihitung sebagai gagal 1x)
      return [finalizeRow({
        __row_error_message__: errMsg || "Terjadi kesalahan",
        matakuliah: [{
          kode_mk: "-",
          nama_mk: "-",
          status: "Gagal",
          error: errMsg || "Terjadi kesalahan",
        }],
      })];
    }
    return [];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!excelFile) return;

    setIsImporting(true);
    setError("");
    setResults([]);

    try {
      const formData = new FormData();
      // KEY HARUS "excelFile" (sesuai spesifikasi backend)
      formData.append("excelFile", excelFile);

      const res = await api.post("/mahasiswa/import-matakuliah-excel", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const normalized = normalizeResponse(res.data);
      setResults(normalized);

      // Kosongkan input file setelah selesai import
      setExcelFile(null);
      if (fileRef.current) fileRef.current.value = null;

      if (typeof onAfterImport === "function") onAfterImport(normalized);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || "Gagal mengimpor data.";
      setError(msg);
    } finally {
      setIsImporting(false);
    }
  };

  // Ringkasan: hitung berhasil/gagal. Jika row hanya berisi error tingkat baris, tetap dihitung gagal 1x.
  const countSummary = (list) => {
    let ok = 0, fail = 0;
    list.forEach((row) => {
      if (row.matakuliah && row.matakuliah.length > 0) {
        row.matakuliah.forEach((mk) => {
          if (String(mk.status).toLowerCase() === "berhasil") ok += 1;
          else fail += 1;
        });
      } else if (row.__row_error_message__) {
        fail += 1;
      }
    });
    return { ok, fail };
  };

  const { ok, fail } = countSummary(results);

  return (
    <Modal show={show} onHide={() => { resetState(); onHide(); }} centered backdrop="static" size="lg" scrollable>
      <Modal.Header style={{ backgroundColor: "#5f38d0" }} className="text-white" closeButton>
        <Modal.Title><FaFileExcel className="me-2" /> Update Matakuliah Mahasiswa (Excel)</Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit} className="px-3 pt-3">
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError("")} className="mb-3">
            {error}
          </Alert>
        )}

        {results.length > 0 && (
          <Alert variant="info" dismissible onClose={() => setResults([])} className="mb-3">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <strong>Ringkasan:</strong>
              <Badge bg="success" className="rounded-pill">Berhasil: {ok}</Badge>
              <Badge bg="danger" className="rounded-pill">Gagal: {fail}</Badge>
              <span className="text-muted">— klik tiap baris untuk detail</span>
            </div>
          </Alert>
        )}

        {/* Input file */}
        <Form.Group className="mb-3">
          <Form.Label>Upload File Excel (.xlsx / .xls)</Form.Label>
          <Form.Control
            type="file"
            accept=".xlsx,.xls"
            ref={fileRef}
            onChange={(e) => setExcelFile(e.target.files?.[0] || null)}
            required
          />
          <div className="form-text">
            Input excel untuk mengupdate matakuliah yang sudah dilulusi mahasiswa secara massal (ikuti format Template).
          </div>
        </Form.Group>

        {/* Hasil detail per NIM */}
        {results.length > 0 && (
          <div className="mb-3">
            <Accordion alwaysOpen>
              {results.map((row, idx) => (
                <Accordion.Item eventKey={String(idx)} key={idx}>
                  <Accordion.Header>
                    <div className="d-flex align-items-center gap-2">
                      {row.__nim_not_found__ ? (
                        <span className="fw-semibold">NIM {row.__nim__} tidak ditemukan</span>
                      ) : row.__row_error_message__ && (!row.nim || row.nim === "-") ? (
                        <span className="fw-semibold">{row.__row_error_message__}</span>
                      ) : (
                        <>
                          <span className="fw-semibold">{row.nim || "-"}</span>
                          <span className="text-muted">— {row.nama_mahasiswa || "-"}</span>
                        </>
                      )}
                    </div>
                  </Accordion.Header>
                  <Accordion.Body>
                    <div className="table-responsive">
                      <table className="table table-sm align-middle">
                        <thead>
                          <tr>
                            <th style={{ width: 120 }}>Kode MK</th>
                            <th>Nama MK</th>
                            <th style={{ width: 120 }}>Status</th>
                            <th>Error</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(row.matakuliah || []).map((mk, i) => (
                            <tr key={i}>
                              <td><code>{mk.kode_mk || "-"}</code></td>
                              <td>{mk.nama_mk || "-"}</td>
                              <td>
                                <span className={`badge rounded-pill bg-${String(mk.status).toLowerCase() === "berhasil" ? "success" : "danger"}`}>
                                  {mk.status || "-"}
                                </span>
                              </td>
                              <td className="text-muted">{mk.error || "-"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </div>
        )}

        <Modal.Footer className="d-flex justify-content-between">
          <a
            href="https://docs.google.com/spreadsheets/d/1mahZW48Kc6dBVG0Fxk3PUu-Oghl8AFxz1utWrgDx2Ts/edit?usp=sharing"
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm me-2"
            style={{ backgroundColor: "#217346", color: "#fff", border: "1px solid #217346", display: "inline-flex", alignItems: "center", gap: 6 }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#1e623d"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#217346"; }}
            title="Buka Template Excel"
          >
            📄 Buka Template Excel
          </a>

          <div>
            <Button variant="secondary" className="me-2" onClick={() => { resetState(); onHide(); }} disabled={isImporting}>
              Batal
            </Button>
            <Button type="submit" variant="success" disabled={isImporting || !excelFile}>
              {isImporting ? (<><Spinner animation="border" size="sm" className="me-2" /> Mengimpor…</>) : "Import Sekarang"}
            </Button>
          </div>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
