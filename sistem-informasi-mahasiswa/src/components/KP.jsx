import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { formatDate } from "../utils/formatdate";

export default function InternshipSection({ studentId }) {
  const { token } = useAuth();
  const [internshipData, setInternshipData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInternshipData = async () => {
      try {
        const res = await api.get(`/kp/${studentId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setInternshipData(res.data);
        setIsLoading(false);
      } catch (err) {
        console.error("Failed to load internship data:", err);
        setIsLoading(false);
      }
    };

    fetchInternshipData();
  }, [studentId, token]);

  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <h4 className="fw-bold text-primary mb-4">
        <i className="fas fa-briefcase me-2"></i>Kerja Praktek
      </h4>

      {isLoading ? (
        <p>Memuat data KP...</p>
      ) : internshipData?.kp_id ? (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead
              className="text-white"
              style={{ backgroundColor: "#4630c2" }}
            >
              <tr>
                <th>Tempat KP</th>
                <th>Tanggal Mulai</th>
                <th>Tanggal Selesai</th>
                <th>Supervisor</th>
                <th>Matakuliah</th>
                <th>Jenis KP</th>
                <th>Tahun/Kurikulum</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{internshipData.tempat_kp || "-"}</td>
                <td>{formatDate(internshipData.tgl_mulai)}</td>
                <td>{formatDate(internshipData.tgl_selesai)}</td>
                <td>{internshipData.nama_supervisor || "-"}</td>
                <td>
                  {internshipData.matakuliah?.nama_mk || "-"} (
                  {internshipData.matakuliah?.sks || "0"} SKS)
                </td>
                <td>{internshipData.matakuliah?.kategori || "-"}</td>
                <td>{internshipData.matakuliah?.kurikulum || "-"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-center">
          Mahasiswa belum memiliki data Kerja Praktek
        </p>
      )}
    </div>
  );
}
