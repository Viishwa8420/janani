import { useState, useEffect } from 'react';
import { getDeletedProducts, getDeletedBills, restoreProduct, restoreBill } from '../../api';
import { Trash2, RotateCcw, Package, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TrashPage() {
  const [tab, setTab] = useState('products');
  const [deletedProducts, setDeletedProducts] = useState([]);
  const [deletedBills, setDeletedBills] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [pRes, bRes] = await Promise.all([getDeletedProducts(), getDeletedBills()]);
      setDeletedProducts(pRes.data.data);
      setDeletedBills(bRes.data.data);
    } catch { toast.error('Load nahi hua'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleRestoreProduct = async (id, name) => {
    try {
      await restoreProduct(id);
      toast.success(`"${name}" restore ho gaya!`);
      fetchAll();
    } catch { toast.error('Restore failed'); }
  };

  const handleRestoreBill = async (id, billNumber) => {
    try {
      await restoreBill(id);
      toast.success(`Bill ${billNumber} restore ho gaya!`);
      fetchAll();
    } catch { toast.error('Restore failed'); }
  };

  const totalDeleted = deletedProducts.length + deletedBills.length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="bg-red-100 p-3 rounded-xl">
          <Trash2 size={24} className="text-red-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Trash</h1>
          <p className="text-gray-400 text-sm">{totalDeleted} deleted items — restore kar sakte ho</p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="card bg-amber-50 border-amber-200 p-4">
        <p className="text-amber-700 text-sm">
          💡 Yahan se aap deleted products aur bills dekh sakte hain aur unhe restore kar sakte hain. Restore karne ke baad woh wapas apni jagah aa jayenge.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => setTab('products')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition border-2 ${tab === 'products' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
          <Package size={16} />
          Products
          {deletedProducts.length > 0 && (
            <span className="badge-red">{deletedProducts.length}</span>
          )}
        </button>
        <button onClick={() => setTab('bills')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition border-2 ${tab === 'bills' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
          <FileText size={16} />
          Bills
          {deletedBills.length > 0 && (
            <span className="badge-red">{deletedBills.length}</span>
          )}
        </button>
      </div>

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="card p-0 overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : deletedProducts.length === 0 ? (
            <div className="text-center py-16">
              <Package size={48} className="mx-auto mb-3 text-gray-200" />
              <p className="text-gray-400 font-medium">Koi deleted product nahi hai</p>
              <p className="text-gray-300 text-sm mt-1">Sab products safe hain</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-500">Product</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-500 hidden md:table-cell">Category</th>
                  <th className="text-right px-5 py-3 font-semibold text-gray-500">Price</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-500 hidden sm:table-cell">Deleted On</th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {deletedProducts.map(p => (
                  <tr key={p._id} className="hover:bg-red-50/30 transition">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-600 line-clamp-1">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.subject !== 'General' ? p.subject : ''}</p>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="badge-orange">{p.category}</span>
                    </td>
                    <td className="px-5 py-4 text-right text-gray-600">₹{p.price}</td>
                    <td className="px-5 py-4 hidden sm:table-cell text-gray-400 text-xs">
                      {p.deletedAt ? new Date(p.deletedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button onClick={() => handleRestoreProduct(p._id, p.name)}
                        className="flex items-center gap-1.5 mx-auto bg-green-50 text-green-600 px-3 py-1.5 rounded-lg hover:bg-green-100 transition text-xs font-semibold">
                        <RotateCcw size={13} /> Restore
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Bills Tab */}
      {tab === 'bills' && (
        <div className="card p-0 overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : deletedBills.length === 0 ? (
            <div className="text-center py-16">
              <FileText size={48} className="mx-auto mb-3 text-gray-200" />
              <p className="text-gray-400 font-medium">Koi deleted bill nahi hai</p>
              <p className="text-gray-300 text-sm mt-1">Sab bills safe hain</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-500">Bill No.</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-500 hidden sm:table-cell">Customer</th>
                  <th className="text-right px-5 py-3 font-semibold text-gray-500">Amount</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-500 hidden md:table-cell">Deleted On</th>
                  <th className="text-center px-5 py-3 font-semibold text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {deletedBills.map(b => (
                  <tr key={b._id} className="hover:bg-red-50/30 transition">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-500">{b.billNumber}</p>
                      <p className="text-xs text-gray-400">{b.paymentMethod}</p>
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell text-gray-500">
                      {b.customer?.name || b.walkInCustomer?.name || 'Walk-in'}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-gray-600">₹{b.totalAmount}</td>
                    <td className="px-5 py-4 hidden md:table-cell text-gray-400 text-xs">
                      {b.deletedAt ? new Date(b.deletedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button onClick={() => handleRestoreBill(b._id, b.billNumber)}
                        className="flex items-center gap-1.5 mx-auto bg-green-50 text-green-600 px-3 py-1.5 rounded-lg hover:bg-green-100 transition text-xs font-semibold">
                        <RotateCcw size={13} /> Restore
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
