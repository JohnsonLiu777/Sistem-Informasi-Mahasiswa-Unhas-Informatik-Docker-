import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/axios";
import { formatDate } from "../utils/formatdate";
import AddMagangModal from "./AddMagangModal.jsx";
import EditMagangModal from "./EditMagangModal.jsx";

export default function InternshipSection({ studentId }) {
  const { token } = useAuth();
  const [internships, setInternships] = useState([]);
  const [kpData, setKpData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentInternship, setCurrentInternship] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Fetch KP data
        try {
          const kpRes = await api.get(`/kp/${studentId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setKpData(kpRes.data);
        } catch (kpErr) {
          // If the error indicates KP data exists (400 or 409), set kpData to indicate KP exists
          if (
            kpErr.response &&
            (kpErr.response.status === 400 || kpErr.response.status === 409)
          ) {
            setKpData({ hasKp: true });
          } else {
            // For other errors (like 404), assume no KP data
            setKpData(null);
          }
        }

        // Fetch internship data
        const magangRes = await api.get(`/magang/${studentId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setInternships(magangRes.data);
      } catch (err) {
        console.error("Failed to load data:", err);
        setError("Gagal memuat data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [studentId, token]);

  const handleAddInternship = async (internshipData) => {
    try {
      const response = await api.post(`/magang/${studentId}`, internshipData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setInternships([...internships, response.data]);
      setShowAddModal(false);
    } catch (err) {
      console.error("Failed to add internship:", err);
      alert("Gagal menambahkan data magang");
    }
  };

  const handleEditInternship = async (internshipData) => {
    try {
      const response = await api.put(
        `/magang/${currentInternship.magang_id}`,
        internshipData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setInternships(
        internships.map((internship) =>
          internship.magang_id === currentInternship.magang_id
            ? response.data
            : internship
        )
      );
      setShowEditModal(false);
    } catch (err) {
      console.error("Failed to update internship:", err);
      alert("Gagal memperbarui data magang");
    }
  };

  const handleEditClick = (internship) => {
    setCurrentInternship(internship);
    setShowEditModal(true);
  };

  const shouldShowAddButton = () => {
    // Show add button only if:
    // 1. There's no KP data (no kp_id and no hasKp flag)
    // 2. AND there are no existing internships
    return !kpData?.kp_id && !kpData?.hasKp && internships.length === 0;
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded shadow-sm p-4 mb-4">
        <h4 className="fw-bold text-primary mb-4">
          <i className="fas fa-briefcase me-2"></i>Magang
        </h4>
        <p>Memuat data magang...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded shadow-sm p-4 mb-4">
        <h4 className="fw-bold text-primary mb-4">
          <i className="fas fa-briefcase me-2"></i>Magang
        </h4>
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded shadow-sm p-4 mb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold text-primary m-0">
          <i className="fas fa-briefcase me-2"></i>Magang
        </h4>
        {shouldShowAddButton() && (
          <button
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            <i className="fas fa-plus me-1"></i> Tambah Magang
          </button>
        )}
      </div>

      {kpData?.kp_id || kpData?.hasKp ? (
        <div className="alert alert-info">
          Mahasiswa sudah memiliki data KP, tidak dapat menambahkan Magang.
        </div>
      ) : internships.length > 0 ? (
        <div className="table-responsive">
          <table className="table table-hover">
            <thead
              className="text-white"
              style={{ backgroundColor: "#4630c2" }}
            >
              <tr>
                <th>Tempat Magang</th>
                <th>Tanggal Mulai</th>
                <th>Tanggal Selesai</th>
                <th>Supervisor</th>
                <th>Mata Kuliah</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {internships.map((internship) => (
                <tr key={internship.magang_id}>
                  <td>{internship.tempat_magang || "-"}</td>
                  <td>{formatDate(internship.tgl_mulai)}</td>
                  <td>{formatDate(internship.tgl_selesai)}</td>
                  <td>{internship.nama_supervisor || "-"}</td>
                  <td>
                    {internship.matakuliah
                      ?.map((mk) => mk.nama_mk)
                      .join(", ") || "-"}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => handleEditClick(internship)}
                    >
                      <i className="fas fa-edit"></i> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-center">Mahasiswa belum memiliki data Magang</p>
      )}

      {/* Add Internship Modal */}
      {showAddModal && (
        <AddMagangModal
          show={showAddModal}
          onHide={() => setShowAddModal(false)}
          onSubmit={handleAddInternship}
          studentId={studentId}
        />
      )}

      {/* Edit Internship Modal */}
      {showEditModal && (
        <EditMagangModal
          show={showEditModal}
          onHide={() => setShowEditModal(false)}
          onSubmit={handleEditInternship}
          initialData={currentInternship}
          studentId={studentId}
        />
      )}
    </div>
  );
}
