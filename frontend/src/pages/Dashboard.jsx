import { useState, useEffect } from 'react';
import { dashboardApi } from '../services/api';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  AlertTriangle,
  AlertCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

function formatMoney(n) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n);
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [salesChart, setSalesChart] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, sc, a] = await Promise.all([
          dashboardApi.getSummary(),
          dashboardApi.getSalesByPeriod({ period: 'daily' }),
          dashboardApi.getAlerts(),
        ]);
        setSummary(s);
        setSalesChart(sc);
        setAlerts(a);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const cards = summary
    ? [
        {
          title: 'Ingresos Totales',
          value: formatMoney(summary.total_income),
          icon: DollarSign,
          color: 'text-green-600',
          bg: 'bg-green-50',
        },
        {
          title: 'Costos Totales',
          value: formatMoney(summary.total_costs),
          icon: TrendingDown,
          color: 'text-red-600',
          bg: 'bg-red-50',
        },
        {
          title: 'Ganancia Neta',
          value: formatMoney(summary.net_profit),
          icon: TrendingUp,
          color: summary.net_profit >= 0 ? 'text-green-600' : 'text-red-600',
          bg: summary.net_profit >= 0 ? 'bg-green-50' : 'bg-red-50',
        },
        {
          title: 'Ventas Realizadas',
          value: summary.total_sales_count,
          icon: ShoppingCart,
          color: 'text-blue-600',
          bg: 'bg-blue-50',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 mt-1">Resumen general de tu negocio</p>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 p-4 rounded-lg ${
                alert.type === 'danger'
                  ? 'bg-red-50 border border-red-200'
                  : 'bg-yellow-50 border border-yellow-200'
              }`}
            >
              {alert.type === 'danger' ? (
                <AlertCircle className="text-red-500 shrink-0" size={20} />
              ) : (
                <AlertTriangle className="text-yellow-500 shrink-0" size={20} />
              )}
              <div>
                <p
                  className={`font-medium text-sm ${
                    alert.type === 'danger' ? 'text-red-800' : 'text-yellow-800'
                  }`}
                >
                  {alert.title}
                </p>
                <p
                  className={`text-sm ${
                    alert.type === 'danger' ? 'text-red-600' : 'text-yellow-600'
                  }`}
                >
                  {alert.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.title} className="card flex items-start gap-4">
            <div className={`p-3 rounded-lg ${card.bg}`}>
              <card.icon className={card.color} size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.title}</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {summary && summary.total_income > 0 && (
        <div className="card">
          <p className="text-sm text-gray-500 mb-1">Margen de ganancia</p>
          <div className="flex items-center gap-3">
            <div className="flex-1 bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full ${
                  summary.profit_margin >= 0 ? 'bg-green-500' : 'bg-red-500'
                }`}
                style={{ width: `${Math.min(Math.max(summary.profit_margin, 0), 100)}%` }}
              />
            </div>
            <span className="text-sm font-medium">{summary.profit_margin}%</span>
          </div>
        </div>
      )}

      {salesChart.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Ventas por día</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => formatMoney(value)}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Bar dataKey="total_sales" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Ventas" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
