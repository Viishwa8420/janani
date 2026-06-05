import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProduct, updateProduct, getAdminProducts } from '../../api';
import { ArrowLeft, Upload, Download, CheckCircle, XCircle, AlertCircle, Image, FileText, Link } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../../api';

const REQUIRED_COLS = ['name', 'price', 'stock', 'category'];
const VALID_CATEGORIES = ['Pathyapustak','Lakhani Samagri','Kala Samagri','Ramakada','Office Samagri','Bag & Accessories','Other'];
const VALID_SUBJECTS = ['Gujarati','Hindi','English','Maths','Science','Social Science','Sanskrit','Drawing','General','All'];

const parseCSV = (text) => {
  const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g,'_'));
  const rows = lines.slice(1).map((line, i) => {
    const values = [];
    let current = '', inQuotes = false;
    for (const char of line) {
      if (char === '"') { inQuotes = !inQuotes; }
      else if (char === ',' && !inQuotes) { values.push(current.trim()); current = ''; }
      else { current += char; }
    }
    values.push(current.trim());
    const row = { _rowIndex: i + 2 };
    headers.forEach((h, idx) => { row[h] = values[idx] || ''; });
    return row;
  });
  return { headers, rows };
};

const validateRow = (row) => {
  const errors = [];
  if (!row.name?.trim()) errors.push('Name missing');
  if (!row.price || isNaN(Number(row.price)) || Number(row.price) <= 0) errors.push('Invalid price');
  if (row.stock === '' || isNaN(Number(row.stock)) || Number(row.stock) < 0) errors.push('Invalid stock');
  if (!row.category?.trim()) errors.push('Category missing');
  else if (!VALID_CATEGORIES.includes(row.category.trim())) errors.push(`Invalid category: "${row.category}"`);
  if (row.subject && !VALID_SUBJECTS.includes(row.subject.trim())) errors.push(`Invalid subject`);
  return errors;
};

// Normalize name for matching: lowercase, remove spaces & special chars
const normalizeName = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '').trim();

