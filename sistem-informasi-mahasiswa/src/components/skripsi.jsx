import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { formatDate } from "../utils/formatdate";

export default function ThesisSection({ studentId }) {
  const { token } = useAuth();
  const [thesisData, setThesisData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchThesisData = async () => {
      try {
        const res = await api.get(`/skripsi/${studentId}/proposal`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setThesisData(res.data);
      } catch (err) {
        console.error("Failed to load thesis data:", err);
        setError("Gagal memuat data Tugas Akhir");
      } finally {
        setIsLoading(false);
      }
    };

    fetchThesisData();
  }, [studentId, token]);

  if (isLoading) {
    return (
      <div className="bg-white rounded shadow-sm p-4 mb-4">
        <h4 className="fw-bold text-primary mb-4">
          <i className="fas fa-file-alt me-2"></i>Tugas Akhir (Skripsi)
        </h4>
        <p>Memuat data TA...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded shadow-sm p-4 mb-4">
        <h4 className="fw-bold text-primary mb-4">
          <i className="fas fa-file-alt me-2"></i>Tugas Akhir (Skripsi)
        </h4>
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <h4 className="fw-bold text-primary mb-4">
        <i className="fas fa-file-alt me-2"></i>Tugas Akhir (Skripsi)
      </h4>

      {thesisData?.id ? (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead
              className="text-white"
              style={{ backgroundColor: "#4630c2" }}
            >
              <tr>
                <th>Tahap</th>
                <th>Judul</th>
                <th>Tanggal</th>
                <th>Dosen Pembimbing</th>
                <th>Dosen Penguji 1</th>
                <th>Dosen Penguji 2</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{formatThesisStage(thesisData.tahap)}</td>
                <td>{thesisData.judul || "-"}</td>
                <td>{formatDate(thesisData.tanggal)}</td>
                <td>{thesisData.dosen_pembimbing?.nama || "-"}</td>
                <td>{thesisData.dosen_penguji_1?.nama || "-"}</td>
                <td>{thesisData.dosen_penguji_2?.nama || "-"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-center">Mahasiswa belum memiliki data Tugas Akhir</p>
      )}
    </div>
  );
}

// Helper function to format thesis stage
function formatThesisStage(stage) {
  switch (stage) {
    case "belum_proposal":
      return "Belum Proposal";
    case "sudah_proposal":
      return "Sudah Proposal";
    case "sudah_hasil":
      return "Seminar Hasil";
    case "sudah_tutup":
      return "Seminar Tutup";
    default:
      return stage || "-";
  }
}
