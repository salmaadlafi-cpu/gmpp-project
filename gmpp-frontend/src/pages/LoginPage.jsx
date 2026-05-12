import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO = [
  { email: 'admin@gmpp.com', pwd: 'Admin@123', name: 'Admin', badge: 'ADMIN' },
  { email: 'responsable@gmpp.com', pwd: 'Resp@123', name: 'Responsable', badge: 'RESPONSABLE' },
  { email: 'chef@gmpp.com', pwd: 'Chef@123', name: 'Chef Equipe', badge: 'CHEF' },
  { email: 'tech1@gmpp.com', pwd: 'Tech@123', name: 'Technicien', badge: 'TECH' },
];

function GmppLogoFull() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 32 }}>
      <svg width="48" height="48" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="12" fill="var(--accent)" />
        <circle cx="20" cy="20" r="9" stroke="white" strokeWidth="2.2" fill="none" />
        <circle cx="20" cy="20" r="4.5" stroke="white" strokeWidth="2" fill="none" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={20 + Math.cos(rad) * 9}
              y1={20 + Math.sin(rad) * 9}
              x2={20 + Math.cos(rad) * 12}
              y2={20 + Math.sin(rad) * 12}
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 0.5, color: 'var(--text-primary)', lineHeight: 1.1 }}>GMPP</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: 1.8, textTransform: 'uppercase', marginTop: 2 }}>Maintenance Industrielle</div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const { login, loading, error, theme, toggleTheme } = useAuth();
  const [email, setEmail] = useState('admin@gmpp.com');
  const [motDePasse, setMotDePasse] = useState('Admin@123');
  const [showPwd, setShowPwd] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    const ok = await login(email, motDePasse);
    if (!ok && !error) setLocalError('Identifiants incorrects');
  };

  const err = localError || error;

  return (
    <div className="login-page">
      <button
        className="theme-toggle"
        onClick={toggleTheme}
        style={{ position: 'absolute', top: 20, right: 20, zIndex: 10 }}
        title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div className="login-card">
        <GmppLogoFull />

        <h1 className="login-title">Connexion</h1>
        <p className="login-sub">Accedez a votre espace de gestion de maintenance preventive</p>

        {err && (
          <div className="alert alert-danger" style={{ marginBottom: 20 }}>
            <AlertCircle size={15} />
            <span>{err}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Adresse email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre@email.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPwd ? 'text' : 'password'}
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                placeholder="********"
                required
                style={{ paddingRight: 44 }}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
                aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            style={{ padding: '12px 16px', fontSize: 14, marginTop: 10, justifyContent: 'center', borderRadius: 8 }}
            disabled={loading}
          >
            {loading ? 'Connexion en cours...' : 'Se connecter'}
          </button>
        </form>

        <div style={{ marginTop: 26, padding: 14, background: 'var(--bg-tertiary)', borderRadius: 10, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)', letterSpacing: 1.1, textTransform: 'uppercase', marginBottom: 10, fontWeight: 600 }}>
            Comptes demo
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
            {DEMO.map((u) => (
              <button
                type="button"
                key={u.email}
                onClick={() => { setEmail(u.email); setMotDePasse(u.pwd); }}
                style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 8px', borderRadius: 7, cursor: 'pointer', transition: 'background 0.15s', border: '1px solid transparent', background: 'transparent', textAlign: 'left' }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.borderColor = 'var(--border-accent)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
              >
                <div className="avatar" style={{ width: 26, height: 26, fontSize: 11, flexShrink: 0 }}>{u.name[0]}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.badge}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--accent-glow)', borderRadius: 8, border: '1px solid rgba(79,124,255,0.18)', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--accent)' }}>Application Docker :</strong> ouvrez <code style={{ background: 'var(--bg-tertiary)', padding: '1px 4px', borderRadius: 3 }}>localhost:3001</code>. L'API passe par Nginx vers Spring Boot.
        </div>
      </div>
    </div>
  );
}
