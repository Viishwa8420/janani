import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../api';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Eye, EyeOff, Phone, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) e.phone = 'Valid 10 digit phone daalo';
    if (!password || password.length < 6) e.password = 'Password required hai';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await adminLogin({ phone, password });
      const { token, user } = res.data.data;
      if (user.role !== 'admin') { toast.error('Sirf admin login kar sakta hai'); return; }
      loginAdmin(token, user);
      toast.success('Welcome, ' + user.name + '!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex" style={{background:'#f8f7f4'}}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-2/5 flex-col justify-between p-12"
        style={{background:'linear-gradient(160deg, #fff7ed 0%, #ffedd5 50%, #fed7aa 100%)'}}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow"
            style={{background:'linear-gradient(135deg,#f97316,#ea580c)'}}>
            <BookOpen size={20} className="text-white" />
          </div>
          <span className="font-bold text-gray-800 text-lg">Janani</span>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-800 leading-tight">
            Surat ni<br/>
            <span style={{color:'#f97316'}}>Janani Stationary</span><br/>
            Shop
          </h2>
          <p className="text-gray-500 mt-4 text-sm leading-relaxed">
            Complete shop management — products, bills, customers, aur wholesellers sab ek jagah.
          </p>

          <div className="mt-8 space-y-3">
            {['Products & Stock Management','Bill Generation System','Wholeseller Payments'].map(f => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{background:'#f97316'}}>
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <span className="text-sm text-gray-600">{f}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-400">© 2026 Janani Stationary Shop, Surat</p>
      </div>

      {/* Right panel - Login form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow"
              style={{background:'linear-gradient(135deg,#f97316,#ea580c)'}}>
              <BookOpen size={20} className="text-white" />
            </div>
            <span className="font-bold text-gray-800 text-lg">Janani Admin</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-800">Admin Login</h1>
          <p className="text-gray-400 text-sm mt-1 mb-8">Shop management panel mein login karo</p>

          <form onSubmit={handleLogin} className="space-y-5" noValidate>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Phone Number</label>
              <div className="relative">
                <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="tel" value={phone} maxLength={10}
                  onChange={e => { setPhone(e.target.value); if(errors.phone) setErrors({...errors,phone:''}); }}
                  placeholder="10 digit phone"
                  className={`input pl-10 ${errors.phone ? 'border-red-400' : ''}`} />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1">⚠ {errors.phone}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => { setPassword(e.target.value); if(errors.password) setErrors({...errors,password:''}); }}
                  placeholder="Password"
                  className={`input pl-10 pr-10 ${errors.password ? 'border-red-400' : ''}`} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">⚠ {errors.password}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-sm">
              {loading
                ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Logging in...</>
                : 'Login Karo →'
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
