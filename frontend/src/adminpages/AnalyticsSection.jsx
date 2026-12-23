import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

/* ── Custom Tooltip ── */
function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="ac-tooltip">
      <p className="ac-tooltip-label">{label}</p>
      <p className="ac-tooltip-val">
        {payload[0].value} <span>{unit}</span>
      </p>
    </div>
  );
}

/* ── Single chart card ── */
function ChartCard({ title, icon, data, dataKey, nameKey, color, unit, emptyMsg }) {
  const isEmpty = !data || data.length === 0;

  return (
    <div className="ac-card">
      {/* Glow orbs */}
      <div className="ac-orb ac-orb--1" />
      <div className="ac-orb ac-orb--2" />

      {/* Header */}
      <div className="ac-card-header">
        <div className="ac-card-icon">{icon}</div>
        <div>
          <h3 className="ac-card-title">{title}</h3>
          <p className="ac-card-sub">
            {isEmpty ? "No data available" : `Top ${data.length} results`}
          </p>
        </div>
        <div className="ac-live-dot" />
      </div>

      {/* Chart or empty */}
      {isEmpty ? (
        <div className="ac-empty">
          <span>📊</span>
          <p>{emptyMsg}</p>
        </div>
      ) : (
        <div className="ac-chart-wrap">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 28, left: 8, bottom: 4 }}
            >
              <CartesianGrid
                horizontal={false}
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.05)"
              />
              <XAxis
                type="number"
                tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 11 }}
                axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                tickLine={false}
                allowDecimals={false}
              />
              <YAxis
                type="category"
                dataKey={nameKey}
                width={120}
                tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => v.length > 16 ? v.slice(0, 16) + "…" : v}
              />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.03)" }}
                content={<CustomTooltip unit={unit} />}
              />
              <Bar
                dataKey={dataKey}
                fill={color}
                radius={[0, 6, 6, 0]}
                maxBarSize={28}
                background={{ fill: "rgba(255,255,255,0.03)", radius: [0,6,6,0] }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Legend row */}
      {!isEmpty && (
        <div className="ac-legend">
          <div className="ac-legend-dot" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
          <span>{unit} per entry</span>
        </div>
      )}
    </div>
  );
}

/* ── Main export ── */
function AnalyticsSection({ analytics }) {
  const topDocs  = analytics?.topDocs  || [];
  const topUsers = analytics?.topUsers || [];

  return (
    <div className="ac-root">
      <ChartCard
        title="Most Queried Documents"
        icon="📄"
        data={topDocs.slice(0, 5)}
        dataKey="total_queries"
        nameKey="pdf_name"
        color="#63b3ed"
        unit="queries"
        emptyMsg="No document queries recorded yet."
      />
      <ChartCard
        title="Most Active Users"
        icon="👤"
        data={topUsers.slice(0, 5)}
        dataKey="total_queries"
        nameKey="username"
        color="#b794f4"
        unit="chats"
        emptyMsg="No user activity recorded yet."
      />
    </div>
  );
}

export default AnalyticsSection;
