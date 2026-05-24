"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function VisitsLineChart() {
  const data = [
    { day: "Пн", visits: 211 },
    { day: "Вт", visits: 228 },
    { day: "Ср", visits: 239 },
    { day: "Чт", visits: 251 },
    { day: "Пт", visits: 276 },
    { day: "Сб", visits: 304 },
    { day: "Вс", visits: 198 }
  ];

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data}>
        <CartesianGrid stroke="#ecf0ff" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: "#7380a8", fontSize: 12 }} />
        <YAxis tick={{ fill: "#7380a8", fontSize: 12 }} />
        <Tooltip />
        <Line type="monotone" dataKey="visits" stroke="#5366ff" strokeWidth={3} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function RevenueBarChart() {
  const data = [
    { branch: "Азия", revenue: 512000 },
    { branch: "Моск.", revenue: 389000 },
    { branch: "Джал", revenue: 301000 }
  ];

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <CartesianGrid stroke="#ecf0ff" vertical={false} />
        <XAxis dataKey="branch" tick={{ fill: "#7380a8", fontSize: 12 }} />
        <YAxis tick={{ fill: "#7380a8", fontSize: 12 }} />
        <Tooltip
          formatter={(value) => {
            const amount = typeof value === "number" ? value : Number(value ?? 0);
            return `${amount.toLocaleString("ru-RU")} сом`;
          }}
        />
        <Bar dataKey="revenue" fill="#7a67ff" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
