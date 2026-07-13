import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { MdAttachMoney, MdReceipt, MdTableRestaurant, MdWarning, MdAdd, MdVisibility } from 'react-icons/md';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatTime, getStatusBadgeClass } from '../utils/helpers';
import StatCard from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, BarElement, Title, Tooltip, Legend, Filler
);

export default function Dashboard() {
  const { user, isCashier } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ revenue: 0, orders: 0, activeTables: 0, lowStock: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [weeklyData, setWeeklyData] = useState(null);
  const [bestSellers, setBestSellers] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        api.get('/api/sales/dashboard'),
        api.get('/api/orders?limit=5&sort=-createdAt'),
        api.get('/api/sales/weekly'),
        api.get('/api/sales/best-sellers'),
      ]);

      if (results[0].status === 'fulfilled') {
        const d = results[0].value.data || results[0].value || {};
        setStats({
          revenue: d.todayRevenue ?? d.revenue ?? 0,
          orders: d.todayOrders ?? d.orders ?? 0,
          activeTables: d.activeTables ?? d.tables ?? 0,
          lowStock: d.lowStockItems ?? d.lowStock ?? 0,
        });
      }

      if (results[1].status === 'fulfilled') {
        const orders = results[1].value.orders || results[1].value.data || results[1].value || [];
        setRecentOrders(Array.isArray(orders) ? orders.slice(0, 5) : []);
      }

      if (results[2].status === 'fulfilled') {
        setWeeklyData(results[2].value);
      }

      if (results[3].status === 'fulfilled') {
        setBestSellers(results[3].value);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const weeklyArray = Array.isArray(weeklyData?.data) ? weeklyData.data : [];
  const lineChartData = {
    labels: weeklyArray.length > 0 ? weeklyArray.map(d => d.date) : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Revenue',
        data: weeklyArray.length > 0 ? weeklyArray.map(d => d.totalRevenue) : [0, 0, 0, 0, 0, 0, 0],
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#f59e0b',
        pointBorderColor: '#0f0f1a',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  const lineChartOptions = {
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

  const topSellers = bestSellers?.data || bestSellers?.items || bestSellers || [];
  const doughnutData = {
    labels: topSellers.slice(0, 6).map((i) => i.name || i._id || 'Item'),
    datasets: [
      {
        data: topSellers.slice(0, 6).map((i) => i.totalQuantity || i.quantity || i.count || 0),
        backgroundColor: [
          '#f59e0b', '#3b82f6', '#22c55e', '#ef4444', '#a855f7', '#06b6d4',
        ],
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 8,
          font: { size: 12 },
        },
      },
      tooltip: {
        backgroundColor: '#1a1a2e',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
      },
    },
    cutout: '65%',
  };

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h2>Welcome back, {user?.name?.split(' ')[0] || 'User'} 👋</h2>
          <p style={{ marginTop: '0.25rem' }}>Here's what's happening at your café today.</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => navigate('/orders')}>
            <MdAdd /> New Order
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/tables')}>
            <MdVisibility /> View Tables
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="animate-slideUp">
          <StatCard
            icon={MdAttachMoney}
            title="Today's Revenue"
            value={formatCurrency(stats.revenue)}
            color="green"
          />
        </div>
        <div className="animate-slideUp-delay-1">
          <StatCard
            icon={MdReceipt}
            title="Today's Orders"
            value={stats.orders}
            color="blue"
          />
        </div>
        <div className="animate-slideUp-delay-2">
          <StatCard
            icon={MdTableRestaurant}
            title="Active Tables"
            value={stats.activeTables}
            color="amber"
          />
        </div>
        <div className="animate-slideUp-delay-3">
          <StatCard
            icon={MdWarning}
            title="Low Stock Items"
            value={stats.lowStock}
            color="red"
          />
        </div>
      </div>

      {!isCashier && (
        <div className="charts-grid">
          <div className="chart-card animate-slideUp-delay-2">
            <h3 className="chart-card-title">Revenue (Last 7 Days)</h3>
            <div className="chart-wrapper">
              <Line data={lineChartData} options={lineChartOptions} />
            </div>
          </div>
          <div className="chart-card animate-slideUp-delay-3">
            <h3 className="chart-card-title">Best Sellers</h3>
            <div className="chart-wrapper">
              {topSellers.length > 0 ? (
                <Doughnut data={doughnutData} options={doughnutOptions} />
              ) : (
                <div className="empty-state">
                  <p className="text-muted">No sales data available yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="card animate-slideUp-delay-4">
        <div className="card-header">
          <h3 className="card-title">Recent Orders</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/orders')}>
            View All
          </button>
        </div>
        {recentOrders.length > 0 ? (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Type</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id || order.id}>
                    <td style={{ fontWeight: 600 }}>
                      #{(order.orderNumber || order._id || '').toString().slice(-4)}
                    </td>
                    <td>
                      <span className="badge badge-neutral">
                        {order.orderType || 'dine-in'}
                      </span>
                    </td>
                    <td>{order.items?.length || 0} items</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>
                      {formatCurrency(order.totalAmount || order.total)}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="text-muted text-sm">
                      {formatTime(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p className="text-muted">No recent orders</p>
          </div>
        )}
      </div>
    </div>
  );
}
