// src/pages/mahasiswa/MahasiswaDetail.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

import StudentDetailCard from "../../components/mahasiswa/StudentDetailCard";
import EditMahasiswaModal from "../../components/mahasiswa/EditMahasiswaModal";
import CoursesSection from "../../components/mahasiswa/CoursesSection";
import AddCoursesModal from "../../components/mahasiswa/AddCoursesModal";

// KP & Magang
import KPSection from "../../components/mahasiswa/KPSection";
import MagangSection from "../../components/mahasiswa/MagangSection";

// === Skripsi (BARU)
import SkripsiSection from "../../components/mahasiswa/SkripsiSection";

import { Modal, Button } from "react-bootstrap";
import { FaUserGraduate, FaUserEdit, FaArrowLeft, FaCheckCircle } from "react-icons/fa";

export default function MahasiswaDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState(null);
  const [lecturers, setLecturers] = useState([]);
  const [showEdit, setShowEdit] = useState(false);

  // Add MK modal state
  const [showAddCourses, setShowAddCourses] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState([]);

  // Pop-up sukses tambah MK
  const [successAdd, setSuccessAdd] = useState(null);
  // successAdd: { message, nama, nim, matakuliah:[], warning, items:[{nama_mk, kode_mk, sks, kurikulum}] }

  // Fetch detail + dosen PA options
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const [dosenRes, mhsRes] = await Promise.all([
          api.get("/dosen", { headers: { Authorization: `Bearer ${token}` } }),
          api.get(`/mahasiswa/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setLecturers(Array.isArray(dosenRes.data) ? dosenRes.data : []);
        setStudent(mhsRes.data);
      } catch (err) {
        const code = err?.response?.status;
        if (code === 401) navigate("/");
        else if (code === 403) alert("Token tidak sah / akses ditolak");
        else alert("Gagal memuat detail mahasiswa");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token, navigate]);

  // Save edit → PUT /mahasiswa/{id}
  const handleSave = async (payload) => {
    try {
      await api.put(
        `/mahasiswa/${id}`,
        {
          nim: payload.nim,
          nama: payload.nama,
          tanggal_lahir: payload.tanggal_lahir,
          angkatan: Number(payload.angkatan),
          alamat: payload.alamat,
          no_telp: payload.no_telp,
          no_telp_ortu: payload.no_telp_ortu,
          dosen_pa_id: Number(payload.dosen_pa_id),
          status: payload.status,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const nama_dosen_pa =
        lecturers.find((d) => String(d.id) === String(payload.dosen_pa_id))?.nama || "";

      setStudent((prev) => ({
        ...prev,
        ...payload,
        angkatan: Number(payload.angkatan),
        dosen_pa_id: Number(payload.dosen_pa_id),
        nama_dosen_pa,
      }));

      setShowEdit(false);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        (err?.response?.status === 400
          ? "NIM sudah digunakan, harus unik"
          : "Gagal memperbarui mahasiswa");
      alert(msg);
    }
  };

  // Add MK → POST /mahasiswa/{id}/matakuliah
  const handleAddCourses = async (pickedDetails = []) => {
    if (selectedCourses.length === 0) return;
    try {
      const { data } = await api.post(
        `/mahasiswa/${id}/matakuliah`,
        { matakuliah: selectedCourses.map((mkId) => ({ matakuliah_id: mkId })) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // tutup modal + reset pilihan
      setShowAddCourses(false);
      setSelectedCourses([]);

      // tampilkan modal sukses + refresh tabel
      setSuccessAdd({
        message: data?.message || "Matakuliah berhasil dilulusi",
        nama: data?.nama_mahasiswa,
        nim: data?.nim_mahasiswa,
        matakuliah: Array.isArray(data?.matakuliah) ? data.matakuliah : [],
        warning: data?.warning || "",
        items: pickedDetails || [], // <— untuk badge SKS & Kurikulum
      });

      window.dispatchEvent(new CustomEvent("mhs:mk:refresh", { detail: { id } }));
      window.dispatchEvent(new CustomEvent("mhs:mk:added", { detail: data }));
    } catch (err) {
      alert(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal menambahkan mata kuliah"
      );
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1" style={{ marginLeft: 250 }}>
        <div className="container py-4">
          {/* Header Card */}
          <div
            className="bg-white rounded shadow px-4 py-3 mb-3 d-flex justify-content-between align-items-center"
            style={{ borderLeft: "5px solid #5f38d0" }}
          >
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded"
                style={{
                  width: 44,
                  height: 44,
                  background: "linear-gradient(135deg,#6d4eff,#b1a5ff)",
                  color: "#fff",
                  boxShadow: "0 6px 14px rgba(93,56,208,.25)",
                }}
              >
                <FaUserGraduate size={20} />
              </div>
              <div>
                <h4 className="mb-0 fw-bold text-dark">Detail Mahasiswa</h4>
                <div className="text-muted small">Profil & pembaruan biodata</div>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                className="btn btn-primary"
                onClick={() => setShowEdit(true)}
                disabled={loading || !student}
              >
                <FaUserEdit className="me-1" /> Edit Biodata
              </button>
              <button className="btn btn-secondary" onClick={() => navigate(-1)}>
                <FaArrowLeft className="me-1" /> Kembali
              </button>
            </div>
          </div>

          {loading ? (
            <p className="text-muted">🔄 Memuat data mahasiswa…</p>
          ) : student ? (
            <>
              <StudentDetailCard student={student} />

              {/* Matakuliah lulusan */}
              <CoursesSection studentId={id} onAddCoursesClick={() => setShowAddCourses(true)} />

              {/* KP & Magang */}
              <KPSection studentId={id} />
              <MagangSection studentId={id} />

              {/* === Skripsi (BARU) === */}
              <SkripsiSection studentId={id} />
            </>
          ) : (
            <div className="alert alert-danger">Data mahasiswa tidak ditemukan.</div>
          )}
        </div>
      </div>

      {/* Modal Edit */}
      {showEdit && student && (
        <EditMahasiswaModal
          show={showEdit}
          onHide={() => setShowEdit(false)}
          student={student}
          lecturers={lecturers}
          onSubmit={handleSave}
        />
      )}

      {/* Modal Tambah MK */}
      {showAddCourses && (
        <AddCoursesModal
          show={showAddCourses}
          onHide={() => setShowAddCourses(false)}
          studentId={id}
          selectedCourses={selectedCourses}
          setSelectedCourses={setSelectedCourses}
          onConfirmAdd={handleAddCourses} // akan menerima detail MK yang dipilih
        />
      )}

      {/* Modal Sukses Tambah MK */}
      {successAdd && (
        <Modal show onHide={() => setSuccessAdd(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle className="text-success" /> Matakuliah Ditambahkan
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">
              {successAdd.message || "Matakuliah berhasil dilulusi."}
            </div>

            {(successAdd.nama || successAdd.nim) && (
              <div className="text-muted small mb-3">
                {successAdd.nama && <span className="me-2">Nama: <strong>{successAdd.nama}</strong></span>}
                {successAdd.nim && <span>NIM: <strong>{successAdd.nim}</strong></span>}
              </div>
            )}

            <div className="fw-semibold mb-2">Mata Kuliah:</div>
            {Array.isArray(successAdd.items) && successAdd.items.length > 0 ? (
              <ul className="mb-0">
                {successAdd.items.map((m, i) => (
                  <li key={i} className="mb-2">
                    <div className="d-flex align-items-center flex-wrap gap-2">
                      <span className="me-2">
                        {m.nama_mk}
                        {m.kode_mk ? ` (${m.kode_mk})` : ""}
                      </span>
                      <span className="badge rounded-pill text-bg-primary">
                        {m.sks ?? 0} SKS
                      </span>
                      {m.kurikulum ? (
                        <span className="badge rounded-pill text-bg-success">
                          Kurikulum {m.kurikulum}
                        </span>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="mb-0">
                {(successAdd.matakuliah || []).map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            )}

            {successAdd.warning && (
              <div className="alert alert-warning mt-3 mb-0">{successAdd.warning}</div>
            )}
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="primary" onClick={() => setSuccessAdd(null)}>
              Tutup
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
}
