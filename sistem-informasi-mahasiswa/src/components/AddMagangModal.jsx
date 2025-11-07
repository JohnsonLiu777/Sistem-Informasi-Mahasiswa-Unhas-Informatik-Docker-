import { useState, useEffect } from "react";
import { Modal, Form, Button } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function AddMagangModal({ show, onHide, onSubmit, studentId }) {
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    tempat_magang: "",
    tgl_mulai: "",
    tgl_selesai: "",
    nama_supervisor: "",
    matakuliah_ids: [],
  });
  const [availableCourses, setAvailableCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchAvailableCourses = async () => {
      if (!show || !studentId) return;

      try {
        const res = await api.get(
          `/mahasiswa/${studentId}/matakuliah-belum-dilulusi`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setAvailableCourses(res.data.matakuliah || []);
        setIsLoading(false);
      } catch (err) {
        console.error("Failed to load available courses:", err);
        setIsLoading(false);
      }
    };

    fetchAvailableCourses();
  }, [show, studentId, token]);

  const filteredCourses = availableCourses.filter((course) => {
    const searchText =
      `${course.kode_mk} ${course.nama_mk} ${course.nama_kategori}`.toLowerCase();
    return searchText.includes(searchTerm.toLowerCase());
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCourseSelect = (courseId) => {
    setFormData((prev) => ({
      ...prev,
      matakuliah_ids: prev.matakuliah_ids.includes(courseId)
        ? prev.matakuliah_ids.filter((id) => id !== courseId)
        : [...prev.matakuliah_ids, courseId],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Tambah Data Magang</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Tempat Magang</Form.Label>
            <Form.Control
              type="text"
              name="tempat_magang"
              value={formData.tempat_magang}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Tanggal Mulai</Form.Label>
            <Form.Control
              type="date"
              name="tgl_mulai"
              value={formData.tgl_mulai}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Tanggal Selesai</Form.Label>
            <Form.Control
              type="date"
              name="tgl_selesai"
              value={formData.tgl_selesai}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Nama Supervisor</Form.Label>
            <Form.Control
              type="text"
              name="nama_supervisor"
              value={formData.nama_supervisor}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Mata Kuliah</Form.Label>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Cari mata kuliah..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div
              className="border rounded p-2 mb-3"
              style={{ height: "200px", overflowY: "auto" }}
            >
              {isLoading ? (
                <p>Memuat daftar mata kuliah...</p>
              ) : filteredCourses.length > 0 ? (
                filteredCourses.map((course) => (
                  <div
                    key={course.id}
                    className={`p-2 mb-1 rounded ${
                      formData.matakuliah_ids.includes(course.id)
                        ? "bg-primary text-white"
                        : "hover-bg"
                    }`}
                    style={{ cursor: "pointer" }}
                    onClick={() => handleCourseSelect(course.id)}
                  >
                    {course.kode_mk} - {course.nama_mk} ({course.sks} SKS) -{" "}
                    {course.nama_kategori}
                    {course.kurikulum && ` - Kurikulum ${course.kurikulum}`}
                  </div>
                ))
              ) : (
                <p>Tidak ada mata kuliah yang tersedia</p>
              )}
            </div>

            <div className="border rounded p-3">
              <h6>Mata Kuliah yang Dipilih:</h6>
              {formData.matakuliah_ids.length > 0 ? (
                <ul
                  className="list-group mt-2"
                  style={{ maxHeight: "150px", overflowY: "auto" }}
                >
                  {formData.matakuliah_ids.map((courseId) => {
                    const course = availableCourses.find(
                      (c) => c.id === courseId
                    );
                    return course ? (
                      <li
                        key={courseId}
                        className="list-group-item d-flex justify-content-between align-items-center"
                      >
                        {course.kode_mk} - {course.nama_mk}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleCourseSelect(courseId)}
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </li>
                    ) : null;
                  })}
                </ul>
              ) : (
                <p className="text-muted">Belum ada mata kuliah dipilih</p>
              )}
            </div>
          </Form.Group>

          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={onHide}>
              Batal
            </Button>
            <Button variant="primary" type="submit">
              Simpan
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
}
