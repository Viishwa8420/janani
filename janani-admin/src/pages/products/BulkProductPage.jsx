import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProduct, updateProduct, getAdminProducts } from '../../api';
import { ArrowLeft, Upload, Download, CheckCircle, XCircle, AlertCircle, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const REQUIRED_COLS = ['name', 'price', 'stock', 'category'];
const VALID_CATEGORIES = ['Pathyapustak','Lakhani Samagri','Kala Samagri','Ramakada','Office Samagri','Bag & Accessories','Other'];
const VALID_SUBJECTS = ['Gujarati','Hindi','English','Maths','Science','Social Science','Sanskrit','Drawing','General','All'];

// Parse CSV text to array of objects
const parseCSV = (text) => {
  const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'));
  const rows = lines.slice(1).map((line, i) => {
    // Handle commas inside quotes
    const values = [];
    let current = '';
    let inQuotes = false;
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

// Validate single row
const validateRow = (row) => {
  const errors = [];
  if (!row.name?.trim()) errors.push('Name missing');
  if (!row.price || isNaN(Number(row.price)) || Number(row.price) <= 0) errors.push('Invalid price');
  if (row.stock === undefined || row.stock === '' || isNaN(Number(row.stock)) || Number(row.stock) < 0) errors.push('Invalid stock');
  if (!row.category?.trim()) errors.push('Category missing');
  else if (!VALID_CATEGORIES.includes(row.category.trim())) errors.push(`Invalid category: "${row.category}" — Valid: ${VALID_CATEGORIES.join(', ')}`);
  if (row.subject && !VALID_SUBJECTS.includes(row.subject.trim())) errors.push(`Invalid subject: "${row.subject}"`);
  if (row.for_class) {
    const classes = row.for_class.split(';').map(c => Number(c.trim()));
    if (classes.some(c => isNaN(c) || c < 1 || c > 10)) errors.push('Invalid class — use 1-10 separated by semicolons');
  }
  return errors;
};

export default function BulkProductPage() {
  const navigate = useNavigate();
  const fileRef = useRef();
  const [dragging, setDragging] = useState(false);
  const [parsed, setParsed] = useState(null);
  const [mode, setMode] = useState('add'); // add | update
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState(null);

  const handleFile = (file) => {
    if (!file || !file.name.endsWith('.csv')) {
      toast.error('Sirf CSV file allowed hai');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const { headers, rows } = parseCSV(e.target.result);
      if (!REQUIRED_COLS.every(c => headers.includes(c))) {
        toast.error(`CSV mein yeh columns hone chahiye: ${REQUIRED_COLS.join(', ')}`);
        return;
      }
      const validated = rows.map(row => ({
        ...row,
        _errors: validateRow(row),
        _valid: validateRow(row).length === 0
      }));
      setParsed({ headers, rows: validated });
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const validRows = parsed?.rows.filter(r => r._valid) || [];
  const invalidRows = parsed?.rows.filter(r => !r._valid) || [];

  const handleUpload = async () => {
    if (validRows.length === 0) { toast.error('Koi valid row nahi hai'); return; }
    setUploading(true);
    const success = [], failed = [];

    for (const row of validRows) {
      try {
        const data = {
          name: row.name.trim(),
          description: row.description?.trim() || '',
          price: Number(row.price),
          stock: Number(row.stock),
          category: row.category.trim(),
          subject: row.subject?.trim() || 'General',
          forClass: row.for_class
            ? row.for_class.split(';').map(c => Number(c.trim())).filter(c => c >= 1 && c <= 10)
            : [],
          isNewArrival: row.is_new_arrival?.toLowerCase() === 'true',
        };

        if (mode === 'update' && row.product_id?.trim()) {
          await updateProduct(row.product_id.trim(), data);
        } else {
          await createProduct(data);
        }
        success.push(row.name);
      } catch (err) {
        failed.push({ name: row.name, error: err.response?.data?.message || 'Error' });
      }
    }

    setResults({ success, failed });
    setUploading(false);
    if (success.length > 0) toast.success(`${success.length} products ${mode === 'update' ? 'update' : 'add'} hue!`);
  };

  // Download sample CSV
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
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'janani_products_sample.csv';
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/products')} className="btn-secondary p-2.5">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Bulk Products Upload</h1>
          <p className="text-gray-400 text-sm">CSV file se ek saath bahut saare products add ya update karo</p>
        </div>
      </div>

      {/* Mode + Sample */}
      <div className="card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-gray-600 mb-2">Mode Select Karo</p>
          <div className="flex gap-2">
            <button onClick={() => setMode('add')}
              className={"px-4 py-2 rounded-xl text-sm font-medium border-2 transition " +
                (mode === 'add' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600')}>
              ➕ Naye Products Add
            </button>
            <button onClick={() => setMode('update')}
              className={"px-4 py-2 rounded-xl text-sm font-medium border-2 transition " +
                (mode === 'update' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600')}>
              ✏️ Existing Update
            </button>
          </div>
        </div>
        <button onClick={downloadSample}
          className="btn-secondary flex items-center gap-2 text-sm">
          <Download size={16} /> Sample CSV Download
        </button>
      </div>

      {/* CSV Format Info */}
      <div className="card bg-blue-50 border-blue-100 p-4">
        <p className="text-sm font-bold text-blue-700 mb-2 flex items-center gap-2">
          <FileText size={16} /> CSV Format
        </p>
        <div className="text-xs text-blue-600 space-y-1">
          <p><strong>Required:</strong> name, price, stock, category</p>
          <p><strong>Optional:</strong> description, subject, for_class, is_new_arrival</p>
          <p><strong>Update mode:</strong> product_id column bhi daalo</p>
          <p><strong>for_class:</strong> Semicolon se separate karo — jaise <code className="bg-blue-100 px-1 rounded">1;2;3</code></p>
          <p><strong>Valid categories:</strong> {VALID_CATEGORIES.join(' | ')}</p>
        </div>
      </div>

      {/* Drop Zone */}
      {!parsed && (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current.click()}
          className={"border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition " +
            (dragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50')}>
          <Upload size={48} className={"mx-auto mb-4 " + (dragging ? 'text-primary-500' : 'text-gray-300')} />
          <p className="font-semibold text-gray-700">CSV file yahan drop karo</p>
          <p className="text-gray-400 text-sm mt-1">ya click karke select karo</p>
          <input ref={fileRef} type="file" accept=".csv" className="hidden"
            onChange={e => handleFile(e.target.files[0])} />
        </div>
      )}

      {/* Preview Table */}
      {parsed && !results && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="card bg-gray-50 border-0 text-center p-4">
              <p className="text-2xl font-bold text-gray-800">{parsed.rows.length}</p>
              <p className="text-xs text-gray-400 mt-1">Total Rows</p>
            </div>
            <div className="card bg-green-50 border-0 text-center p-4">
              <p className="text-2xl font-bold text-green-600">{validRows.length}</p>
              <p className="text-xs text-green-400 mt-1">Valid — Upload Honge</p>
            </div>
            <div className="card bg-red-50 border-0 text-center p-4">
              <p className="text-2xl font-bold text-red-600">{invalidRows.length}</p>
              <p className="text-xs text-red-400 mt-1">Errors — Skip Honge</p>
            </div>
          </div>

          {/* Invalid rows warning */}
          {invalidRows.length > 0 && (
            <div className="card bg-red-50 border-red-100 p-4 space-y-2">
              <p className="text-sm font-bold text-red-700 flex items-center gap-2">
                <AlertCircle size={16} /> {invalidRows.length} rows mein errors hain — inhe skip kiya jayega
              </p>
              {invalidRows.map(row => (
                <div key={row._rowIndex} className="text-xs text-red-600">
                  Row {row._rowIndex} ({row.name || 'No name'}): {row._errors.join(' | ')}
                </div>
              ))}
            </div>
          )}

          {/* Preview */}
          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-3 border-b bg-gray-50 flex items-center justify-between">
              <p className="font-semibold text-gray-700 text-sm">Preview (first 10 valid rows)</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-2 text-gray-500">Status</th>
                    <th className="text-left px-4 py-2 text-gray-500">Name</th>
                    <th className="text-left px-4 py-2 text-gray-500">Category</th>
                    <th className="text-right px-4 py-2 text-gray-500">Price</th>
                    <th className="text-right px-4 py-2 text-gray-500">Stock</th>
                    <th className="text-left px-4 py-2 text-gray-500">Class</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {parsed.rows.slice(0, 10).map(row => (
                    <tr key={row._rowIndex} className={row._valid ? 'hover:bg-gray-50' : 'bg-red-50'}>
                      <td className="px-4 py-2">
                        {row._valid
                          ? <CheckCircle size={14} className="text-green-500" />
                          : <XCircle size={14} className="text-red-500" />
                        }
                      </td>
                      <td className="px-4 py-2 font-medium text-gray-800">{row.name}</td>
                      <td className="px-4 py-2 text-gray-500">{row.category}</td>
                      <td className="px-4 py-2 text-right text-gray-700">₹{row.price}</td>
                      <td className="px-4 py-2 text-right text-gray-700">{row.stock}</td>
                      <td className="px-4 py-2 text-gray-500">{row.for_class || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button onClick={handleUpload} disabled={uploading || validRows.length === 0}
              className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
              {uploading
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Uploading {validRows.length} products...</>
                : <><Upload size={18} /> {validRows.length} Products {mode === 'update' ? 'Update' : 'Add'} Karo</>
              }
            </button>
            <button onClick={() => { setParsed(null); setResults(null); }} className="btn-secondary px-6">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {results && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="card bg-green-50 border-0 p-5 text-center">
              <CheckCircle size={40} className="mx-auto text-green-500 mb-2" />
              <p className="text-3xl font-bold text-green-600">{results.success.length}</p>
              <p className="text-sm text-green-500 mt-1">Successfully {mode === 'update' ? 'Updated' : 'Added'}</p>
            </div>
            <div className="card bg-red-50 border-0 p-5 text-center">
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
            <button onClick={() => navigate('/products')} className="btn-primary flex-1 py-3">
              Products List Dekho
            </button>
            <button onClick={() => { setParsed(null); setResults(null); }} className="btn-secondary flex-1 py-3">
              Aur Upload Karo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
