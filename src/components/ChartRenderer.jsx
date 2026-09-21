import React from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
 
const ACCENT_COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6'];
 
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-container-lowest/90 backdrop-blur-md border border-outline-variant/40 rounded-2xl p-3.5 shadow-xl text-xs space-y-1">
        <p className="font-bold text-on-surface mb-1">{label}</p>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center gap-2 text-on-surface-variant font-medium">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
            <span>{entry.name}:</span>
            <strong className="text-on-surface font-extrabold">{entry.value}</strong>
          </div>
        ))}
      </div>
    );
  }
  return null;
};
 
export const ChartRenderer = ({ type = 'bar', title, data = [], hideXAxisLabels = false }) => {
  if (!data || data.length === 0) return null;
 
  const keys = Object.keys(data[0]).filter(
    (k) => k !== 'label' && k !== 'name' && k !== 'position' && k !== 'scenario'
  );
  const xAxisKey = Object.keys(data[0]).find(
    (k) => k === 'label' || k === 'name' || k === 'position' || k === 'scenario'
  ) || Object.keys(data[0])[0];
 
  return (
    <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-6 my-6 shadow-sm space-y-4">
      {title && (
        <div className="flex items-center justify-between">
          <h4 className="font-display text-sm font-bold text-on-surface">{title}</h4>
          <span className="text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
            {type} chart
          </span>
        </div>
      )}
      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'line' ? (
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
              <XAxis dataKey={xAxisKey} tick={hideXAxisLabels ? false : { fontSize: 11, fill: 'currentColor' }} opacity={0.7} />
              <YAxis tick={{ fontSize: 11, fill: 'currentColor' }} opacity={0.7} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              {keys.map((key, index) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={ACCENT_COLORS[index % ACCENT_COLORS.length]}
                  strokeWidth={3}
                  dot={{ r: 5, strokeWidth: 2, fill: '#fff' }}
                  activeDot={{ r: 7 }}
                />
              ))}
            </LineChart>
          ) : type === 'pie' ? (
            <PieChart>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Pie
                data={data}
                dataKey={keys[0] || 'value'}
                nameKey={xAxisKey}
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={45}
                paddingAngle={4}
                label
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={ACCENT_COLORS[index % ACCENT_COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          ) : (
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
              <XAxis dataKey={xAxisKey} tick={hideXAxisLabels ? false : { fontSize: 11, fill: 'currentColor' }} opacity={0.7} />
              <YAxis tick={{ fontSize: 11, fill: 'currentColor' }} opacity={0.7} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              {keys.map((key, index) => (
                <Bar
                  key={key}
                  dataKey={key}
                  fill={ACCENT_COLORS[index % ACCENT_COLORS.length]}
                  radius={[8, 8, 0, 0]}
                  barSize={32}
                />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
 