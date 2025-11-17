// src/components/admin/AdminTable.jsx
import { useState } from "react";
import { Button } from "react-bootstrap";
import { FaEdit, FaTrash, FaEye, FaEyeSlash } from "react-icons/fa";

export default function AdminTable({ data = [], onEdit, onDelete }) {
  // visibility map per row: { [id]: boolean }
  const [showMap, setShowMap] = useState({});

  const toggleShow = (id) => {
    setShowMap((m) => ({ ...m, [id]: !m[id] }));
  };

  const visibleRows = (data || []).filter((a) => a.role !== "super_admin"); // double guard

  return (
    <div className="bg-white rounded shadow p-3">
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th style={{ width: 64 }}>No</th>
              <th>Username</th>
              <th>Role</th>
              <th style={{ width: 160 }} className="text-end">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((a, idx) => {
              const isShown = !!showMap[a.id];
              const masked = a?.password ? "•".repeat(Math.min(a.password.length, 12)) : "—";
              return (
                <tr key={a.id ?? idx}>
                  <td>{idx + 1}</td>

                  <td className="fw-medium">{a.username}</td>

             

                  <td>
                    <span className="badge bg-secondary">{a.role}</span>
                  </td>

                  <td className="text-end">
                    <div className="btn-group">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => onEdit?.(a)}
                        title="Edit akun admin"
                        aria-label={`Edit ${a.username}`}
                        disabled={a.role === "super_admin"}
                      >
                        <FaEdit />
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => onDelete?.(a)}
                        title="Hapus admin"
                        aria-label={`Hapus ${a.username}`}
                        disabled={a.role === "super_admin"}
                      >
                        <FaTrash />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-4">
                  Tidak ada data.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
