import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Package, Users, FileText, Truck, LogOut, BookOpen, X, Trash2 } from 'lucide-react';

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/products', icon: Package, label: 'Products' },
  { to: '/customers', icon: Users, label: 'Customers' },
  { to: '/bills', icon: FileText, label: 'Bills' },
  { to: '/wholesellers', icon: Truck, label: 'Wholesellers' },
  { to: '/trash', icon: Trash2, label: 'Trash' },
];

export default function Sidebar({ open, onClose }) {
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logoutAdmin(); navigate('/login'); };

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-slate-900 z-30 flex flex-col transform transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}>

        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div style={{background:'#f97316'}} className="p-2 rounded-xl">
              <BookOpen size={20} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Janani Admin</p>
              <p className="text-slate-400 text-xs">Shop Management</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white"><X size={20} /></button>
        </div>

        {/* Admin Info */}
        <div className="px-4 py-4 border-b border-white/10">
          <div className="bg-white/5 rounded-xl p-3">
            <p className="text-white font-semibold text-sm">{admin?.name}</p>
            <p className="text-slate-400 text-xs mt-0.5">Administrator</p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) => 'sidebar-link' + (isActive ? ' active' : '')}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="sidebar-link w-full" style={{color:'#f87171'}}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
