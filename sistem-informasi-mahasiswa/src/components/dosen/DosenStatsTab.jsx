import { useEffect, useMemo, useState, useCallback } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const STATS_ENDPOINT = "/dosen/statistik";
const LECTURERS_ENDPOINT = "/dosen";

const METRICS = {
  pa:  { key: "bimbingan_pa",  label: "Bimbingan PA",   fill: "url(#gradPA)" },
  ta:  { key: "bimbingan_ta",  label: "Bimbingan TA",   fill: "url(#gradTA)" },
  uji: { key: "mahasiswa_diuji", label: "Mahasiswa Diuji", fill: "url(#gradUJI)" },
};

export default function DosenStatsTab() {
  const { token } = useAuth();

  const [raw, setRaw] = useState([]);
  const [allYears, setAllYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [yearFilter, setYearFilter] = useState("");
  const [metricFilter, setMetricFilter] = useState("pa");

  const fetchData = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, lecturersRes] = await Promise.all([
        api.get(STATS_ENDPOINT, { headers: { Authorization: `Bearer ${token}` }, signal }),
        api.get(LECTURERS_ENDPOINT, { headers: { Authorization: `Bearer ${token}` }, signal }),
      ]);

      const stats = Array.isArray(statsRes?.data) ? statsRes.data : [];
      const lecturers = Array.isArray(lecturersRes?.data) ? lecturersRes.data : [];

      const statById = new Map(
        stats
          .filter((s) => s?.dosen_id != null)
          .map((s) => [Number(s.dosen_id), s])
      );

      const years = new Set();
      stats.forEach((d) => (d?.angkatan || []).forEach((a) => years.add(a?.tahun)));

      const merged = lecturers.map((lec) => {
        const id = Number(lec?.id);
        const s = statById.get(id);
        if (s) {
          return {
            ...s,
            dosen_id: id,
            nama_dosen: lec?.nama ?? s?.nama_dosen ?? `Dosen ${id}`,
            angkatan: Array.isArray(s?.angkatan) ? s.angkatan : [],
          };
        }
        return {
          dosen_id: id,
          nama_dosen: lec?.nama ?? `Dosen ${id}`,
          angkatan: [],
        };
      });

      stats.forEach((s) => {
        const id = Number(s?.dosen_id);
        if (!merged.find((m) => m.dosen_id === id)) {
          merged.push({
            dosen_id: id,
            nama_dosen: s?.nama_dosen ?? `Dosen ${id}`,
            angkatan: Array.isArray(s?.angkatan) ? s.angkatan : [],
          });
        }
      });

      setRaw(merged);
      setAllYears(
        Array.from(years)
          .filter((v) => v !== undefined && v !== null)
          .sort((a, b) => Number(b) - Number(a))
      );
    } catch (err) {
      if (err?.name === "CanceledError") return;
      setError(
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Gagal memuat statistik dosen."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);

    const onFocus = () => fetchData(controller.signal);
    const onDosenChanged = () => fetchData(controller.signal);

    window.addEventListener("focus", onFocus);
    window.addEventListener("dosen:changed", onDosenChanged);

    return () => {
      controller.abort();
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("dosen:changed", onDosenChanged);
    };
  }, [fetchData]);

  const chartData = useMemo(() => {
    const metricKey = METRICS[metricFilter]?.key;
    if (!metricKey) return [];

    const rows = (raw || []).map((d) => {
      const list = (d?.angkatan || []).filter((a) =>
        yearFilter === "" ? true : String(a?.tahun) === String(yearFilter)
      );
      const sum = list.reduce((acc, cur) => acc + Number(cur?.[metricKey] || 0), 0);
      return {
        dosen_id: d?.dosen_id,
        dosen: d?.nama_dosen || `Dosen ${d?.dosen_id}`,
        value: sum,
      };
    });

    return rows.sort((a, b) => {
      if (b.value !== a.value) return b.value - a.value;
      return String(a.dosen).localeCompare(String(b.dosen));
    });
  }, [raw, yearFilter, metricFilter]);

  const total = useMemo(
    () => chartData.reduce((acc, c) => acc + (Number(c.value) || 0), 0),
    [chartData]
  );

  if (loading) return <p className="text-muted" aria-live="polite">🔄 Memuat statistik...</p>;
  if (error) {
    return (
      <div className="alert alert-danger d-flex justify-content-between align-items-center">
        <span>{error}</span>
        <button className="btn btn-sm btn-outline-secondary" onClick={() => fetchData()}>
          Coba lagi
        </button>
      </div>
    );
  }

  const activeMetric = METRICS[metricFilter];

  return (
    <div className="bg-white rounded shadow p-4">

      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <h5 className="mb-0 fw-bold">Statistik Dosen</h5>

        <div className="stats-toolbar d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
          <div className={`chip-total ${metricFilter}`} aria-live="polite">
            <span className="chip-dot" />
            <span className="chip-text">
              {activeMetric.label}: <strong>{total}</strong>
              {yearFilter === "" ? " (Semua angkatan)" : ` (Angkatan ${yearFilter})`}
            </span>
          </div>

          <div className="d-flex flex-wrap align-items-end gap-3 ms-auto">
            <div>
              <label className="form-label mb-1 small text-muted">Filter Angkatan</label>
              <select
                className="form-select form-select-sm pretty-select"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filter angkatan"
              >
                <option value="">Semua</option>
                {allYears.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="segmented" role="tablist" aria-label="Pilih metrik">
                <input type="radio" id="metric-pa" name="metric"
                  checked={metricFilter === "pa"} onChange={() => setMetricFilter("pa")}
                />
                <label htmlFor="metric-pa">PA</label>

                <input type="radio" id="metric-ta" name="metric"
                  checked={metricFilter === "ta"} onChange={() => setMetricFilter("ta")}
                />
                <label htmlFor="metric-ta">TA</label>

                <input type="radio" id="metric-uji" name="metric"
                  checked={metricFilter === "uji"} onChange={() => setMetricFilter("uji")}
                />
                <label htmlFor="metric-uji">Diuji</label>

                <span className={`segmented-highlight ${metricFilter}`} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ width: "100%", height: 380 }}>
        <ResponsiveContainer>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>

            <defs>
              <linearGradient id="gradPA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#93c5fd" stopOpacity={0.9} />
              </linearGradient>
              <linearGradient id="gradTA" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#c4b5fd" stopOpacity={0.9} />
              </linearGradient>
              <linearGradient id="gradUJI" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#fcd34d" stopOpacity={0.9} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" />

            {/* === Perbaikan agar nama tidak bertumpuk === */}
            <XAxis
              dataKey="dosen"
              angle={-45}
              textAnchor="end"
              interval={0}
              height={90}
              tick={{ fontSize: 11 }}
            />

            <YAxis allowDecimals={false} />
            <Tooltip
              formatter={(v) => [v, activeMetric.label]}
              labelFormatter={(label) => `Dosen: ${label}`}
            />

            <Bar
              dataKey="value"
              name={activeMetric.label}
              fill={activeMetric.fill}
              radius={[8, 8, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="table-responsive mt-4">
        <table className="table table-sm table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>#</th>
              <th>Dosen</th>
              <th className="text-end">{activeMetric.label}</th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((row, i) => (
              <tr key={row.dosen_id ?? i}>
                <td>{i + 1}</td>
                <td>{row.dosen}</td>
                <td className="text-end">{row.value}</td>
              </tr>
            ))}
            {chartData.length === 0 && (
              <tr>
                <td colSpan={3} className="text-center text-muted">Tidak ada data.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="small text-muted">
        {yearFilter === "" ? "Menampilkan akumulasi semua angkatan." : `Menampilkan angkatan ${yearFilter}.`}
      </div>

      {/* Style asli Anda tetap, tidak diubah */}
      <style>{`
        .btn-violet { background-color: #8b5cf6; color: #fff; border-color: #8b5cf6; }
        .btn-outline-violet { color: #8b5cf6; border-color: #8b5cf6; }
        .btn-outline-violet:hover { background-color: #8b5cf6; color: #fff; }

        .btn-orange { background-color: #f59e0b; color: #212529; border-color: #f59e0b; }
        .btn-outline-orange { color: #b45309; border-color: #f59e0b; }
        .btn-outline-orange:hover { background-color: #f59e0b; color: #212529; }

        .stats-toolbar .form-label { margin-bottom: .25rem; }
        .pretty-select {
          min-width: 140px;
          border-radius: .65rem;
          padding-right: 2rem;
          box-shadow: 0 1px 0 rgba(16,24,40,.04) inset;
        }

        .chip-total {
          display: inline-flex;
          align-items: center;
          gap: .5rem;
          padding: .5rem .8rem;
          border-radius: 999px;
          font-size: .9rem;
          border: 1px solid transparent;
          background: #f8fafc;
        }
        .chip-total .chip-dot {
          width: .6rem; height: .6rem; border-radius: 999px; display: inline-block;
        }
        .chip-total.pa  { border-color: #cfe1ff; background: linear-gradient(180deg,#f4f8ff, #fff); }
        .chip-total.ta  { border-color: #e3d7ff; background: linear-gradient(180deg,#f7f3ff, #fff); }
        .chip-total.uji { border-color: #ffe6bd; background: linear-gradient(180deg,#fff7e6, #fff); }

        .chip-total.pa  .chip-dot { background: #3b82f6; }
        .chip-total.ta  .chip-dot { background: #8b5cf6; }
        .chip-total.uji .chip-dot { background: #f59e0b; }

        .chip-total .chip-text { color: #0f172a; }

        .segmented {
          position: relative;
          display: inline-grid;
          grid-template-columns: 1fr 1fr 1fr;
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: .75rem;
          overflow: hidden;
          min-width: 220px;
          box-shadow: 0 1px 2px rgba(16,24,40,.04);
        }
        .segmented input { display: none; }
        .segmented label {
          padding: .45rem .9rem;
          text-align: center;
          font-weight: 600;
          font-size: .85rem;
          color: #475467;
          cursor: pointer;
          user-select: none;
          z-index: 2;
        }
        .segmented-highlight {
          position: absolute; inset: 2px auto 2px 2px;
          width: calc(33.333% - 4px);
          border-radius: .6rem;
          transition: transform .25s ease, background .2s ease;
          z-index: 1;
        }
        .segmented-highlight.pa  { transform: translateX(0);    background: linear-gradient(180deg,#3b82f6, #93c5fd); }
        .segmented-highlight.ta  { transform: translateX(100%); background: linear-gradient(180deg,#8b5cf6,#c4b5fd); }
        .segmented-highlight.uji { transform: translateX(200%); background: linear-gradient(180deg,#f59e0b,#fcd34d); }
        .segmented input:checked + label { color: #fff; }
        .segmented label:hover { background: rgba(2, 6, 23, 0.02); }
      `}</style>

    </div>
  );
}
