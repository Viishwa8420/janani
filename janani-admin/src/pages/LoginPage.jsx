import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../api';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Eye, EyeOff, Phone, Lock, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validate = () => {
    let valid = true;
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      setPhoneError('Valid 10 digit phone number daalo');
      valid = false;
    } else setPhoneError('');

    if (!password || password.length < 6) {
      setPasswordError('Password required hai');
      valid = false;
    } else setPasswordError('');
    return valid;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await adminLogin({ phone, password });
      const { token, user } = res.data.data;

      if (user.role !== 'admin') {
        toast.error('Sirf admin yahan login kar sakta hai');
        return;
      }

      loginAdmin(token, user);
      toast.success('Welcome, ' + user.name + '!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-primary-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <div className="bg-primary-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-primary-200">
                <BookOpen size={30} className="text-white" />
              </div>
              <div className="absolute -top-1 -right-1 bg-green-500 w-6 h-6 rounded-full flex items-center justify-center">
                <Shield size={12} className="text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mt-4">Janani Admin</h1>
            <p className="text-gray-400 text-sm mt-1">Shop Management Panel</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5" noValidate>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Phone Number</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel" value={phone} maxLength={10}
                  onChange={e => { setPhone(e.target.value); if (phoneError) setPhoneError(''); }}
                  placeholder="Admin phone number"
                  className={"input pl-10 " + (phoneError ? 'border-red-300 bg-red-50' : '')}
                />
              </div>
              {phoneError && <p className="text-red-500 text-xs mt-1">⚠ {phoneError}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => { setPassword(e.target.value); if (passwordError) setPasswordError(''); }}
                  placeholder="Password daalo"
                  className={"input pl-10 pr-12 " + (passwordError ? 'border-red-300 bg-red-50' : '')}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {passwordError && <p className="text-red-500 text-xs mt-1">⚠ {passwordError}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
              {loading
                ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Login ho raha hai...</span>
                : 'Admin Login'
              }
            </button>
          </form>
        </div>

        <p className="text-center text-slate-400 text-xs mt-4">
          Janani Stationary Shop — Admin Panel
        </p>
      </div>
    </div>
  );
}
