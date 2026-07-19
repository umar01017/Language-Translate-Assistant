"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import type { AnalyticsData } from "@/types";
import { LANGUAGES } from "@/lib/constants";

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

interface AnalyticsChartsProps {
  data: AnalyticsData;
}

export function AnalyticsCharts({ data }: AnalyticsChartsProps) {
  const langName = (code: string) => LANGUAGES.find((l) => l.code === code)?.name || code;

  const dailyChart = {
    labels: data.daily_translations.map((d) => d.date),
    datasets: [{
      label: "Translations",
      data: data.daily_translations.map((d) => d.count),
      borderColor: "rgb(139, 92, 246)",
      backgroundColor: "rgba(139, 92, 246, 0.1)",
      fill: true,
      tension: 0.4,
    }],
  };

  const weeklyChart = {
    labels: data.weekly_translations.map((d) => d.week),
    datasets: [{
      label: "Weekly",
      data: data.weekly_translations.map((d) => d.count),
      backgroundColor: "rgba(99, 102, 241, 0.6)",
      borderRadius: 8,
    }],
  };

  const langChart = {
    labels: Object.keys(data.languages_used).map(langName),
    datasets: [{
      data: Object.values(data.languages_used),
      backgroundColor: [
        "rgba(139, 92, 246, 0.8)",
        "rgba(99, 102, 241, 0.8)",
        "rgba(59, 130, 246, 0.8)",
        "rgba(16, 185, 129, 0.8)",
        "rgba(245, 158, 11, 0.8)",
      ],
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "rgba(255,255,255,0.5)" } },
      y: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: "rgba(255,255,255,0.5)" } },
    },
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
        <h3 className="font-semibold mb-4">Daily Translations</h3>
        <div className="h-64">
          <Line data={dailyChart} options={chartOptions} />
        </div>
      </div>
      <div className="p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
        <h3 className="font-semibold mb-4">Weekly Overview</h3>
        <div className="h-64">
          <Bar data={weeklyChart} options={chartOptions} />
        </div>
      </div>
      <div className="p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
        <h3 className="font-semibold mb-4">Languages Used</h3>
        <div className="h-64">
          <Doughnut
            data={langChart}
            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "right" as const } } }}
          />
        </div>
      </div>
      <div className="p-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
        <h3 className="font-semibold mb-4">Monthly Trend</h3>
        <div className="h-64">
          <Bar
            data={{
              labels: data.monthly_translations.map((d) => d.month),
              datasets: [{
                label: "Monthly",
                data: data.monthly_translations.map((d) => d.count),
                backgroundColor: "rgba(139, 92, 246, 0.6)",
                borderRadius: 8,
              }],
            }}
            options={chartOptions}
          />
        </div>
      </div>
    </div>
  );
}
