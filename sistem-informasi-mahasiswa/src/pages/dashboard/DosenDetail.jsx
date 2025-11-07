import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { FaEye, FaEyeSlash, FaArrowLeft, FaUserGraduate, FaGraduationCap, FaUserCheck, FaChalkboardTeacher, FaUserEdit, FaUserCog } from "react-icons/fa";
import DosenEditModal from "../../components/dosen/DosenEditModal";
import DosenStudentTable from "../../components/dosen/DosenStudentsTable"; // pastikan path ini sesuai
import DosenAccountEditModal from "../../components/dosen/DosenAccountEditModal";



// ------- Helpers (bukan hook)
function badgeColor(status) {
  switch (status) {
    case "Lulus": return "success";
    case "Belum Lulus": return "warning";
    case "Drop Off": return "danger";
    default: return "secondary";
  }
}
function tahapBadgeClass(v) {
  switch (v) {
    case "belum_proposal": return "badge-stage--belum";
    case "sudah_proposal": return "badge-stage--proposal";
    case "sudah_hasil":    return "badge-stage--hasil";
    case "sudah_tutup":    return "badge-stage--tutup";
    default:               return "badge-stage--default";
  }
}

function tahapLabel(v) {
  switch (v) {
    case "belum_proposal": return "Belum Proposal";
    case "sudah_proposal": return "Sudah Proposal";
    case "sudah_hasil":    return "Seminar Hasil";
    case "sudah_tutup":    return "Seminar Tutup";
    default:               return "-";
  }
}

const angkatanSet = (arr) =>
  [...new Set((arr || [])
    .map((x) => x?.angkatan)
    .filter((v) => v !== null && v !== undefined)
  )].sort((a, b) => Number(b) - Number(a));

