import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBill, updatePaymentStatus } from '../../api';
import { ArrowLeft, Printer, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';

export default function BillDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payModal, setPayModal] = useState(false);
  const [payStatus, setPayStatus] = useState('Paid');

  useEffect(() => {
    getBill(id)
      .then(res => setBill(res.data.data))
      .catch(() => toast.error('Bill load nahi hua'))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePayUpdate = async () => {
    try {
      await updatePaymentStatus(bill._id, {
        paymentStatus: payStatus,
        paidAmount: bill.totalAmount
      });
      toast.success('Payment status updated');
      setPayModal(false);
      const res = await getBill(id);
      setBill(res.data.data);
    } catch { toast.error('Error aaya'); }
  };

  const handlePrint = () => window.print();

  if (loading) return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {[...Array(4)].map((_, i) => <div key={i} className="bg-gray-100 rounded-2xl h-24 animate-pulse" />)}
    </div>
  );

  if (!bill) return (
    <div className="text-center py-20 text-gray-400">
      <p>Bill not found</p>
      <button onClick={() => navigate('/bills')} className="btn-secondary mt-4">Wapas jao</button>
    </div>
  );

  const customerName = bill.customer?.name || bill.walkInCustomer?.name || 'Walk-in Customer';
  const customerPhone = bill.customer?.phone || bill.walkInCustomer?.phone || '';

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/bills')} className="btn-secondary p-2.5">
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Bill Detail</h1>
        </div>
        <div className="flex gap-2">
          {bill.paymentStatus !== 'Paid' && (
            <button onClick={() => { setPayModal(true); setPayStatus('Paid'); }}
              className="btn-primary flex items-center gap-2">
              <IndianRupee size={16} /> Payment Update
            </button>
          )}
          <button onClick={handlePrint} className="btn-secondary flex items-center gap-2">
            <Printer size={16} /> Print
          </button>
        </div>
      </div>

      {/* Bill Card */}
      <div className="card space-y-6" id="bill-print">
        {/* Shop Header */}
        <div className="text-center border-b pb-4">
          <h2 className="text-2xl font-bold text-gray-800">Janani Stationary</h2>
          <p className="text-gray-400 text-sm">Surat, Gujarat</p>
        </div>

        {/* Bill Info */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Bill Number</p>
            <p className="font-bold text-primary-600 text-lg">{bill.billNumber}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Date</p>
            <p className="font-semibold text-gray-700">
              {new Date(bill.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Customer</p>
            <p className="font-semibold text-gray-800">{customerName}</p>
            {customerPhone && <p className="text-sm text-gray-400">{customerPhone}</p>}
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Payment</p>
            <p className="font-semibold text-gray-700">{bill.paymentMethod}</p>
            <span className={
              bill.paymentStatus === 'Paid' ? 'badge-green' :
              bill.paymentStatus === 'Pending' ? 'badge-red' : 'badge-yellow'
            }>{bill.paymentStatus}</span>
          </div>
        </div>

        {/* Items Table */}
        <div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-2 font-semibold text-gray-600">Item</th>
                <th className="text-center py-2 font-semibold text-gray-600">Qty</th>
                <th className="text-right py-2 font-semibold text-gray-600">Price</th>
                <th className="text-right py-2 font-semibold text-gray-600">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bill.items.map((item, i) => (
                <tr key={i}>
                  <td className="py-2.5 text-gray-800">{item.name}</td>
                  <td className="py-2.5 text-center text-gray-600">{item.quantity}</td>
                  <td className="py-2.5 text-right text-gray-600">₹{item.price}</td>
                  <td className="py-2.5 text-right font-semibold text-gray-800">₹{item.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span>
            <span>₹{bill.subtotal}</span>
          </div>
          {bill.discount > 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Discount</span>
              <span>-₹{bill.discount}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg text-gray-800 border-t pt-2">
            <span>Total Amount</span>
            <span>₹{bill.totalAmount}</span>
          </div>
        </div>

        {/* Notes */}
        {bill.notes && (
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-400 font-semibold mb-1">NOTES</p>
            <p className="text-sm text-gray-600">{bill.notes}</p>
          </div>
        )}

        <div className="text-center text-xs text-gray-400 border-t pt-4">
          Aapka shukriya! — Janani Stationary Shop
        </div>
      </div>

      {/* Payment Modal */}
      <Modal open={payModal} onClose={() => setPayModal(false)} title="Payment Update" size="sm">
        <div className="space-y-4">
          <p className="text-gray-600 text-sm">
            Bill: <strong>{bill.billNumber}</strong> — ₹{bill.totalAmount}
          </p>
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
            <button onClick={() => setPayModal(false)} className="btn-secondary flex-1">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
