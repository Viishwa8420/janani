import { useState, useEffect } from 'react';
import { getAdminProducts, softDeleteProduct, updateStock, toggleNewArrival } from '../../api';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Package, Star, StarOff, Upload, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/ui/Modal';

const CATEGORIES = ['Pathyapustak','Lakhani Samagri','Kala Samagri','Ramakada','Office Samagri','Bag & Accessories','Other'];

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [stockModal, setStockModal] = useState(null);
  const [newStock, setNewStock] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);
  const [toggling, setToggling] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      const res = await getAdminProducts(params);
      setProducts(res.data.data.products);
    } catch { toast.error('Products load nahi hue'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const t = setTimeout(fetchProducts, 400);
    return () => clearTimeout(t);
  // eslint-disable-next-line
  }, [search, category]);

  const handleDelete = async () => {
    try {
      await softDeleteProduct(deleteModal._id);
      toast.success(`"${deleteModal.name}" trash mein gaya`);
      setDeleteModal(null);
      fetchProducts();
    } catch { toast.error('Delete failed'); }
  };

  const handleStockUpdate = async () => {
    if (newStock === '' || Number(newStock) < 0) { toast.error('Valid stock daalo'); return; }
    try {
      await updateStock(stockModal._id, Number(newStock));
      toast.success('Stock updated!');
      setStockModal(null);
      fetchProducts();
    } catch { toast.error('Stock update failed'); }
  };

  // FIX: toggleNewArrival with loading state
  const handleToggleNew = async (id) => {
    setToggling(id);
    try {
      const res = await toggleNewArrival(id);
      toast.success(res.data.message);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error aaya');
    } finally {
      setToggling(null);
    }
  };

  // Stock filter
  const filteredProducts = products.filter(p => {
    if (stockFilter === 'out') return p.stock === 0;
    if (stockFilter === 'low') return p.stock > 0 && p.stock <= 5;
    if (stockFilter === 'ok') return p.stock > 5;
    return true;
  });

  const outOfStock = products.filter(p => p.stock === 0).length;
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= 5).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Products</h1>
          <p className="text-gray-400 text-sm">{products.length} products</p>
        </div>
        <div className="flex gap-2">
          <Link to="/products/bulk" className="btn-secondary flex items-center gap-2 text-sm">
            <Upload size={16} /> Bulk Upload
          </Link>
          <Link to="/products/add" className="btn-primary flex items-center gap-2">
            <Plus size={18} /> Add Product
          </Link>
        </div>
      </div>

      {/* Stock Alerts */}
      {(outOfStock > 0 || lowStock > 0) && (
        <div className="flex gap-3 flex-wrap">
          {outOfStock > 0 && (
            <button onClick={() => setStockFilter(stockFilter === 'out' ? '' : 'out')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition border ${stockFilter === 'out' ? 'bg-red-500 text-white border-red-500' : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'}`}>
              <AlertTriangle size={15} /> {outOfStock} Out of Stock
            </button>
          )}
          {lowStock > 0 && (
            <button onClick={() => setStockFilter(stockFilter === 'low' ? '' : 'low')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition border ${stockFilter === 'low' ? 'bg-yellow-500 text-white border-yellow-500' : 'bg-yellow-50 text-yellow-600 border-yellow-200 hover:bg-yellow-100'}`}>
              <AlertTriangle size={15} /> {lowStock} Low Stock (≤5)
            </button>
          )}
          {stockFilter && (
            <button onClick={() => setStockFilter('')}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition">
              Sab Dikho
            </button>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Product search karo..." className="input pl-9" />
        </div>
        <select value={category} onChange={e => setCategory(e.target.value)} className="input sm:w-48">
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-500">Product</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-500 hidden md:table-cell">Category</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-500 hidden sm:table-cell">Class</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-500">Price</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-500">Stock</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-500">Status</th>
                <th className="text-center px-5 py-3 font-semibold text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(7)].map((_, j) => (
                    <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                  ))}</tr>
                ))
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    <Package size={40} className="mx-auto mb-2 opacity-30" />
                    <p>Koi product nahi mila</p>
                  </td>
                </tr>
              ) : filteredProducts.map(p => (
                <tr key={p._id} className={`hover:bg-gray-50 transition ${p.stock === 0 ? 'bg-red-50/30' : p.stock <= 5 ? 'bg-yellow-50/30' : ''}`}>
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-800 line-clamp-1">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.subject !== 'General' ? p.subject : ''}</p>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <span className="badge-orange">{p.category}</span>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell text-gray-500">
                    {p.forClass?.length > 0 ? p.forClass.join(', ') : '—'}
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-gray-800">₹{p.price}</td>
                  <td className="px-5 py-4 text-center">
                    <button onClick={() => { setStockModal(p); setNewStock(String(p.stock)); }}
                      className={`font-semibold px-3 py-1 rounded-lg text-sm hover:opacity-80 transition ${p.stock === 0 ? 'text-red-600 bg-red-100' : p.stock <= 5 ? 'text-yellow-600 bg-yellow-100' : 'text-green-600 bg-green-100'}`}>
                      {p.stock === 0 ? '0 ⚠' : p.stock <= 5 ? `${p.stock} ↓` : p.stock}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <div className="flex items-center justify-center gap-1 flex-wrap">
                      {p.stock === 0
                        ? <span className="badge-red">Out of Stock</span>
                        : p.stock <= 5
                        ? <span className="badge-yellow">Low Stock</span>
                        : <span className="badge-green">Available</span>
                      }
                      {p.isNewArrival && <span className="badge-blue">NEW</span>}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => handleToggleNew(p._id)}
                        disabled={toggling === p._id}
                        className={`p-1.5 rounded-lg transition ${toggling === p._id ? 'opacity-40' : 'hover:bg-yellow-50'}`}
                        title={p.isNewArrival ? 'New arrival hatao' : 'New arrival mark karo'}
                      >
                        {p.isNewArrival
                          ? <StarOff size={16} className="text-yellow-500" />
                          : <Star size={16} className="text-gray-400 hover:text-yellow-500" />
                        }
                      </button>
                      <Link to={`/products/edit/${p._id}`}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition">
                        <Edit size={16} />
                      </Link>
                      <button onClick={() => setDeleteModal(p)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition">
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

      {/* Stock Update Modal */}
      <Modal open={!!stockModal} onClose={() => setStockModal(null)} title="Stock Update" size="sm">
        {stockModal && (
          <div className="space-y-4">
            <p className="text-gray-700 font-medium text-sm">{stockModal.name}</p>
            <div className="flex gap-4 text-sm">
              <span className="bg-gray-100 px-3 py-1 rounded-lg">Current: <strong>{stockModal.stock}</strong></span>
              <span className="bg-orange-50 px-3 py-1 rounded-lg text-orange-600">Alert at: ≤{stockModal.lowStockAlert || 5}</span>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Naya Stock</label>
              <input type="number" value={newStock} onChange={e => setNewStock(e.target.value)}
                min={0} className="input" placeholder="Stock quantity" />
            </div>
            <div className="flex gap-3">
              <button onClick={handleStockUpdate} className="btn-primary flex-1">Update Karo</button>
              <button onClick={() => setStockModal(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Modal */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Trash Mein Daalo?" size="sm">
        {deleteModal && (
          <div className="space-y-4">
            <p className="text-gray-600 text-sm">
              <strong>"{deleteModal.name}"</strong> trash mein jayega. Wahan se restore bhi kar sakte ho.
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