export default function BulkProductPage() {
  const navigate = useNavigate();
  const csvRef = useRef();
  const imgRef = useRef();

  const [step, setStep] = useState(1); // 1=csv, 2=images, 3=preview, 4=done
  const [mode, setMode] = useState('add');
  const [dragging, setDragging] = useState(false);
  const [parsed, setParsed] = useState(null);
  const [images, setImages] = useState([]); // {file, name, matched, productName}
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState(null);
  const [progress, setProgress] = useState(0);

  // Step 1: CSV
  const handleCSVFile = (file) => {
    if (!file?.name.endsWith('.csv')) { toast.error('Sirf CSV file allowed hai'); return; }
    const reader = new FileReader();
    reader.onload = (e) => {
      const { headers, rows } = parseCSV(e.target.result);
      if (!REQUIRED_COLS.every(c => headers.includes(c))) {
        toast.error(`Required columns: ${REQUIRED_COLS.join(', ')}`);
        return;
      }
      const validated = rows.map(row => ({
        ...row,
        _errors: validateRow(row),
        _valid: validateRow(row).length === 0
      }));
      setParsed({ headers, rows: validated });
      setStep(2);
    };
    reader.readAsText(file);
  };

  // Step 2: Images — match by filename vs product name
  const handleImages = (files) => {
    const fileArr = Array.from(files).filter(f => f.type.startsWith('image/'));
    const validRows = parsed.rows.filter(r => r._valid);

    const matched = fileArr.map(file => {
      const fileBaseName = normalizeName(file.name.replace(/\.[^.]+$/, ''));
      const match = validRows.find(row => {
        const productNorm = normalizeName(row.name);
        return fileBaseName.includes(productNorm) || productNorm.includes(fileBaseName);
      });
      return {
        file,
        fileName: file.name,
        preview: URL.createObjectURL(file),
        matched: !!match,
        productName: match?.name || null,
        productRow: match || null,
      };
    });

    setImages(matched);
  };

  const manualMatch = (imgIndex, productName) => {
    const validRows = parsed.rows.filter(r => r._valid);
    const match = validRows.find(r => r.name === productName);
    setImages(prev => prev.map((img, i) =>
      i === imgIndex ? { ...img, matched: !!match, productName: match?.name || null, productRow: match || null } : img
    ));
  };

  // Upload image to Cloudinary (or store as base64 for now)
  // Since Cloudinary setup not done, we'll skip image upload but show the system
  const uploadImageForProduct = async (file) => {
    // Convert to base64 for now — in production use Cloudinary
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve({ url: e.target.result, publicId: '' });
      reader.readAsDataURL(file);
    });
  };

  const handleUpload = async () => {
    const validRows = parsed.rows.filter(r => r._valid);
    if (validRows.length === 0) { toast.error('Koi valid row nahi'); return; }
    setUploading(true);
    setProgress(0);
    const success = [], failed = [];

    for (let i = 0; i < validRows.length; i++) {
      const row = validRows[i];
      try {
        const data = {
          name: row.name.trim(),
          description: row.description?.trim() || '',
          price: Number(row.price),
          stock: Number(row.stock),
          category: row.category.trim(),
          subject: row.subject?.trim() || 'General',
          forClass: row.for_class ? row.for_class.split(';').map(c => Number(c.trim())).filter(c => c >= 1 && c <= 10) : [],
          isNewArrival: row.is_new_arrival?.toLowerCase() === 'true',
        };

        // Check if this product has a matched image
        const imgMatch = images.find(img => img.productName === row.name && img.matched);
        if (imgMatch) {
          const imgData = await uploadImageForProduct(imgMatch.file);
          data.image = imgData;
        }

        if (mode === 'update' && row.product_id?.trim()) {
          await updateProduct(row.product_id.trim(), data);
        } else {
          await createProduct(data);
        }
        success.push(row.name);
      } catch (err) {
        failed.push({ name: row.name, error: err.response?.data?.message || 'Error' });
      }
      setProgress(Math.round(((i + 1) / validRows.length) * 100));
    }

    setResults({ success, failed });
    setUploading(false);
    setStep(4);
  };

  const downloadSample = () => {
    const header = 'name,description,price,stock,category,subject,for_class,is_new_arrival,product_id';
    const rows = [
      '"Gujarati Vyakaran Dhoran 5","Standard grammar book",85,50,Pathyapustak,Gujarati,5,false,',
      '"Navneet Copy 200 Pages","Double line",25,100,Lakhani Samagri,General,1;2;3,false,',
      '"Apsara Pencil Box","12 pencils",45,75,Lakhani Samagri,General,,false,',
      '"Drawing Color Set","12 colors",120,30,Kala Samagri,Drawing,1;2;3;4;5,true,',
    ];
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'janani_products_sample.csv';
    a.click();
  };

  const validRows = parsed?.rows.filter(r => r._valid) || [];
  const invalidRows = parsed?.rows.filter(r => !r._valid) || [];
  const matchedImages = images.filter(i => i.matched).length;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/products')} className="btn-secondary p-2.5">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="page-title">Bulk Products Upload</h1>
          <p className="page-subtitle">CSV + Images ek saath add karo</p>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="card p-4">
        <div className="flex items-center gap-2">
          {[
            { n: 1, label: 'CSV Upload' },
            { n: 2, label: 'Images' },
            { n: 3, label: 'Preview' },
            { n: 4, label: 'Done' },
          ].map(({ n, label }, i, arr) => (
            <div key={n} className="flex items-center gap-2 flex-1">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all ${
                  step > n ? 'bg-green-500 text-white' :
                  step === n ? 'text-white' : 'bg-gray-100 text-gray-400'
                }`} style={step === n ? {background:'#f97316'} : {}}>
                  {step > n ? '✓' : n}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${step === n ? 'text-orange-600' : step > n ? 'text-green-600' : 'text-gray-400'}`}>
                  {label}
                </span>
              </div>
              {i < arr.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 ${step > n ? 'bg-green-300' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── STEP 1: CSV ── */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">Mode</p>
              <div className="flex gap-2">
                <button onClick={() => setMode('add')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition ${mode === 'add' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600'}`}>
                  ➕ Add New
                </button>
                <button onClick={() => setMode('update')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition ${mode === 'update' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600'}`}>
                  ✏️ Update
                </button>
              </div>
            </div>
            <button onClick={downloadSample} className="btn-secondary text-sm">
              <Download size={15} /> Sample CSV
            </button>
          </div>

          <div className="card bg-blue-50 border-blue-100 p-4 text-xs text-blue-700 space-y-1">
            <p className="font-bold text-blue-800 text-sm mb-2">📋 CSV Format Guide</p>
            <p><strong>Required:</strong> name, price, stock, category</p>
            <p><strong>Optional:</strong> description, subject, for_class (1;2;3), is_new_arrival</p>
            <p><strong>Valid categories:</strong> {VALID_CATEGORIES.join(' | ')}</p>
          </div>

          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); handleCSVFile(e.dataTransfer.files[0]); }}
            onClick={() => csvRef.current.click()}
            className={`border-2 border-dashed rounded-2xl p-14 text-center cursor-pointer transition ${dragging ? 'border-orange-400 bg-orange-50' : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50/50'}`}>
            <FileText size={48} className={`mx-auto mb-3 ${dragging ? 'text-orange-400' : 'text-gray-300'}`} />
            <p className="font-semibold text-gray-700">CSV file drag karo ya click karo</p>
            <p className="text-sm text-gray-400 mt-1">.csv files only</p>
            <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={e => handleCSVFile(e.target.files[0])} />
          </div>
        </div>
      )}

      {/* ── STEP 2: IMAGES ── */}
      {step === 2 && parsed && (
        <div className="space-y-4">
          <div className="card bg-green-50 border-green-100 p-4">
            <p className="text-green-700 font-semibold text-sm">✅ CSV loaded — {validRows.length} valid products</p>
            <p className="text-green-600 text-xs mt-1">
              Ab product images upload karo. System automatically product naam se match karega.
            </p>
          </div>

          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-700">Product Images Upload</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Image file naam mein product ka naam hona chahiye — jaise <code className="bg-gray-100 px-1 rounded">gujarati-vyakaran.jpg</code>
                </p>
              </div>
              <button onClick={() => imgRef.current.click()} className="btn-primary text-sm">
                <Image size={15} /> Images Select Karo
              </button>
              <input ref={imgRef} type="file" accept="image/*" multiple className="hidden"
                onChange={e => handleImages(e.target.files)} />
            </div>

            {images.length > 0 ? (
              <div>
                <div className="flex gap-3 mb-3 text-sm">
                  <span className="badge-green">{matchedImages} matched</span>
                  <span className="badge-yellow">{images.length - matchedImages} unmatched</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {images.map((img, i) => (
                    <div key={i} className={`rounded-xl border-2 overflow-hidden ${img.matched ? 'border-green-300' : 'border-yellow-300'}`}>
                      <div className="relative">
                        <img src={img.preview} alt={img.fileName} className="w-full h-24 object-cover" />
                        <div className={`absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs ${img.matched ? 'bg-green-500' : 'bg-yellow-500'}`}>
                          {img.matched ? '✓' : '?'}
                        </div>
                      </div>
                      <div className="p-2">
                        <p className="text-xs text-gray-500 truncate">{img.fileName}</p>
                        {img.matched ? (
                          <p className="text-xs text-green-600 font-medium truncate mt-0.5">→ {img.productName}</p>
                        ) : (
                          <select
                            onChange={e => manualMatch(i, e.target.value)}
                            className="w-full text-xs border border-yellow-200 rounded-lg px-1 py-1 mt-1 bg-white"
                            defaultValue="">
                            <option value="">Manual match...</option>
                            {validRows.map(r => <option key={r._rowIndex} value={r.name}>{r.name}</option>)}
                          </select>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-xl text-gray-400"
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); handleImages(e.dataTransfer.files); }}>
                <Image size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Images drag karo ya button click karo</p>
                <p className="text-xs mt-1 text-gray-300">Images optional hain — skip kar sakte ho</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(3)} className="btn-primary flex-1 justify-center py-3">
              Preview Dekho → ({validRows.length} products)
            </button>
            <button onClick={() => setStep(1)} className="btn-secondary px-6">Back</button>
          </div>
        </div>
      )}

      {/* ── STEP 3: PREVIEW ── */}
      {step === 3 && parsed && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="card text-center p-4 border-0 bg-gray-50">
              <p className="text-2xl font-bold text-gray-700">{parsed.rows.length}</p>
              <p className="text-xs text-gray-400 mt-1">Total Rows</p>
            </div>
            <div className="card text-center p-4 border-0 bg-green-50">
              <p className="text-2xl font-bold text-green-600">{validRows.length}</p>
              <p className="text-xs text-green-400 mt-1">Valid — Upload Honge</p>
            </div>
            <div className="card text-center p-4 border-0 bg-red-50">
              <p className="text-2xl font-bold text-red-500">{invalidRows.length}</p>
              <p className="text-xs text-red-400 mt-1">Errors — Skip Honge</p>
            </div>
          </div>

          {images.length > 0 && (
            <div className="card bg-blue-50 border-blue-100 p-3 text-sm text-blue-700">
              📸 {matchedImages} products ke saath images attach hain
            </div>
          )}

          {invalidRows.length > 0 && (
            <div className="card bg-red-50 border-red-100 p-4 space-y-1">
              <p className="text-sm font-bold text-red-700 mb-2">⚠ {invalidRows.length} rows mein errors:</p>
              {invalidRows.map(row => (
                <p key={row._rowIndex} className="text-xs text-red-600">
                  Row {row._rowIndex} ({row.name || 'No name'}): {row._errors.join(' | ')}
                </p>
              ))}
            </div>
          )}

          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-3 border-b bg-gray-50">
              <p className="font-semibold text-sm text-gray-700">Preview — First 10 valid rows</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-2 text-gray-500 font-semibold">Status</th>
                    <th className="text-left px-4 py-2 text-gray-500 font-semibold">Name</th>
                    <th className="text-left px-4 py-2 text-gray-500 font-semibold">Category</th>
                    <th className="text-right px-4 py-2 text-gray-500 font-semibold">Price</th>
                    <th className="text-right px-4 py-2 text-gray-500 font-semibold">Stock</th>
                    <th className="text-center px-4 py-2 text-gray-500 font-semibold">Image</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {validRows.slice(0, 10).map(row => {
                    const hasImg = images.find(i => i.productName === row.name && i.matched);
                    return (
                      <tr key={row._rowIndex} className="hover:bg-gray-50">
                        <td className="px-4 py-2.5">
                          <CheckCircle size={14} className="text-green-500" />
                        </td>
                        <td className="px-4 py-2.5 font-medium text-gray-800">{row.name}</td>
                        <td className="px-4 py-2.5"><span className="badge-orange">{row.category}</span></td>
                        <td className="px-4 py-2.5 text-right text-gray-700">₹{row.price}</td>
                        <td className="px-4 py-2.5 text-right text-gray-700">{row.stock}</td>
                        <td className="px-4 py-2.5 text-center">
                          {hasImg
                            ? <img src={hasImg.preview} alt="" className="w-8 h-8 object-cover rounded-lg mx-auto" />
                            : <span className="text-gray-300 text-xs">—</span>
                          }
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {uploading && (
            <div className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-700">Uploading...</p>
                <p className="text-sm text-orange-600 font-bold">{progress}%</p>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="h-2 rounded-full transition-all duration-300"
                  style={{width: `${progress}%`, background: 'linear-gradient(90deg, #f97316, #ea580c)'}} />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={handleUpload} disabled={uploading || validRows.length === 0}
              className="btn-primary flex-1 justify-center py-3">
              {uploading
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Uploading {progress}%...</>
                : <><Upload size={16} /> {validRows.length} Products {mode === 'update' ? 'Update' : 'Add'} Karo</>
              }
            </button>
            <button onClick={() => setStep(2)} disabled={uploading} className="btn-secondary px-6">Back</button>
          </div>
        </div>
      )}

      {/* ── STEP 4: RESULTS ── */}
      {step === 4 && results && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="card text-center p-6 border-0 bg-green-50">
              <CheckCircle size={40} className="mx-auto text-green-500 mb-2" />
              <p className="text-3xl font-bold text-green-600">{results.success.length}</p>
              <p className="text-sm text-green-500 mt-1">Successfully {mode === 'update' ? 'Updated' : 'Added'}</p>
            </div>
            <div className="card text-center p-6 border-0 bg-red-50">
              <XCircle size={40} className="mx-auto text-red-400 mb-2" />
              <p className="text-3xl font-bold text-red-500">{results.failed.length}</p>
              <p className="text-sm text-red-400 mt-1">Failed</p>
            </div>
          </div>

          {results.failed.length > 0 && (
            <div className="card bg-red-50 border-red-100 p-4 space-y-1">
              <p className="text-sm font-bold text-red-700 mb-2">Failed Products:</p>
              {results.failed.map((f, i) => (
                <p key={i} className="text-xs text-red-600">{f.name}: {f.error}</p>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => navigate('/products')} className="btn-primary flex-1 py-3 justify-center">
              Products List Dekho
            </button>
            <button onClick={() => { setParsed(null); setImages([]); setResults(null); setStep(1); }}
              className="btn-secondary flex-1 py-3 justify-center">
              Aur Upload Karo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
