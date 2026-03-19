import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import { Doughnut, Line } from "react-chartjs-2";
import { getLast7Days } from "../../lib/features";

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler, ArcElement,
);

const labels = getLast7Days();

const lineChartOptions = {
  maintainAspectRatio: false,
  responsive: true,
  plugins: {
    legend: { display: false },
    title: { display: false },
    tooltip: {
      backgroundColor: '#13161e',
      borderColor: '#1e2330',
      borderWidth: 1,
      titleColor: '#e8eaf0',
      bodyColor: '#8890a8',
      titleFont: { family: 'Syne', weight: '700' },
      bodyFont: { family: 'DM Mono' },
      padding: 10,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      grid: { display: false },
      border: { color: '#1e2330' },
      ticks: {
        color: '#5a607a',
        font: { family: 'DM Mono', size: 11 },
      },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
      border: { display: false },
      ticks: {
        color: '#5a607a',
        font: { family: 'DM Mono', size: 11 },
        stepSize: 5,
      },
      min: 0,
      max: 35,
    },
  },
};

const LineChart = ({ value = [] }) => {
  const data = {
    labels,
    datasets: [
      {
        label: "Messages",
        data: value,
        fill: true,
        backgroundColor: "rgba(99,220,190,0.08)",
        borderColor: "#63dcbe",
        borderWidth: 2,
        tension: 0.4,
        pointBackgroundColor: "#63dcbe",
        pointBorderColor: "#0d0f14",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };
  return (
    <div style={{ height: 260 }}>
      <Line data={data} options={lineChartOptions} />
    </div>
  );
};

const doughnutChartOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#13161e',
      borderColor: '#1e2330',
      borderWidth: 1,
      titleColor: '#e8eaf0',
      bodyColor: '#8890a8',
      titleFont: { family: 'Syne', weight: '700' },
      bodyFont: { family: 'DM Mono' },
      padding: 10,
      cornerRadius: 8,
    },
  },
  cutout: 110,
};

const DoughnutChart = ({ value = [], labels = [] }) => {
  const data = {
    labels,
    datasets: [
      {
        data: value,
        backgroundColor: ["rgba(99,220,190,0.8)", "rgba(224,92,122,0.8)"],
        borderColor: ["#63dcbe", "#e05c7a"],
        borderWidth: 2,
        hoverOffset: 6,
        offset: 12,
        hoverBackgroundColor: ["#63dcbe", "#e05c7a"],
      },
    ],
  };
  return (
    <div style={{ width: '100%', maxWidth: 280, margin: '0 auto' }}>
      <Doughnut data={data} options={doughnutChartOptions} />
    </div>
  );
};

export { DoughnutChart, LineChart };
