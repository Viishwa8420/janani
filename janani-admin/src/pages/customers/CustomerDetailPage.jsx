import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCustomerBills } from '../../api';
import { ArrowLeft, Phone, Receipt, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCustomerBills(id)
      .then(res => setData(res.data.data))
      .catch(() => toast.error('Customer data load nahi hua'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="space-y-4">
      <div className="h-32 bg-gray-100 rounded-2xl animate-pulse" />
      <div className="h-64 bg-gray-100 rounded-2xl animate-pulse" />
    </div>
  );

  if (!data) return <p className="text-gray-400 text-center py-20">Customer not found</p>;

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/customers')} className="btn-secondary p-2.5">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Customer Detail</h1>
      </div>

      {/* Customer Info */}
      <div className="card flex flex-col sm:flex-row gap-6">
        <div className="flex-1">
          <h2 className="text-xl font-bold text-gray-800">{data.customer.name}</h2>
          <p className="text-gray-400 flex items-center gap-1 mt-1"><Phone size={14} /> {data.customer.phone}</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-blue-600">{data.totalBills}</p>
            <p className="text-xs text-blue-400 mt-1">Total Bills</p>
          </div>
          <div className="bg-green-50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-green-600">₹{data.totalSpent}</p>
            <p className="text-xs text-green-400 mt-1">Total Spent</p>
          </div>
        </div>
      </div>

      {/* Bills History */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Receipt size={18} className="text-primary-500" />
            Bill History
          </h3>
        </div>
        {data.bills.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Receipt size={40} className="mx-auto mb-2 opacity-20" />
            <p>Abhi tak koi bill nahi</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.bills.map(bill => (
              <div key={bill._id} className="px-5 py-4 hover:bg-gray-50 transition">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-800">{bill.billNumber}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(bill.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-800 flex items-center gap-1">
                      <IndianRupee size={14} />{bill.totalAmount}
                    </p>
                    <span className={
                      bill.paymentStatus === 'Paid' ? 'badge-green' :
                      bill.paymentStatus === 'Pending' ? 'badge-red' : 'badge-yellow'
                    }>{bill.paymentStatus}</span>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {bill.items.map((item, i) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                      {item.name} ×{item.quantity}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
