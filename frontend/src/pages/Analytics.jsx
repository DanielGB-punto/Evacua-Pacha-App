import { useState, useEffect } from 'react';
import { dashboardApi } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  Area,
  AreaChart,
} from 'recharts';

function formatMoney(n) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n);
}

const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];

export default function Analytics() {
  const [salesByPeriod, setSalesByPeriod] = useState([]);
  const [costsDistribution, setCostsDistribution] = useState([]);
  const [profitTrend, setProfitTrend] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const [sp, cd, pt, tp] = await Promise.all([
        dashboardApi.getSalesByPeriod({ period }),
        dashboardApi.getCostsDistribution(),
        dashboardApi.getProfitTrend({ period }),
        dashboardApi.getTopProducts({ limit: 5 }),
      ]);
      setSalesByPeriod(sp);
      setCostsDistribution(cd);
      setProfitTrend(pt);
      setTopProducts(tp);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, [period]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const hasData = salesByPeriod.length > 0 || costsDistribution.length > 0 || profitTrend.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Análisis</h2>
          <p className="text-gray-500 mt-1">Gráficos y tendencias de tu negocio</p>
        </div>
        <div className="flex gap-2">
          {[
            { value: 'daily', label: 'Diario' },
            { value: 'weekly', label: 'Semanal' },
            { value: 'monthly', label: 'Mensual' },
          ].map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                period === p.value ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {!hasData && (
        <div className="card py-16 text-center text-gray-400">
          <p className="text-lg">No hay datos suficientes para generar gráficos.</p>
          <p className="mt-2">Registra ventas y costos para ver el análisis.</p>
        </div>
      )}

      {salesByPeriod.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Ventas por período</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByPeriod}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => formatMoney(value)} />
                <Bar dataKey="total_sales" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Ventas ($)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {costsDistribution.length > 0 && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Distribución de costos</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={costsDistribution}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ category, percent }) => `${category} (${(percent * 100).toFixed(0)}%)`}
                  >
                    {costsDistribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatMoney(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {topProducts.length > 0 && (
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Productos más vendidos</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={100} />
                  <Tooltip formatter={(value) => formatMoney(value)} />
                  <Bar dataKey="total_revenue" fill="#10b981" radius={[0, 4, 4, 0]} name="Ingresos ($)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {profitTrend.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Tendencia de ganancias</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={profitTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => formatMoney(value)} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="income"
                  stackId="1"
                  stroke="#3b82f6"
                  fill="#dbeafe"
                  name="Ingresos"
                />
                <Area
                  type="monotone"
                  dataKey="costs"
                  stackId="2"
                  stroke="#ef4444"
                  fill="#fee2e2"
                  name="Costos"
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Ganancia"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
