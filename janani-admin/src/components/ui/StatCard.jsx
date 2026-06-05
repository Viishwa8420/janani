export default function StatCard({ title, value, subtitle, icon: Icon, color = 'orange' }) {
  const colors = {
    orange: { bg: '#fff7ed', icon: '#f97316', text: '#ea580c', border: '#fed7aa' },
    green:  { bg: '#f0fdf4', icon: '#16a34a', text: '#15803d', border: '#bbf7d0' },
    blue:   { bg: '#eff6ff', icon: '#2563eb', text: '#1d4ed8', border: '#bfdbfe' },
    red:    { bg: '#fef2f2', icon: '#dc2626', text: '#b91c1c', border: '#fecaca' },
    purple: { bg: '#faf5ff', icon: '#9333ea', text: '#7e22ce', border: '#e9d5ff' },
    yellow: { bg: '#fefce8', icon: '#ca8a04', text: '#a16207', border: '#fef08a' },
  };
  const c = colors[color] || colors.orange;

  return (
    <div className="stat-card" style={{borderColor: c.border}}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p style={{fontSize:'12px', fontWeight:600, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.05em'}}>
            {title}
          </p>
          <p style={{fontSize:'26px', fontWeight:700, color:c.text, marginTop:'6px', lineHeight:1}}>
            {value}
          </p>
          {subtitle && (
            <p style={{fontSize:'12px', color:'#9ca3af', marginTop:'6px'}}>{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div style={{background:c.bg, padding:'10px', borderRadius:'12px', flexShrink:0}}>
            <Icon size={20} style={{color: c.icon}} />
          </div>
        )}
      </div>
    </div>
  );
}
