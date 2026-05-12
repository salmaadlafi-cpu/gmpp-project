import React, { useState } from 'react';
import { Plus, Edit2, Trash2, RefreshCw, Search, ToggleLeft, ToggleRight, Star } from 'lucide-react';
import { utilisateursApi } from '../api/services';
import { useAsync, useToast } from '../hooks';
import { Modal, ConfirmDialog, StatusBadge, EmptyState, ErrorAlert, Spinner, PageHeader, FormField, Select, ToastContainer } from '../components/UI';
import { useAuth } from '../context/AuthContext';

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Administrateur' },
  { value: 'RESPONSABLE_MAINTENANCE', label: 'Responsable Maintenance' },
  { value: 'CHEF_EQUIPE', label: 'Chef d\'équipe' },
  { value: 'TECHNICIEN', label: 'Technicien' },
];

const SPECIALITE_OPTIONS = [
  { value: 'MECANIQUE', label: 'Mécanique' },
  { value: 'ELECTRIQUE', label: 'Électrique' },
  { value: 'HYDRAULIQUE', label: 'Hydraulique' },
  { value: 'PNEUMATIQUE', label: 'Pneumatique' },
];

const SPECIALITE_LABELS = { MECANIQUE: 'Mécanique', ELECTRIQUE: 'Électrique', HYDRAULIQUE: 'Hydraulique', PNEUMATIQUE: 'Pneumatique' };
const ROLE_LABELS = { ADMIN: 'Admin', RESPONSABLE_MAINTENANCE: 'Responsable', CHEF_EQUIPE: 'Chef équipe', TECHNICIEN: 'Technicien' };

const EMPTY_FORM = { nomComplet: '', matricule: '', email: '', motDePasse: '', role: 'TECHNICIEN', specialites: [], certifications: '', actif: true };

function UserForm({ initial, onSave, onClose, isCreate }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleSpec = (s) => set('specialites', form.specialites?.includes(s) ? form.specialites.filter(x => x !== s) : [...(form.specialites || []), s]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nomComplet || !form.email || !form.role || !form.matricule) { setErr('Tous les champs obligatoires (*) doivent être remplis'); return; }
    if (isCreate && !form.motDePasse) { setErr('Mot de passe obligatoire pour la création'); return; }
    setSaving(true); setErr('');
    try {
      const payload = {
        nomComplet: form.nomComplet,
        matricule: form.matricule,
        email: form.email,
        motDePasse: form.motDePasse || undefined,
        role: form.role,
        specialites: form.specialites || [],
        certifications: form.certifications ? form.certifications.split('\n').map(s => s.trim()).filter(Boolean) : [],
        actif: form.actif !== false,
      };
      await onSave(payload);
    } catch (e) { setErr(e.message); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSubmit}>
      {err && <div className="alert alert-danger" style={{ marginBottom: 16, fontSize: 13 }}>{err}</div>}
      <div className="grid grid-2">
        <FormField label="Nom complet" required>
          <input value={form.nomComplet} onChange={e => set('nomComplet', e.target.value)} placeholder="Youssef El Amrani" required />
        </FormField>
        <FormField label="Matricule" required>
          <input value={form.matricule} onChange={e => set('matricule', e.target.value)} placeholder="EMP-0045" required />
        </FormField>
        <FormField label="Email" required>
          <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="nom@gmpp.ma" required />
        </FormField>
        <FormField label={isCreate ? 'Mot de passe *' : 'Nouveau mot de passe (optionnel)'}>
          <input type="password" value={form.motDePasse} onChange={e => set('motDePasse', e.target.value)} placeholder={isCreate ? 'Min. 8 caractères' : 'Laisser vide = inchangé'} />
        </FormField>
        <FormField label="Rôle" required>
          <Select value={form.role} onChange={v => set('role', v)} options={ROLE_OPTIONS} />
        </FormField>
        <FormField label="Statut">
          <Select value={form.actif ? 'true' : 'false'} onChange={v => set('actif', v === 'true')}
            options={[{ value: 'true', label: 'Actif' }, { value: 'false', label: 'Inactif' }]} />
        </FormField>
      </div>
      <FormField label="Spécialités">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
          {SPECIALITE_OPTIONS.map(s => (
            <label key={s.value} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13,
              padding: '5px 10px', borderRadius: 6, border: '1px solid var(--border)',
              background: form.specialites?.includes(s.value) ? 'var(--accent)' : 'transparent',
              color: form.specialites?.includes(s.value) ? '#fff' : 'var(--text-secondary)', transition: 'all 0.15s' }}>
              <input type="checkbox" checked={form.specialites?.includes(s.value) || false} onChange={() => toggleSpec(s.value)} style={{ display: 'none' }} />
              {s.label}
            </label>
          ))}
        </div>
      </FormField>
      <FormField label="Certifications (une par ligne)">
        <textarea value={form.certifications} onChange={e => set('certifications', e.target.value)} rows={3}
          placeholder="CACES R484&#10;Habilitation électrique B1V&#10;ISO 9001" style={{ resize: 'vertical' }} />
      </FormField>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement...' : (isCreate ? 'Créer' : 'Modifier')}</button>
      </div>
    </form>
  );
}

