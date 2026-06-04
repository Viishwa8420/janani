import { useState, useEffect } from 'react';
import { getWholesellers, createWholeseller, updateWholeseller, addMaalAaya, addPaymentKiya, getWholeseller } from '../../api';
import { Plus, Search, Truck, IndianRupee, Package, ChevronDown, ChevronUp, Edit, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';

export default function WhosellersPage() {
  const [wholesellers, setWholesellers] = useState([]);
  const [totalDue, setTotalDue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [detail, setDetail] = useState(null);

  // Modals
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [maalModal, setMaalModal] = useState(null);
  const [payModal, setPayModal] = useState(null);

  // Forms
  const [addForm, setAddForm] = useState({ name: '', phone: '', shopName: '', address: '' });
  const [editForm, setEditForm] = useState({ name: '', phone: '', shopName: '', address: '', dueDate: '' });
  const [maalForm, setMaalForm] = useState({ invoiceNumber: '', note: '', items: [{ productName: '', quantity: '', pricePerUnit: '' }] });
  const [payForm, setPayForm] = useState({ amount: '', method: 'Cash', note: '' });
  const [saving, setSaving] = useState(false);

  const fetchWholesellers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      const res = await getWholesellers(params);
      setWholesellers(res.data.data.wholesellers);
      setTotalDue(res.data.data.totalDueAll);
    } catch { toast.error('Load nahi hua'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const t = setTimeout(fetchWholesellers, 400);
    return () => clearTimeout(t);
  // eslint-disable-next-line
  }, [search]);

  const handleExpand = async (id) => {
    if (expanded === id) { setExpanded(null); setDetail(null); return; }
    setExpanded(id);
    try {
      const res = await getWholeseller(id);
      setDetail(res.data.data);
    } catch {}
  };

  // ─── Add Wholeseller ──────────────────────────
  const handleAddWholeseller = async (e) => {
    e.preventDefault();
    if (!addForm.name || !addForm.phone) { toast.error('Naam aur phone required hai'); return; }
    setSaving(true);
    try {
      await createWholeseller(addForm);
      toast.success('Wholeseller add hua!');
      setAddModal(false);
      setAddForm({ name: '', phone: '', shopName: '', address: '' });
      fetchWholesellers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error aaya'); }
    finally { setSaving(false); }
  };

  // ─── Edit Wholeseller ─────────────────────────
  const openEditModal = (w) => {
    setEditForm({
      name: w.name,
      phone: w.phone,
      shopName: w.shopName || '',
      address: w.address || '',
      dueDate: w.dueDate ? new Date(w.dueDate).toISOString().split('T')[0] : ''
    });
    setEditModal(w);
  };

  const handleEditWholeseller = async (e) => {
    e.preventDefault();
    if (!editForm.name || !editForm.phone) { toast.error('Naam aur phone required hai'); return; }
    setSaving(true);
    try {
      await updateWholeseller(editModal._id, editForm);
      toast.success('Wholeseller update hua!');
      setEditModal(null);
      fetchWholesellers();
      if (expanded === editModal._id) {
        const res = await getWholeseller(editModal._id);
        setDetail(res.data.data);
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Error aaya'); }
    finally { setSaving(false); }
  };

  // ─── Maal Aaya ────────────────────────────────
  const addMaalItem = () => setMaalForm(prev => ({
    ...prev, items: [...prev.items, { productName: '', quantity: '', pricePerUnit: '' }]
  }));

  const removeMaalItem = (i) => {
    if (maalForm.items.length === 1) return;
    setMaalForm(prev => ({ ...prev, items: prev.items.filter((_, idx) => idx !== i) }));
  };

  const updateMaalItem = (i, field, val) => {
    const items = [...maalForm.items];
    items[i][field] = val;
    setMaalForm({ ...maalForm, items });
  };

  const maalTotal = maalForm.items.reduce((sum, i) =>
    sum + (Number(i.quantity) || 0) * (Number(i.pricePerUnit) || 0), 0);

  const handleMaalAaya = async (e) => {
    e.preventDefault();
    const validItems = maalForm.items.filter(i => i.productName && i.quantity && i.pricePerUnit);
    if (validItems.length === 0) { toast.error('Kam se kam ek item daalo'); return; }
    setSaving(true);
    try {
      const res = await addMaalAaya(maalModal._id, { ...maalForm, items: validItems });
      toast.success(res.data.message);
      setMaalModal(null);
      setMaalForm({ invoiceNumber: '', note: '', items: [{ productName: '', quantity: '', pricePerUnit: '' }] });
      fetchWholesellers();
      if (expanded === maalModal._id) {
        const r = await getWholeseller(maalModal._id);
        setDetail(r.data.data);
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Error aaya'); }
    finally { setSaving(false); }
  };

  // ─── Payment Ki ───────────────────────────────
  const handlePaymentKiya = async (e) => {
    e.preventDefault();
    if (!payForm.amount || Number(payForm.amount) <= 0) { toast.error('Valid amount daalo'); return; }
    setSaving(true);
    try {
      const res = await addPaymentKiya(payModal._id, payForm);
      toast.success(res.data.message);
      setPayModal(null);
      setPayForm({ amount: '', method: 'Cash', note: '' });
      fetchWholesellers();
      if (expanded === payModal._id) {
        const r = await getWholeseller(payModal._id);
        setDetail(r.data.data);
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Error aaya'); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Wholesellers</h1>
          <p className="text-gray-400 text-sm">
            Total due: <span className="text-red-500 font-semibold">₹{totalDue.toLocaleString('en-IN')}</span>
          </p>
        </div>
        <button onClick={() => setAddModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Wholeseller
        </button>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Naam ya phone se search..." className="input pl-9" />
        </div>
      </div>

      {/* Wholeseller Cards */}
      <div className="space-y-3">
        {loading ? [...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />
        )) : wholesellers.length === 0 ? (
          <div className="card text-center py-12 text-gray-400">
            <Truck size={40} className="mx-auto mb-2 opacity-20" />
            <p>Koi wholeseller nahi mila</p>
          </div>
        ) : wholesellers.map(w => (
          <div key={w._id} className="card p-0 overflow-hidden">
            {/* Main Row */}
            <div className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-gray-800">{w.name}</h3>
                    {w.dueDate && new Date(w.dueDate) < new Date() && w.totalDue > 0 && (
                      <span className="badge-red">Overdue!</span>
                    )}
                    {w.dueDate && (
                      <span className="text-xs text-gray-400">
                        Due: {new Date(w.dueDate).toLocaleDateString('en-IN')}
                      </span>
                    )}
                  </div>
                  {w.shopName && <p className="text-sm text-gray-500">{w.shopName}</p>}
                  <p className="text-sm text-gray-400">{w.phone}</p>
                  {w.address && <p className="text-xs text-gray-400">{w.address}</p>}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                  <div className="text-center hidden sm:block bg-gray-50 rounded-xl px-3 py-2">
                    <p className="text-xs text-gray-400">Maal Aaya</p>
                    <p className="font-bold text-gray-700 text-sm">₹{w.totalMaalAaya.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-center hidden sm:block bg-green-50 rounded-xl px-3 py-2">
                    <p className="text-xs text-green-400">Diya</p>
                    <p className="font-bold text-green-600 text-sm">₹{w.totalPaymentKiya.toLocaleString('en-IN')}</p>
                  </div>
                  <div className={"text-center rounded-xl px-3 py-2 " + (w.totalDue > 0 ? 'bg-red-50' : 'bg-green-50')}>
                    <p className={"text-xs " + (w.totalDue > 0 ? 'text-red-400' : 'text-green-400')}>Baaki Due</p>
                    <p className={"font-bold text-sm " + (w.totalDue > 0 ? 'text-red-600' : 'text-green-600')}>
                      ₹{w.totalDue.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 mt-4 flex-wrap">
                <button onClick={() => setMaalModal(w)}
                  className="flex items-center gap-1.5 text-sm bg-blue-50 text-blue-600 px-3 py-2 rounded-xl hover:bg-blue-100 transition font-medium">
                  <Package size={15} /> Maal Aaya
                </button>
                {w.totalDue > 0 && (
                  <button onClick={() => { setPayModal(w); setPayForm({ amount: '', method: 'Cash', note: '' }); }}
                    className="flex items-center gap-1.5 text-sm bg-green-50 text-green-600 px-3 py-2 rounded-xl hover:bg-green-100 transition font-medium">
                    <IndianRupee size={15} /> Payment Ki
                  </button>
                )}
                {/* FIX 3: Edit button */}
                <button onClick={() => openEditModal(w)}
                  className="flex items-center gap-1.5 text-sm bg-orange-50 text-orange-600 px-3 py-2 rounded-xl hover:bg-orange-100 transition font-medium">
                  <Edit size={15} /> Edit
                </button>
                <button onClick={() => handleExpand(w._id)}
                  className="flex items-center gap-1.5 text-sm bg-gray-100 text-gray-600 px-3 py-2 rounded-xl hover:bg-gray-200 transition font-medium ml-auto">
                  {expanded === w._id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  History
                </button>
              </div>
            </div>

            {/* Expanded History */}
            {expanded === w._id && detail && detail._id === w._id && (
              <div className="border-t border-gray-100 bg-gray-50 p-4 space-y-4">
                {detail.maalAayaRecords?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-600 mb-2">📦 Maal Aaya Records</h4>
                    <div className="space-y-2">
                      {detail.maalAayaRecords.slice().reverse().map(r => (
                        <div key={r._id} className="bg-white rounded-xl p-3 text-sm">
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-400">{new Date(r.date).toLocaleDateString('en-IN')}</span>
                            <span className="font-bold text-gray-800">₹{r.totalAmount.toLocaleString('en-IN')}</span>
                          </div>
                          {r.invoiceNumber && <p className="text-xs text-gray-400 mb-1">Invoice: {r.invoiceNumber}</p>}
                          {r.note && <p className="text-xs text-gray-400 mb-1">{r.note}</p>}
                          <div className="flex flex-wrap gap-1">
                            {r.items.map((item, i) => (
                              <span key={i} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                                {item.productName} ×{item.quantity} @₹{item.pricePerUnit}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {detail.paymentKiyaRecords?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-600 mb-2">💰 Payment Records</h4>
                    <div className="space-y-2">
                      {detail.paymentKiyaRecords.slice().reverse().map(r => (
                        <div key={r._id} className="bg-white rounded-xl p-3 text-sm flex justify-between items-center">
                          <div>
                            <p className="text-gray-600 font-medium">₹{r.amount.toLocaleString('en-IN')}</p>
                            <p className="text-xs text-gray-400">{r.method} — {new Date(r.date).toLocaleDateString('en-IN')}</p>
                            {r.note && <p className="text-xs text-gray-400">{r.note}</p>}
                          </div>
                          <span className="badge-green">Paid</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!detail.maalAayaRecords?.length && !detail.paymentKiyaRecords?.length && (
                  <p className="text-center text-gray-400 text-sm py-4">Abhi koi record nahi hai</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Modal */}
      <Modal open={addModal} onClose={() => setAddModal(false)} title="Naya Wholeseller" size="sm">
        <form onSubmit={handleAddWholeseller} className="space-y-4" noValidate>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Naam *</label>
            <input value={addForm.name} onChange={e => setAddForm({...addForm, name: e.target.value})}
              placeholder="Wholeseller ka naam" className="input" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Phone *</label>
            <input value={addForm.phone} onChange={e => setAddForm({...addForm, phone: e.target.value})}
              placeholder="10 digit phone" maxLength={10} className="input" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Shop Name</label>
            <input value={addForm.shopName} onChange={e => setAddForm({...addForm, shopName: e.target.value})}
              placeholder="Shop naam" className="input" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Address</label>
            <input value={addForm.address} onChange={e => setAddForm({...addForm, address: e.target.value})}
              placeholder="Address" className="input" />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Adding...' : 'Add Karo'}
            </button>
            <button type="button" onClick={() => setAddModal(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal — FIX 3 */}
      <Modal open={!!editModal} onClose={() => setEditModal(null)} title={`Edit — ${editModal?.name}`} size="sm">
        <form onSubmit={handleEditWholeseller} className="space-y-4" noValidate>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Naam *</label>
            <input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})}
              placeholder="Naam" className="input" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Phone *</label>
            <input value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})}
              placeholder="Phone" maxLength={10} className="input" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Shop Name</label>
            <input value={editForm.shopName} onChange={e => setEditForm({...editForm, shopName: e.target.value})}
              placeholder="Shop naam" className="input" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Address</label>
            <input value={editForm.address} onChange={e => setEditForm({...editForm, address: e.target.value})}
              placeholder="Address" className="input" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Due Date</label>
            <input type="date" value={editForm.dueDate} onChange={e => setEditForm({...editForm, dueDate: e.target.value})}
              className="input" />
            <p className="text-xs text-gray-400 mt-1">Kab tak payment deni hai</p>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? 'Saving...' : <><Save size={16} /> Update Karo</>}
            </button>
            <button type="button" onClick={() => setEditModal(null)} className="btn-secondary flex-1 flex items-center justify-center gap-2">
              <X size={16} /> Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Maal Aaya Modal */}
      <Modal open={!!maalModal} onClose={() => setMaalModal(null)} title={`Maal Aaya — ${maalModal?.name}`} size="lg">
        <form onSubmit={handleMaalAaya} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Invoice Number</label>
              <input value={maalForm.invoiceNumber} onChange={e => setMaalForm({...maalForm, invoiceNumber: e.target.value})}
                placeholder="INV-001 (optional)" className="input" />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Note</label>
              <input value={maalForm.note} onChange={e => setMaalForm({...maalForm, note: e.target.value})}
                placeholder="Optional" className="input" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-gray-600">Items *</label>
              <button type="button" onClick={addMaalItem}
                className="text-xs text-primary-500 hover:underline font-medium">
                + Item Add Karo
              </button>
            </div>
            <div className="space-y-2">
              {maalForm.items.map((item, i) => (
                <div key={i} className="grid grid-cols-7 gap-2 items-center">
                  <input value={item.productName} onChange={e => updateMaalItem(i, 'productName', e.target.value)}
                    placeholder="Product naam" className="input col-span-3" />
                  <input type="number" value={item.quantity} onChange={e => updateMaalItem(i, 'quantity', e.target.value)}
                    placeholder="Qty" min={1} className="input col-span-1" />
                  <input type="number" value={item.pricePerUnit} onChange={e => updateMaalItem(i, 'pricePerUnit', e.target.value)}
                    placeholder="₹/unit" min={0} className="input col-span-2" />
                  <button type="button" onClick={() => removeMaalItem(i)}
                    disabled={maalForm.items.length === 1}
                    className="text-red-400 hover:text-red-600 disabled:opacity-20 col-span-1 flex justify-center">
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
            {maalTotal > 0 && (
              <div className="mt-3 bg-blue-50 rounded-xl p-3 text-sm text-right">
                <span className="text-blue-600 font-bold">
                  Total: ₹{maalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving...' : 'Maal Record Add Karo'}
            </button>
            <button type="button" onClick={() => setMaalModal(null)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Payment Ki Modal */}
      <Modal open={!!payModal} onClose={() => setPayModal(null)} title={`Payment Ki — ${payModal?.name}`} size="sm">
        {payModal && (
          <form onSubmit={handlePaymentKiya} className="space-y-4" noValidate>
            <div className="bg-red-50 rounded-xl p-3 text-sm">
              <p className="text-red-600">Baaki Due: <strong>₹{payModal.totalDue.toLocaleString('en-IN')}</strong></p>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Amount (₹) *</label>
              <input type="number" value={payForm.amount} onChange={e => setPayForm({...payForm, amount: e.target.value})}
                placeholder="Kitna diya" min={1} max={payModal.totalDue} className="input" />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Method</label>
              <select value={payForm.method} onChange={e => setPayForm({...payForm, method: e.target.value})} className="input">
                <option>Cash</option>
                <option>UPI</option>
                <option>Bank Transfer</option>
                <option>Cheque</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Note</label>
              <input value={payForm.note} onChange={e => setPayForm({...payForm, note: e.target.value})}
                placeholder="Optional" className="input" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saving...' : 'Payment Record Karo'}
              </button>
              <button type="button" onClick={() => setPayModal(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
