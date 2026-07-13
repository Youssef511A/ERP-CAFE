import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { MdAttachMoney, MdReceipt, MdTrendingUp } from 'react-icons/md';
import api from '../utils/api';
import { useToast } from '../components/Toast';
import { formatCurrency, formatDate } from '../utils/helpers';
import StatCard from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
);

export default function Sales() {
  const { showToast } = useToast();
  const [period, setPeriod] = useState('weekly');
  const [loading, setLoading] = useState(true);
  const [salesData, setSalesData] = useState(null);
  const [bestSellers, setBestSellers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetchSales();
  }, [period]);

  const fetchSales = async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        api.get(`/api/sales/${period}`),
        api.get('/api/sales/best-sellers'),
        api.get(`/api/orders?limit=20&sort=-createdAt`),
      ]);

      if (results[0].status === 'fulfilled') {
        setSalesData(results[0].value);
      }

      if (results[1].status === 'fulfilled') {
        const bs = results[1].value.data || results[1].value.items || results[1].value || [];
        setBestSellers(Array.isArray(bs) ? bs : []);
      }

      if (results[2].status === 'fulfilled') {
        const orders = results[2].value.orders || results[2].value.data || results[2].value || [];
        setTransactions(Array.isArray(orders) ? orders : []);
      }
    } catch (err) {
      showToast('Failed to load sales data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = salesData?.totalRevenue || salesData?.revenue ||
    transactions.reduce((sum, o) => sum + (o.totalAmount || o.total || 0), 0);
  const totalTransactions = salesData?.totalTransactions || salesData?.transactions || transactions.length;
  const avgOrder = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

  // Revenue Bar Chart
  const revenueChartData = {
    labels: salesData?.labels || salesData?.dates || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Revenue',
        data: salesData?.data || salesData?.revenue || [0],
        backgroundColor: 'rgba(245, 158, 11, 0.6)',
        borderColor: '#f59e0b',
        borderWidth: 1,
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const revenueChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a2e',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (ctx) => formatCurrency(ctx.parsed.y),
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#64748b' },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: {
          color: '#64748b',
          callback: (val) => '$' + val,
        },
      },
    },
  };

  // Best sellers horizontal bar
  const topItems = bestSellers.slice(0, 10);
  const bestSellersData = {
    labels: topItems.map((i) => i.name || i._id || 'Item'),
    datasets: [
      {
        label: 'Quantity Sold',
        data: topItems.map((i) => i.totalQuantity || i.quantity || i.count || 0),
        backgroundColor: [
          '#f59e0b', '#3b82f6', '#22c55e', '#ef4444', '#a855f7',
          '#06b6d4', '#f97316', '#8b5cf6', '#14b8a6', '#ec4899',
        ],
        borderWidth: 0,
        borderRadius: 4,
      },
    ],
  };

  const bestSellersOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a2e',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#64748b' },
      },
      y: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { size: 11 } },
      },
    },
  };

  // Payment method doughnut
  const paymentMethods = {};
  transactions.forEach((o) => {
    const m = o.paymentMethod || 'cash';
    paymentMethods[m] = (paymentMethods[m] || 0) + (o.totalAmount || o.total || 0);
  });
  const paymentLabels = Object.keys(paymentMethods);
  const paymentData = Object.values(paymentMethods);

  const paymentChartData = {
    labels: paymentLabels.map((l) => l.charAt(0).toUpperCase() + l.slice(1)),
    datasets: [
      {
        data: paymentData,
        backgroundColor: ['#22c55e', '#3b82f6', '#a855f7', '#f59e0b'],
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const paymentChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          padding: 16,
          usePointStyle: true,
          font: { size: 12 },
        },
      },
      tooltip: {
        backgroundColor: '#1a1a2e',
        callbacks: {
          label: (ctx) => `${ctx.label}: ${formatCurrency(ctx.parsed)}`,
        },
      },
    },
    cutout: '65%',
  };

  if (loading) return <LoadingSpinner message="Loading sales data..." />;

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <h2>Sales & Reports</h2>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {['daily', 'weekly', 'monthly'].map((p) => (
            <button
              key={p}
              className={`tab-btn ${period === p ? 'active' : ''}`}
              onClick={() => setPeriod(p)}
              style={{ textTransform: 'capitalize' }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={MdAttachMoney}
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          color="green"
        />
        <StatCard
          icon={MdReceipt}
          title="Total Transactions"
          value={totalTransactions}
          color="blue"
        />
        <StatCard
          icon={MdTrendingUp}
          title="Average Order Value"
          value={formatCurrency(avgOrder)}
          color="amber"
        />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-card-title">Revenue ({period})</h3>
          <div className="chart-wrapper">
            <Bar data={revenueChartData} options={revenueChartOptions} />
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-card-title">Best Sellers (Top 10)</h3>
          <div className="chart-wrapper">
            {topItems.length > 0 ? (
              <Bar data={bestSellersData} options={bestSellersOptions} />
            ) : (
              <div className="empty-state">
                <p className="text-muted">No sales data yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-card-title">Payment Method Breakdown</h3>
          <div className="chart-wrapper">
            {paymentLabels.length > 0 ? (
              <Doughnut data={paymentChartData} options={paymentChartOptions} />
            ) : (
              <div className="empty-state">
                <p className="text-muted">No payment data yet</p>
              </div>
            )}
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-card-title">Recent Transactions</h3>
          <div style={{ maxHeight: 300, overflowY: 'auto' }}>
            {transactions.length > 0 ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Order</th>
                    <th>Amount</th>
                    <th>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 15).map((t) => (
                    <tr key={t._id || t.id}>
                      <td className="text-sm text-muted">{formatDate(t.createdAt)}</td>
                      <td style={{ fontWeight: 600 }}>
                        #{(t.orderNumber || t._id || '').toString().slice(-4)}
                      </td>
                      <td style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                        {formatCurrency(t.totalAmount || t.total)}
                      </td>
                      <td>
                        <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
                          {t.paymentMethod || 'cash'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                <p className="text-muted">No transactions yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
