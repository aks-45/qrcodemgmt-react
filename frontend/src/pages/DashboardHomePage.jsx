import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Activity, Boxes, Layers, Pill } from "lucide-react";
import { apiRequest } from "../utils/api";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";

const summaryCards = [
  { key: "total_qr_codes", title: "Total QR Codes Generated", icon: Activity },
  { key: "total_medicines", title: "Total Medicines", icon: Pill },
  { key: "total_batches", title: "Total Batches", icon: Boxes },
  { key: "recently_added", title: "Recently Added Records", icon: Layers }
];

export default function DashboardHomePage() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ summary: {}, trend: [], distribution: [], recent: [] });

  useEffect(() => {
    void loadOverview();
  }, []);

  async function loadOverview() {
    setLoading(true);
    const result = await apiRequest("/api/dashboard/overview", { token });

    if (!result.ok) {
      setLoading(false);
      showToast(result.payload?.error?.message || "Failed to load dashboard analytics.", "error");
      return;
    }

    setData(result.payload.data || { summary: {}, trend: [], distribution: [], recent: [] });
    setLoading(false);
  }

  const chartTrend = useMemo(
    () =>
      (data.trend || []).map((item) => ({
        ...item,
        shortDate: new Date(item.day).toLocaleDateString(undefined, { month: "short", day: "numeric" })
      })),
    [data.trend]
  );

  return (
    <div className="page-enter">
      <header className="page-header">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Monitor operational activity and medicine batch performance in real time.</p>
        </div>
      </header>

      <section className="stats-grid">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.key} className="stats-card">
              <div className="stats-top">
                <span>{card.title}</span>
                <Icon size={18} />
              </div>
              <strong>{loading ? "..." : data.summary?.[card.key] ?? 0}</strong>
            </article>
          );
        })}
      </section>

      <section className="analytics-grid">
        <article className="content-card chart-card">
          <div className="card-header">
            <h3>QR Generation Over Time</h3>
            <p>Last 14 days</p>
          </div>
          {loading ? (
            <div className="skeleton chart-skeleton" />
          ) : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d4dae3" />
                  <XAxis dataKey="shortDate" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="total" stroke="#24705b" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        <article className="content-card chart-card">
          <div className="card-header">
            <h3>Medicine Distribution</h3>
            <p>Top medicines by generated QR volume</p>
          </div>
          {loading ? (
            <div className="skeleton chart-skeleton" />
          ) : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data.distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d4dae3" />
                  <XAxis dataKey="medicine_name" interval={0} angle={-18} textAnchor="end" height={70} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#1e495f" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
      </section>

      <section className="content-card activity-card">
        <div className="card-header">
          <h3>Recent Activity</h3>
          <p>Latest 10 created QR records</p>
        </div>
        {loading ? (
          <div className="skeleton table-skeleton" />
        ) : data.recent?.length ? (
          <ul className="activity-list">
            {data.recent.map((record) => (
              <li key={record.id}>
                <div>
                  <strong>{record.medicine_name}</strong>
                  <p>Batch #{record.batch_number}</p>
                </div>
                <time>{new Date(record.created_at).toLocaleString()}</time>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <h4>No activity yet</h4>
            <p>Newly generated QR records will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
