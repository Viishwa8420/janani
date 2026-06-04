import { useState, useEffect } from 'react';
import { getCustomers, createCustomer, adminResetPassword } from '../../api';
import { Plus, Search, Phone, RefreshCw, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';
import { Link } from 'react-router-dom';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [addModal, setAddModal] = useState(false);
  const [resetModal, setResetModal] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await getCustomers();
      setCustomers(res.data.data || []);
    } catch { toast.error('Customers load nahi hue'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCustomers(); }, []);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name required hai';
    if (!form.phone || !/^[6-9]\d{9}$/.test(form.phone)) e.phone = 'Valid 10 digit phone daalo';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const res = await createCustomer(form);
      toast.success(`Customer banaya! Default password: ${res.data.data.defaultPassword}`);
      setAddModal(false);
      setForm({ name: '', phone: '' });
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error aaya');
    } finally { setSaving(false); }
  };

  const handleReset = async () => {
    try {
      await adminResetPassword(resetModal._id);
      toast.success(`${resetModal.name} ka password reset hua — Default: JANANI@1234`);
      setResetModal(null);
    } catch { toast.error('Reset failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
          <p className="text-gray-400 text-sm">{customers.length} registered customers</p>
        </div>
        <button onClick={() => setAddModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Naya Customer
        </button>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Naam ya phone se search karo..." className="input pl-9" />
        </div>
      </div>

      {/* List */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-500">Customer</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-500 hidden sm:table-cell">Phone</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-500">Password Status</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-500 hidden md:table-cell">Joined</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(5)].map((_, j) => (
                    <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-400">
                    Koi customer nahi mila
                  </td>
                </tr>
              ) : filtered.map(c => (
                <tr key={c._id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-800">{c.name}</p>
                    <p className="text-xs text-gray-400 sm:hidden">{c.phone}</p>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell text-gray-600">
                    <span className="flex items-center gap-1"><Phone size={14} /> {c.phone}</span>
                  </td>
                  <td className="px-5 py-4 text-center">
                    {c.isPasswordReset
                      ? <span className="badge-green">Set Kar Diya</span>
                      : <span className="badge-yellow">Default Hai</span>
                    }
                  </td>
                  <td className="px-5 py-4 text-center text-gray-400 hidden md:table-cell">
                    {new Date(c.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link to={`/customers/${c._id}`}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition" title="Bill history">
                        <Eye size={16} />
                      </Link>
                      <button onClick={() => setResetModal(c)}
                        className="p-1.5 rounded-lg hover:bg-orange-50 text-orange-500 transition" title="Password reset">
                        <RefreshCw size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      <Modal open={addModal} onClose={() => { setAddModal(false); setErrors({}); }} title="Naya Customer Banao" size="sm">
        <form onSubmit={handleCreate} className="space-y-4" noValidate>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Customer Ka Naam *</label>
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
              placeholder="Poora naam" className={"input " + (errors.name ? 'border-red-300' : '')} />
            {errors.name && <p className="text-red-500 text-xs mt-1">⚠ {errors.name}</p>}
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Phone Number *</label>
            <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
              placeholder="10 digit phone" maxLength={10}
              className={"input " + (errors.phone ? 'border-red-300' : '')} />
            {errors.phone && <p className="text-red-500 text-xs mt-1">⚠ {errors.phone}</p>}
          </div>
          <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
            💡 Default password automatically set hoga: <strong>JANANI@1234</strong>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Creating...' : 'Customer Banao'}
            </button>
            <button type="button" onClick={() => setAddModal(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal open={!!resetModal} onClose={() => setResetModal(null)} title="Password Reset?" size="sm">
        {resetModal && (
          <div className="space-y-4">
            <p className="text-gray-600 text-sm">
              <strong>{resetModal.name}</strong> ka password default <strong>JANANI@1234</strong> pe reset hoga. Customer dobara login karke naya password set karega.
            </p>
            <div className="flex gap-3">
              <button onClick={handleReset} className="btn-primary flex-1">Haan, Reset Karo</button>
              <button onClick={() => setResetModal(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
