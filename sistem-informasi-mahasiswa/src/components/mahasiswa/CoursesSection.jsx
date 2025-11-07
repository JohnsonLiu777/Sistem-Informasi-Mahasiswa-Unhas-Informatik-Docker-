// src/components/mahasiswa/CoursesSection.jsx
import { useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import { FaPlus, FaTrash, FaTags, FaCheckCircle } from "react-icons/fa";

export default function CoursesSection({ studentId, onAddCoursesClick }) {
  const { token } = useAuth();
  const [courses, setCourses] = useState([]);
  const [totalSks, setTotalSks] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modal notifikasi (dipakai untuk hasil HAPUS MK saja)
  const [success, setSuccess] = useState(null);
  // success = { title, message, detail?: string[] }

  // Konfirmasi hapus
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, nama_mk, sks }
  const [deleting, setDeleting] = useState(false);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/mahasiswa/${studentId}/matakuliah`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = res.data?.matakuliah || [];
      setCourses(list);
      setTotalSks(Number(res.data?.total_sks || 0));
    } catch (err) {
      console.error("Failed to load courses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();

    // Listener untuk refresh manual dari luar
    const refreshHandler = (e) => {
      if (String(e.detail?.id) === String(studentId)) fetchCourses();
    };
    window.addEventListener("mhs:mk:refresh", refreshHandler);

    // == PERBAIKAN UTAMA ==
    // Saat MK ditambahkan (dipublish oleh parent), JANGAN buka modal sukses di sini;
    // cukup refresh tabel agar tidak dobel modal dengan MahasiswaDetail.jsx.
    const addedHandler = () => {
      fetchCourses();
    };
    window.addEventListener("mhs:mk:added", addedHandler);

    return () => {
      window.removeEventListener("mhs:mk:refresh", refreshHandler);
      window.removeEventListener("mhs:mk:added", addedHandler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, token]);

  // Buka modal konfirmasi saat klik hapus
  const askDeleteCourse = (course) => {
    setDeleteTarget({
      id: course.matakuliah_id,
      nama_mk: course.nama_mk,
      sks: Number(course.sks || 0),
    });
  };

  // Konfirmasi hapus → call API & update state
  const confirmDeleteCourse = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    // Optimistic UI: simpan snapshot
    const prev = courses;
    const toRemoveId = deleteTarget.id;

    setCourses((list) => list.filter((c) => c.matakuliah_id !== toRemoveId));
    setTotalSks((t) => t - Number(deleteTarget.sks || 0));

    try {
      await api.delete(`/mahasiswa/${studentId}/matakuliah/${toRemoveId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Modal sukses HAPUS
      setSuccess({
        title: "Matakuliah Dihapus",
        message: "Berhasil menghapus matakuliah dari mahasiswa.",
        detail: [deleteTarget.nama_mk].filter(Boolean),
      });

      setDeleteTarget(null);
    } catch (err) {
      // Rollback
      setCourses(prev);
      setTotalSks((t) => t + Number(deleteTarget.sks || 0));

      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Gagal menghapus mata kuliah";

      setSuccess({
        title: "Gagal Menghapus",
        message: msg,
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    if (!deleting) setDeleteTarget(null);
  };

  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4 mt-4" >
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold text-primary m-0">
          <FaTags className="me-2" />
          Mata Kuliah Dilulusi
        </h4>
        <button className="btn btn-primary" onClick={onAddCoursesClick}>
          <FaPlus className="me-1" /> Tambah Mata Kuliah
        </button>
      </div>

      {loading ? (
        <p className="text-muted">Memuat data mata kuliah…</p>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="text-white" style={{ backgroundColor: "#4630c2" }}>
                <tr>
                  <th>No</th>
                  <th>Kode MK</th>
                  <th>Mata Kuliah</th>
                  <th>SKS</th>
                  <th>Kategori</th>
                  <th>Kurikulum</th>
                  <th>Konversi</th>
                  <th className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? (
                  courses.map((c, idx) => (
                    <tr key={c.matakuliah_id}>
                      <td>{idx + 1}</td>
                      <td>{c.kode_mk || "-"}</td>
                      <td>{c.nama_mk || "-"}</td>
                      <td>{c.sks ?? "-"}</td>
                      <td>{c.kategori || c.nama_kategori || "-"}</td>
                      <td>{c.kurikulum ?? "-"}</td>
                      <td>
                        {c.konversi ? (
                          <span className="badge bg-warning text-dark">
                            {c.konversi}
                          </span>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Batalkan kelulusan matakuliah"
                          onClick={() => askDeleteCourse(c)}
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center text-muted">
                      Tidak ada data mata kuliah.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="fw-bold text-end mt-3">Total SKS: {totalSks}</div>
        </>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <Modal show onHide={cancelDelete} centered>
          <Modal.Header closeButton>
            <Modal.Title>Hapus Matakuliah</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Yakin ingin menghapus{" "}
            <strong>{deleteTarget?.nama_mk || `ID ${deleteTarget?.id}`}</strong>{" "}
            dari daftar kelulusan?
            <br />
            <small className="text-muted">Tindakan ini akan mengurangi total SKS.</small>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={cancelDelete} disabled={deleting}>
              Batal
            </Button>
            <Button variant="danger" onClick={confirmDeleteCourse} disabled={deleting}>
              {deleting ? "Menghapus..." : "Hapus"}
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Modal Notifikasi (hasil hapus / error) */}
      {success && (
        <Modal show onHide={() => setSuccess(null)} centered>
          <Modal.Header closeButton className="border-0">
            <Modal.Title className="d-flex align-items-center gap-2">
              <FaCheckCircle
                className={success.title === "Gagal Menghapus" ? "text-danger" : "text-success"}
              />
              {success.title || "Notifikasi"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="mb-2">{success.message}</div>
            {Array.isArray(success.detail) && success.detail.length > 0 && (
              <>
                <div className="fw-semibold mb-2">Detail:</div>
                <ul className="mb-0">
                  {success.detail.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </>
            )}
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="primary" onClick={() => setSuccess(null)}>
              Tutup
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
}
