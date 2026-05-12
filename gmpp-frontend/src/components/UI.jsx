import React from 'react';
import { X, CheckCircle, AlertCircle, Info, Loader, AlertTriangle, ClipboardList } from 'lucide-react';

export function Spinner({ size = 20 }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 40 }}>
      <Loader size={size} className="spin" style={{ color: 'var(--accent)' }} />
    </div>
  );
}

export function ToastContainer({ toasts }) {
  return (
    <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast-${t.type}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 16px',
            borderRadius: 8,
            minWidth: 280,
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            animation: 'slideIn 0.25s ease',
            background: t.type === 'success' ? 'var(--success)' : t.type === 'error' ? 'var(--danger)' : 'var(--accent)',
            color: '#fff',
          }}
        >
          {t.type === 'success' ? <CheckCircle size={16} /> : t.type === 'error' ? <AlertCircle size={16} /> : <Info size={16} />}
          <span style={{ fontSize: 13, flex: 1 }}>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  if (!open) return null;
  const widths = { sm: 420, md: 560, lg: 720, xl: 900 };
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border)', width: '100%', maxWidth: widths[size], maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 48px rgba(0,0,0,0.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{title}</h3>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, borderRadius: 6 }} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: 20, overflowY: 'auto', flex: 1 }}>{children}</div>
        {footer && <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, danger = false }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={(
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
          <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => { onConfirm(); onClose(); }}>Confirmer</button>
        </>
      )}
    >
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <AlertTriangle size={22} style={{ color: danger ? 'var(--danger)' : 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
        <p style={{ margin: 0, lineHeight: 1.6, color: 'var(--text-secondary)' }}>{message}</p>
      </div>
    </Modal>
  );
}

export function FormField({ label, required, children, error }) {
  return (
    <div className="form-group">
      {label && <label className="form-label">{label}{required && <span style={{ color: 'var(--danger)', marginLeft: 3 }}>*</span>}</label>}
      {children}
      {error && <div style={{ color: 'var(--danger)', fontSize: 12, marginTop: 4 }}>{error}</div>}
    </div>
  );
}

export function Select({ value, onChange, options, placeholder = 'Selectionner...', ...props }) {
  return (
    <select value={value || ''} onChange={(e) => onChange(e.target.value)} {...props}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

export function StatusBadge({ statut }) {
  const map = {
    EN_SERVICE: { label: 'En service', cls: 'badge-success' },
    EN_MAINTENANCE: { label: 'En maintenance', cls: 'badge-warning' },
    HORS_SERVICE: { label: 'Hors service', cls: 'badge-danger' },
    EN_REPARATION: { label: 'En reparation', cls: 'badge-accent' },
    PLANIFIEE: { label: 'Planifiee', cls: 'badge-accent' },
    EN_COURS: { label: 'En cours', cls: 'badge-warning' },
    TERMINEE: { label: 'Terminee', cls: 'badge-success' },
    ANNULEE: { label: 'Annulee', cls: 'badge-danger' },
    EN_RETARD: { label: 'En retard', cls: 'badge-danger' },
    NORMAL: { label: 'Normal', cls: 'badge-success' },
    USURE_DETECTEE: { label: 'Usure detectee', cls: 'badge-warning' },
    ANOMALIE_TROUVEE: { label: 'Anomalie', cls: 'badge-danger' },
    REPARATION_NECESSAIRE: { label: 'Reparation nec.', cls: 'badge-danger' },
    ADMIN: { label: 'Admin', cls: 'badge-danger' },
    RESPONSABLE_MAINTENANCE: { label: 'Responsable', cls: 'badge-accent' },
    CHEF_EQUIPE: { label: 'Chef equipe', cls: 'badge-warning' },
    TECHNICIEN: { label: 'Technicien', cls: 'badge-success' },
  };
  const b = map[statut] || { label: statut, cls: 'badge-default' };
  return <span className={`badge ${b.cls}`}>{b.label}</span>;
}

export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
      <div style={{ marginBottom: 16 }}>{icon || <ClipboardList size={44} />}</div>
      <h3 style={{ margin: '0 0 8px', color: 'var(--text-secondary)', fontWeight: 600 }}>{title}</h3>
      {subtitle && <p style={{ margin: '0 0 20px', fontSize: 14 }}>{subtitle}</p>}
      {action}
    </div>
  );
}

export function ErrorAlert({ message, onRetry }) {
  return (
    <div className="alert alert-danger" style={{ margin: '20px 0' }}>
      <AlertCircle size={16} />
      <span>{message}</span>
      {onRetry && <button type="button" className="btn btn-ghost" style={{ marginLeft: 'auto', fontSize: 12 }} onClick={onRetry}>Reessayer</button>}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
      <div>
        <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 700 }}>{title}</h1>
        {subtitle && <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 14 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}
