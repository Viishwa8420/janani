import { useState, useEffect } from 'react';
import { getBills, updatePaymentStatus, softDeleteBill } from '../../api';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Eye, IndianRupee, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';

export default function BillsPage() {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [payModal, setPayModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [payStatus, setPayStatus] = useState('Paid');

  const fetchBills = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.paymentStatus = statusFilter;
      const res = await getBills(params);
      setBills(res.data.data.bills);
    } catch { toast.error('Bills load nahi hue'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const t = setTimeout(fetchBills, 400);
    return () => clearTimeout(t);
  // eslint-disable-next-line
  }, [search, statusFilter]);

  const handlePayUpdate = async () => {
    try {
      await updatePaymentStatus(payModal._id, { paymentStatus: payStatus, paidAmount: payModal.totalAmount });
      toast.success('Payment status updated');
      setPayModal(null);
      fetchBills();
    } catch { toast.error('Error aaya'); }
  };

  const handleDelete = async () => {
    try {
      await softDeleteBill(deleteModal._id);
      toast.success(`Bill ${deleteModal.billNumber} trash mein gaya`);
      setDeleteModal(null);
      fetchBills();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Bills</h1>
          <p className="text-gray-400 text-sm">{bills.length} bills</p>
        </div>
        <Link to="/bills/new" className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Naya Bill
        </Link>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Bill number se search..." className="input pl-9" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input sm:w-40">
          <option value="">All Status</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Partial">Partial</option>
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-500">Bill No.</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-500 hidden sm:table-cell">Customer</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-500 hidden md:table-cell">Date</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-500">Amount</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-500">Payment</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(6)].map((_, j) => (
                    <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}</tr>
                ))
              ) : bills.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">Koi bill nahi mila</td></tr>
              ) : bills.map(b => (
                <tr key={b._id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-orange-500">{b.billNumber}</p>
                    <p className="text-xs text-gray-400">{b.paymentMethod}</p>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell text-gray-700">
                    {b.customer?.name || b.walkInCustomer?.name || 'Walk-in'}
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell text-gray-400">
                    {new Date(b.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-5 py-4 text-right font-bold text-gray-800">₹{b.totalAmount}</td>
                  <td className="px-5 py-4 text-center">
                    <span className={b.paymentStatus === 'Paid' ? 'badge-green' : b.paymentStatus === 'Pending' ? 'badge-red' : 'badge-yellow'}>
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => navigate(`/bills/${b._id}`)}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition" title="Bill dekho">
                        <Eye size={16} />
                      </button>
                      {b.paymentStatus !== 'Paid' && (
                        <button onClick={() => { setPayModal(b); setPayStatus('Paid'); }}
                          className="p-1.5 rounded-lg hover:bg-green-50 text-green-500 transition" title="Payment update">
                          <IndianRupee size={16} />
                        </button>
                      )}
                      <button onClick={() => setDeleteModal(b)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition" title="Trash">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!payModal} onClose={() => setPayModal(null)} title="Payment Update" size="sm">
        {payModal && (
          <div className="space-y-4">
            <p className="text-gray-600 text-sm">Bill: <strong>{payModal.billNumber}</strong> — ₹{payModal.totalAmount}</p>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Payment Status</label>
              <select value={payStatus} onChange={e => setPayStatus(e.target.value)} className="input">
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button onClick={handlePayUpdate} className="btn-primary flex-1">Update Karo</button>
              <button onClick={() => setPayModal(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Trash Mein Daalo?" size="sm">
        {deleteModal && (
          <div className="space-y-4">
            <p className="text-gray-600 text-sm">
              Bill <strong>{deleteModal.billNumber}</strong> trash mein jayega. Wahan se restore bhi kar sakte ho.
            </p>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="btn-danger flex-1">Trash Mein Daalo</button>
              <button onClick={() => setDeleteModal(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
