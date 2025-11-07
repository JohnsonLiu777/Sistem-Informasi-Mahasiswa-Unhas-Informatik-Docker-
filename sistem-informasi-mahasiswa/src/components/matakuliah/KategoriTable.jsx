// src/components/matakuliah/KategoriTable.jsx
import { FaEdit, FaTrash, FaLock } from "react-icons/fa";

const PROTECTED_IDS = new Set([3, 4, 5]);

export default function KategoriTable({ data = [], onEdit, onDelete }) {
  return (
    <div className="table-responsive">
      {/* Pemberitahuan kecil */}
      <div className="alert alert-warning py-2 px-3 small" role="alert">
        Kategori dengan ID <strong>3 (Kerja Praktek)</strong>,{" "}
        <strong>4 (Seminar Hasil)</strong>, dan <strong>5 (Skripsi)</strong>{" "}
        bersifat <em>tetap</em> untuk keperluan sistem sehingga
        <strong> tidak dapat dihapus maupun diedit</strong>.
      </div>

      <table className="table table-hover align-middle">
        <thead className="table-light">
          <tr>
            <th style={{ width: 60 }}>#</th>
            <th>Nama Kategori</th>
            <th>Detail</th>
            <th style={{ width: 160 }} className="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((k, i) => {
            const locked = PROTECTED_IDS.has(Number(k.id));
            return (
              <tr key={k.id}>
                <td>{i + 1}</td>
                <td className="fw-semibold">
                  {k.nama_kategori}
                  {locked && (
                    <span
                      className="badge bg-secondary ms-2"
                      title="Kategori sistem — tidak bisa diubah/dihapus"
                    >
                      <FaLock className="me-1" />
                      Sistem
                    </span>
                  )}
                </td>
                <td className="text-muted">{k.detail}</td>
                <td className="text-center">
                  <div className="btn-group">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => onEdit?.(k)}
                      title={locked ? "Tidak dapat diedit (kategori sistem)" : "Edit"}
                      disabled={locked}
                      aria-disabled={locked}
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete?.(k.id)}
                      title={locked ? "Tidak dapat dihapus (kategori sistem)" : "Hapus"}
                      disabled={locked}
                      aria-disabled={locked}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}

          {data.length === 0 && (
            <tr>
              <td colSpan={4} className="text-center text-muted">
                Tidak ada data.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
