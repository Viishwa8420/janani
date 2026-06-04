import { useState, useEffect } from 'react';
import { getTodaySummary, getAdminProducts, getCustomers, getPendingDues } from '../api';
import StatCard from '../components/ui/StatCard';
import { IndianRupee, ShoppingBag, Package, Users, Truck, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { admin } = useAuth();
  const [summary, setSummary] = useState(null);
  const [stats, setStats] = useState({ products: 0, customers: 0, pendingDue: 0, overdueCount: 0 });
  const [loading, setLoading] = useState(true);
  const [recentBills, setRecentBills] = useState([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [summaryRes, productsRes, duesRes] = await Promise.all([
          getTodaySummary(),
          getAdminProducts({ limit: 5 }),
          getPendingDues(),
        ]);

        setSummary(summaryRes.data.data);
        setStats(prev => ({
          ...prev,
          products: productsRes.data.data.pagination.total,
          pendingDue: duesRes.data.data.totalPendingAmount,
          overdueCount: duesRes.data.data.overdueCount,
        }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Suprabhat' : now.getHours() < 17 ? 'Kem Cho' : 'Shubbh Sanjh';

  if (loading) return (
    <div className="space-y-6">
      <div className="h-8 w-64 bg-gray-200 rounded-xl animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="bg-gray-100 rounded-2xl h-32 animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {greeting}, {admin?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link to="/bills/new" className="btn-primary flex items-center gap-2 hidden sm:flex">
          <ShoppingBag size={18} />
          Naya Bill
        </Link>
      </div>

      {/* Today Stats */}
      <div>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Aaj Ka Report</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Aaj Ki Sales"
            value={'₹' + (summary?.totalSales || 0).toLocaleString('en-IN')}
            subtitle={'Cash: ₹' + (summary?.cashSales || 0)}
            icon={IndianRupee}
            color="green"
          />
          <StatCard
            title="Aaj Ke Bills"
            value={summary?.totalBills || 0}
            subtitle="Total transactions"
            icon={ShoppingBag}
            color="blue"
          />
          <StatCard
            title="UPI Sales"
            value={'₹' + (summary?.upiSales || 0).toLocaleString('en-IN')}
            subtitle="Online payments"
            icon={TrendingUp}
            color="purple"
          />
          <StatCard
            title="Pending Amount"
            value={'₹' + (summary?.pendingAmount || 0).toLocaleString('en-IN')}
            subtitle="Collect karna hai"
            icon={Clock}
            color={summary?.pendingAmount > 0 ? 'orange' : 'green'}
          />
        </div>
      </div>

      {/* Overall Stats */}
      <div>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Overall Stats</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title="Total Products"
            value={stats.products}
            subtitle="Catalogue mein"
            icon={Package}
            color="blue"
          />
          <StatCard
            title="Wholeseller Due"
            value={'₹' + stats.pendingDue.toLocaleString('en-IN')}
            subtitle={stats.overdueCount > 0 ? `${stats.overdueCount} overdue!` : 'Sab sahi hai'}
            icon={Truck}
            color={stats.overdueCount > 0 ? 'red' : 'green'}
          />
          <StatCard
            title="Overdue Payments"
            value={stats.overdueCount}
            subtitle="Wholesellers ko dene hain"
            icon={AlertTriangle}
            color={stats.overdueCount > 0 ? 'red' : 'green'}
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { to: '/bills/new', icon: ShoppingBag, label: 'Naya Bill', color: 'bg-blue-500' },
            { to: '/products/add', icon: Package, label: 'Product Add', color: 'bg-green-500' },
            { to: '/customers/add', icon: Users, label: 'Customer Add', color: 'bg-purple-500' },
            { to: '/wholesellers', icon: Truck, label: 'Wholeseller', color: 'bg-orange-500' },
          ].map(({ to, icon: Icon, label, color }) => (
            <Link key={to} to={to}
              className="flex flex-col items-center gap-2 bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition group">
              <div className={`${color} p-3 rounded-xl group-hover:scale-110 transition`}>
                <Icon size={20} className="text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