export default function DosenDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  // ---- Semua hooks di atas
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(null);
  const [showPwd, setShowPwd] = useState(false);

  const [filterPA, setFilterPA] = useState("");
  const [filterSkripsi, setFilterSkripsi] = useState("");
  const [filterUji, setFilterUji] = useState("");
  const [showEdit, setShowEdit] = useState(false);
  const [showEditAccount, setShowEditAccount] = useState(false);


  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/dosen/${id}/detail`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDetail(res.data);
      } catch (err) {
        setError(
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Gagal memuat detail dosen."
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);

  // Kolom tabel (pakai useMemo di atas early return)
  const columns = useMemo(() => ([
    { key: "nim", label: "NIM" },
    { key: "nama", label: "Nama" },
    { key: "angkatan", label: "Angkatan", badge: true },
    {
      key: "status",
      label: "Status",
      render: (val) => (
        <span className={`badge rounded-pill bg-${badgeColor(val)}`}>
          {val ?? "-"}
        </span>
      ),
    },
    {
      key: "status_skripsi",
      label: "Tahap Skripsi",
      render: (val) => (
         <span className={`badge-stage ${tahapBadgeClass(val)}`}>
            {tahapLabel(val)}
      </span>
      ),
    },
  ]), []);

  // ---- Baru lakukan early returns
  if (isLoading) {
    return (
      <div className="d-flex">
        <Sidebar />
        <div className="flex-grow-1" style={{ marginLeft: 250 }}>
          <div className="container py-4">
            <p className="text-muted">🔄 Memuat detail dosen…</p>
          </div>
        </div>
      </div>
    );
  }
  if (error || !detail) {
    return (
      <div className="d-flex">
        <Sidebar />
        <div className="flex-grow-1" style={{ marginLeft: 250 }}>
          <div className="container py-4">
            <div className="alert alert-danger">{error || "Data kosong."}</div>
            <button className="btn btn-secondary" onClick={() => navigate(-1)}>
              <FaArrowLeft className="me-1" /> Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { dosen, bimbingan_pa = [], bimbingan_skripsi = [], mahasiswa_diuji = [] } = detail;

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1" style={{ marginLeft: 250 }}>
        <div className="container py-4">
          {/* Header */}
          <div
            className="bg-white rounded shadow px-4 py-3 mb-4 d-flex justify-content-between align-items-center"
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
                <FaChalkboardTeacher size={30} className="text-white" />
              </div>

                
              <div>
                <h4 className="fw-bold mb-1 text-dark">{dosen?.nama || "-"}</h4>
                <div className="d-flex align-items-center mt-1">
                  <span className="text-muted">{dosen?.nip || "-"}</span>
                </div>
              </div>
            </div>

            <div className="d-flex gap-2">
              {/* Tombol Edit */}
              <button className="btn btn-primary" onClick={() => setShowEdit(true)}>
                <FaUserEdit className="me-1" /> Edit Biodata
              </button>

              <button className="btn btn-secondary" onClick={() => navigate(-1)}>
                <FaArrowLeft className="me-1" /> Kembali
              </button>


              <DosenEditModal
                        show={showEdit}
                        onHide={() => setShowEdit(false)}
                        dosen={dosen}
                        onSuccess={(updated) => {
                          // update state supaya data di UI langsung berubah
                          setDetail((prev) => ({ ...prev, dosen: updated }));
                        }}
                      />

            </div>
          </div>

          {/* Akun Dosen */}
          <div className="bg-white rounded shadow px-4 py-3 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0 fw-bold text-primary">Akun Dosen</h6>
              <button className="btn btn-primary btn-sm" onClick={() => setShowEditAccount(true)}>
                <FaUserCog className="me-1" /> Edit Akun
              </button>   
            </div>
            <div className="row g-3">
              <div className="col-md-6">
                <div className="text-muted small">Username</div>
                <div className="fw-semibold">{dosen?.username || "-"}</div>
              </div>
              <div className="col-md-6">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <div className="text-muted small">Password</div>
                    <div className="fw-semibold">
                      {showPwd ? (dosen?.password || "-") : "••••••••"}
                    </div>
                  </div>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => setShowPwd((s) => !s)}
                    title={showPwd ? "Sembunyikan" : "Tampilkan"}
                  >
                    {showPwd ? <><FaEyeSlash className="me-1" /> Hide</> : <><FaEye className="me-1" /> Show</>}
                  </button>
                </div>
              </div>
            </div>

            <DosenAccountEditModal
                  show={showEditAccount}
                  onHide={() => setShowEditAccount(false)}
                  dosen={dosen}
                  onSuccess={({ username, password }) => {
                    // ⬇️ selalu update username & password jika ada
                    setDetail((prev) => ({
                      ...prev,
                      dosen: {
                        ...prev.dosen,
                        ...(username !== undefined ? { username } : {}),
                        ...(password ? { password } : {}), // hanya set kalau ada isinya
                      },
                    }));
                  }}
                />


          </div>

          {/* Tabel PA */}
          <DosenStudentTable
            title={<><FaUserGraduate className="me-2" /> Mahasiswa PA (Pembimbing Akademik)</>}
            columns={columns}
            data={bimbingan_pa}
            angkatanOptions={angkatanSet(bimbingan_pa)}
            angkatanValue={filterPA}
            onAngkatanChange={setFilterPA}
            showDetailButton
          />

          {/* Tabel Bimbingan Skripsi */}
          <DosenStudentTable
            title={<><FaGraduationCap className="me-2" /> Mahasiswa Bimbingan Skripsi</>}
            columns={columns}
            data={bimbingan_skripsi}
            angkatanOptions={angkatanSet(bimbingan_skripsi)}
            angkatanValue={filterSkripsi}
            onAngkatanChange={setFilterSkripsi}
            showDetailButton
          />

          {/* Tabel Diuji */}
          <DosenStudentTable
            title={<><FaUserCheck className="me-2" /> Mahasiswa yang Diuji</>}
            columns={columns}
            data={mahasiswa_diuji}
            angkatanOptions={angkatanSet(mahasiswa_diuji)}
            angkatanValue={filterUji}
            onAngkatanChange={setFilterUji}
            showDetailButton
          />
        </div>
      </div>
    </div>
  );
}
