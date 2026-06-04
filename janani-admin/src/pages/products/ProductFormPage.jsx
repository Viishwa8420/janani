import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createProduct, updateProduct, getAdminProducts } from '../../api';
import { ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ['Pathyapustak','Lakhani Samagri','Kala Samagri','Ramakada','Office Samagri','Bag & Accessories','Other'];
const SUBJECTS = ['Gujarati','Hindi','English','Maths','Science','Social Science','Sanskrit','Drawing','General','All'];
const CLASSES = [1,2,3,4,5,6,7,8,9,10];

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState({
    name: '', description: '', price: '', stock: '',
    category: '', subject: 'General',
    forClass: [], isNewArrival: false
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      getAdminProducts({ search: '' }).then(res => {
        const p = res.data.data.products.find(p => p._id === id);
        if (p) setForm({
          name: p.name, description: p.description || '',
          price: p.price, stock: p.stock,
          category: p.category, subject: p.subject,
          forClass: p.forClass || [], isNewArrival: p.isNewArrival
        });
      });
    }
  // eslint-disable-next-line
  }, [id]);

  const toggleClass = (c) => {
    setForm(prev => ({
      ...prev,
      forClass: prev.forClass.includes(c)
        ? prev.forClass.filter(x => x !== c)
        : [...prev.forClass, c].sort((a, b) => a - b)
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name required hai';
    if (!form.price || Number(form.price) <= 0) e.price = 'Valid price daalo';
    if (form.stock === '' || Number(form.stock) < 0) e.stock = 'Valid stock daalo';
    if (!form.category) e.category = 'Category select karo';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const data = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (isEdit) {
        await updateProduct(id, data);
        toast.success('Product updated!');
      } else {
        await createProduct(data);
        toast.success('Product add hua!');
      }
      navigate('/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error aaya');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/products')} className="btn-secondary p-2.5">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{isEdit ? 'Product Edit' : 'Naya Product'}</h1>
          <p className="text-gray-400 text-sm">{isEdit ? 'Product update karo' : 'Naya product add karo'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        {/* Name */}
        <div>
          <label className="text-sm font-semibold text-gray-600 block mb-2">Product Name *</label>
          <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
            placeholder="Product ka naam" className={"input " + (errors.name ? 'border-red-300' : '')} />
          {errors.name && <p className="text-red-500 text-xs mt-1">⚠ {errors.name}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="text-sm font-semibold text-gray-600 block mb-2">Description</label>
          <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
            placeholder="Product ki thodi jankari (optional)" rows={3}
            className="input resize-none" />
        </div>

        {/* Price + Stock */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Price (₹) *</label>
            <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})}
              placeholder="0" min={0} className={"input " + (errors.price ? 'border-red-300' : '')} />
            {errors.price && <p className="text-red-500 text-xs mt-1">⚠ {errors.price}</p>}
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-600 block mb-2">Stock *</label>
            <input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})}
              placeholder="0" min={0} className={"input " + (errors.stock ? 'border-red-300' : '')} />
            {errors.stock && <p className="text-red-500 text-xs mt-1">⚠ {errors.stock}</p>}
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="text-sm font-semibold text-gray-600 block mb-2">Category *</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button type="button" key={c} onClick={() => setForm({...form, category: c})}
                className={"px-3 py-2 rounded-xl text-sm font-medium border-2 transition " +
                  (form.category === c ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-primary-300')}>
                {c}
              </button>
            ))}
          </div>
          {errors.category && <p className="text-red-500 text-xs mt-1">⚠ {errors.category}</p>}
        </div>

        {/* Subject */}
        <div>
          <label className="text-sm font-semibold text-gray-600 block mb-2">Subject</label>
          <select value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="input">
            {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* For Class */}
        <div>
          <label className="text-sm font-semibold text-gray-600 block mb-2">
            Kaun si class ke liye?
            <span className="text-gray-400 font-normal ml-2">(Optional — multiple select ho sakti hai)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {CLASSES.map(c => (
              <button type="button" key={c} onClick={() => toggleClass(c)}
                className={"w-10 h-10 rounded-xl text-sm font-semibold border-2 transition " +
                  (form.forClass.includes(c) ? 'border-primary-500 bg-primary-500 text-white' : 'border-gray-200 text-gray-600 hover:border-primary-300')}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* New Arrival Toggle */}
        <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4">
          <div>
            <p className="font-semibold text-gray-700">New Arrival</p>
            <p className="text-xs text-gray-400">Customer site pe "NEW" badge dikhega</p>
          </div>
          <button type="button" onClick={() => setForm({...form, isNewArrival: !form.isNewArrival})}
            className={"relative w-12 h-6 rounded-full transition-colors " + (form.isNewArrival ? 'bg-primary-500' : 'bg-gray-300')}>
            <span className={"absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform " +
              (form.isNewArrival ? 'translate-x-7' : 'translate-x-1')} />
          </button>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2 py-3">
            {loading
              ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
              : <><Save size={18} /> {isEdit ? 'Update Karo' : 'Add Karo'}</>
            }
          </button>
          <button type="button" onClick={() => navigate('/products')} className="btn-secondary px-6">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
