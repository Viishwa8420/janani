import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, resetPassword } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Eye, EyeOff, Phone, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

const validatePhone = (phone) => {
  if (!phone) return 'Phone number required hai';
  if (!/^[6-9]\d{9}$/.test(phone)) return 'Valid 10 digit Indian phone number daalo';
  return null;
};

const validatePassword = (password) => {
  if (!password) return 'Password required hai';
  if (password.length < 6) return 'Password kam se kam 6 characters ka hona chahiye';
  return null;
};

const validateNewPassword = (password) => {
  if (!password) return 'Naya password required hai';
  if (password.length < 6) return 'Password kam se kam 6 characters ka hona chahiye';
  if (password === 'JANANI@1234') return 'Default password nahi rakh sakte';
  if (!/[A-Z]/.test(password)) return 'Kam se kam ek capital letter hona chahiye';
  if (!/[0-9]/.test(password)) return 'Kam se kam ek number hona chahiye';
  return null;
};

const getStrength = (pass) => {
  if (!pass) return { level: 0, label: '', color: '' };
  let score = 0;
  if (pass.length >= 6) score++;
  if (pass.length >= 10) score++;
  if (/[A-Z]/.test(pass)) score++;
  if (/[0-9]/.test(pass)) score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;
  if (score <= 2) return { level: score, label: 'Weak', color: 'bg-red-400' };
  if (score === 3) return { level: score, label: 'Medium', color: 'bg-yellow-400' };
  return { level: score, label: 'Strong', color: 'bg-green-500' };
};

export default function LoginPage() {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [newPasswordError, setNewPasswordError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    const pErr = validatePhone(phone);
    const passErr = validatePassword(password);
    setPhoneError(pErr || '');
    setPasswordError(passErr || '');
    if (pErr || passErr) return;

    setLoading(true);
    try {
      const res = await login({ phone, password });
      const { token, user } = res.data.data;
      if (!user.isPasswordReset) {
        loginUser(token, user);
        setStep('reset');
        toast('Pehle apna password set karo', { icon: '🔐' });
      } else {
        loginUser(token, user);
        toast.success('Welcome, ' + user.name + '!');
        navigate('/');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    const err = validateNewPassword(newPassword);
    setNewPasswordError(err || '');
    if (err) return;

    setLoading(true);
    try {
      await resetPassword({ newPassword });
      toast.success('Password set ho gaya!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  const strength = getStrength(newPassword);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-orange-50 to-amber-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="bg-primary-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-200">
            <BookOpen size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Janani Stationary</h1>
          <p className="text-gray-400 text-sm mt-1">
            {step === 'login' ? 'Apne account mein login karo' : 'Naya password set karo'}
          </p>
        </div>

        {step === 'login' && (
          <form onSubmit={handleLogin} className="space-y-5" noValidate>
            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Phone Number</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel" value={phone} maxLength={10}
                  onChange={e => { setPhone(e.target.value); if (phoneError) setPhoneError(validatePhone(e.target.value) || ''); }}
                  onBlur={() => setPhoneError(validatePhone(phone) || '')}
                  placeholder="10 digit phone number"
                  className={"w-full border rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 transition " + (phoneError ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-200 focus:ring-primary-300')}
                />
              </div>
              {phoneError && <p className="text-red-500 text-xs mt-1.5">⚠ {phoneError}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => { setPassword(e.target.value); if (passwordError) setPasswordError(validatePassword(e.target.value) || ''); }}
                  onBlur={() => setPasswordError(validatePassword(password) || '')}
                  placeholder="Password daalo"
                  className={"w-full border rounded-xl pl-10 pr-12 py-3 focus:outline-none focus:ring-2 transition " + (passwordError ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-200 focus:ring-primary-300')}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {passwordError && <p className="text-red-500 text-xs mt-1.5">⚠ {passwordError}</p>}
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-primary-500 text-white font-semibold py-3 rounded-xl hover:bg-primary-600 transition disabled:opacity-60 shadow-md shadow-primary-200">
              {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Login ho raha hai...</span> : 'Login Karo'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-5" noValidate>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-sm text-amber-700 font-medium">🔐 Pehli baar login</p>
              <p className="text-xs text-amber-600 mt-1">Default password se login kiya — apna naya password set karo</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-500 space-y-1">
              <p className="font-semibold text-gray-600 mb-1">Password mein hona chahiye:</p>
              <p className={newPassword.length >= 6 ? 'text-green-600' : ''}>{newPassword.length >= 6 ? '✓' : '○'} Kam se kam 6 characters</p>
              <p className={/[A-Z]/.test(newPassword) ? 'text-green-600' : ''}>{/[A-Z]/.test(newPassword) ? '✓' : '○'} Ek capital letter</p>
              <p className={/[0-9]/.test(newPassword) ? 'text-green-600' : ''}>{/[0-9]/.test(newPassword) ? '✓' : '○'} Ek number</p>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-600 block mb-2">Naya Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showNewPass ? 'text' : 'password'} value={newPassword}
                  onChange={e => { setNewPassword(e.target.value); if (newPasswordError) setNewPasswordError(validateNewPassword(e.target.value) || ''); }}
                  onBlur={() => setNewPasswordError(validateNewPassword(newPassword) || '')}
                  placeholder="Naya strong password"
                  className={"w-full border rounded-xl pl-10 pr-12 py-3 focus:outline-none focus:ring-2 transition " + (newPasswordError ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-200 focus:ring-primary-300')}
                />
                <button type="button" onClick={() => setShowNewPass(!showNewPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  {showNewPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {newPassword && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={"h-1.5 flex-1 rounded-full transition-all " + (i <= strength.level ? strength.color : 'bg-gray-200')} />
                    ))}
                  </div>
                  <p className={"text-xs font-medium " + (strength.label === 'Weak' ? 'text-red-500' : strength.label === 'Medium' ? 'text-yellow-500' : 'text-green-500')}>{strength.label}</p>
                </div>
              )}
              {newPasswordError && <p className="text-red-500 text-xs mt-1.5">⚠ {newPasswordError}</p>}
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-primary-500 text-white font-semibold py-3 rounded-xl hover:bg-primary-600 transition disabled:opacity-60 shadow-md shadow-primary-200">
              {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Setting up...</span> : 'Password Set Karo'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