export default function TechniciensPage() {
  const { isAdmin, isResponsable } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);

  const { data: users, loading, error, refetch } = useAsync(() => utilisateursApi.getAll(), []);

  const filtered = (users || []).filter(u => {
    const q = search.toLowerCase();
    const match = !q || u.nomComplet?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.matricule?.toLowerCase().includes(q);
    const matchRole = !filterRole || u.role === filterRole;
    return match && matchRole;
  });

  const handleCreate = async (data) => {
    await utilisateursApi.create(data);
    toast.success('Utilisateur créé avec succès'); setShowForm(false); refetch();
  };
  const handleUpdate = async (data) => {
    await utilisateursApi.update(editUser.id, data);
    toast.success('Utilisateur mis à jour'); setEditUser(null); refetch();
  };
  const handleDelete = async () => {
    await utilisateursApi.delete(deleteUser.id);
    toast.success('Utilisateur supprimé'); refetch();
  };
  const handleToggle = async (u) => {
    await utilisateursApi.toggleActif(u.id);
    toast.info(u.actif ? 'Utilisateur désactivé' : 'Utilisateur activé'); refetch();
  };

  const roleColors = { ADMIN: '#ff5f6e', RESPONSABLE_MAINTENANCE: '#4f7cff', CHEF_EQUIPE: '#ffb347', TECHNICIEN: '#2dd882' };

  return (
    <div>
      <ToastContainer toasts={toast.toasts} />
      <PageHeader title="Utilisateurs & Techniciens" subtitle={`${filtered.length} utilisateur(s) — gestion des rôles et spécialités`}
        actions={<>
          <button className="btn btn-ghost" onClick={refetch}><RefreshCw size={14} /> Actualiser</button>
          {isResponsable() && <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={14} /> Nouvel utilisateur</button>}
        </>} />

      <div className="filter-bar">
        <div className="filter-search">
          <span className="filter-search-icon">
            <Search size={14} />
          </span>
          <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher par nom, email, matricule..." />
        </div>
        <Select value={filterRole} onChange={setFilterRole} options={ROLE_OPTIONS} placeholder="Tous les rôles" style={{ width: 200 }} />
      </div>

      {loading && <Spinner />}
      {error && <ErrorAlert message={error} onRetry={refetch} />}
      {!loading && !error && filtered.length === 0 && (
        <EmptyState icon="👷" title="Aucun utilisateur trouvé"
          action={isResponsable() && <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={14} /> Créer un utilisateur</button>} />
      )}

      {!loading && filtered.length > 0 && (
        <div style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {filtered.map(u => (
            <div key={u.id} className="card" style={{ opacity: u.actif === false ? 0.65 : 1, transition: 'opacity 0.2s' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
                <div className="avatar" style={{ width: 44, height: 44, fontSize: 18, flexShrink: 0, background: (roleColors[u.role] || 'var(--accent)') + '22', color: roleColors[u.role] || 'var(--accent)' }}>
                  {u.nomComplet?.[0]?.toUpperCase() || '?'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{u.nomComplet}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: 2 }}>{u.matricule}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                  <StatusBadge statut={u.role} />
                  <span style={{ fontSize: 11, color: u.actif !== false ? 'var(--success)' : 'var(--danger)' }}>
                    {u.actif !== false ? '● Actif' : '● Inactif'}
                  </span>
                </div>
              </div>

              {u.specialites && u.specialites.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
                  {u.specialites.map(s => (
                    <span key={s} className="badge badge-default" style={{ fontSize: 10 }}>{SPECIALITE_LABELS[s] || s}</span>
                  ))}
                </div>
              )}

              {u.certifications && u.certifications.length > 0 && (
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>
                  <Star size={10} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                  {u.certifications.slice(0, 2).join(' · ')}{u.certifications.length > 2 && ` +${u.certifications.length - 2}`}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {u.nbInterventions || 0} intervention{(u.nbInterventions || 0) !== 1 ? 's' : ''}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {isAdmin() && (
                    <button onClick={() => handleToggle(u)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: u.actif !== false ? 'var(--success)' : 'var(--text-muted)', padding: 4 }}>
                      {u.actif !== false ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                    </button>
                  )}
                  {isResponsable() && (
                    <button className="btn btn-ghost" style={{ padding: '4px 7px' }} onClick={() => setEditUser(u)}><Edit2 size={13} /></button>
                  )}
                  {isAdmin() && (
                    <button className="btn btn-ghost" style={{ padding: '4px 7px', color: 'var(--danger)' }} onClick={() => setDeleteUser(u)}><Trash2 size={13} /></button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nouvel utilisateur" size="lg">
        <UserForm onSave={handleCreate} onClose={() => setShowForm(false)} isCreate />
      </Modal>

      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Modifier l'utilisateur" size="lg">
        {editUser && <UserForm initial={{
          ...editUser,
          certifications: (editUser.certifications || []).join('\n'),
          motDePasse: '',
          specialites: editUser.specialites ? [...editUser.specialites] : [],
        }} onSave={handleUpdate} onClose={() => setEditUser(null)} isCreate={false} />}
      </Modal>

      <ConfirmDialog open={!!deleteUser} onClose={() => setDeleteUser(null)} onConfirm={handleDelete} danger
        title="Supprimer l'utilisateur"
        message={`Supprimer définitivement "${deleteUser?.nomComplet}" (${deleteUser?.matricule}) ? Cette action est irréversible.`} />
    </div>
  );
}
