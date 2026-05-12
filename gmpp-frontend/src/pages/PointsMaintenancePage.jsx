import React, { useState } from 'react';
import { Plus, Edit2, Trash2, RefreshCw, ToggleLeft, ToggleRight, Search } from 'lucide-react';
import { pointsApi, machinesApi } from '../api/services';
import { useAsync, useToast } from '../hooks';
import { Modal, ConfirmDialog, StatusBadge, EmptyState, ErrorAlert, Spinner, PageHeader, FormField, Select, ToastContainer } from '../components/UI';
import { useAuth } from '../context/AuthContext';

const TYPE_OP_OPTIONS = [
  { value: 'GRAISSAGE', label: 'Graissage' },
  { value: 'VIDANGE_HUILE', label: "Vidange d'huile" },
  { value: 'VERIFICATION_COURROIE', label: 'Vérification courroie' },
  { value: 'VERIFICATION_ROULEMENT', label: 'Vérification roulement' },
  { value: 'CONTROLE_FILTRES', label: 'Contrôle filtres' },
  { value: 'SERRAGE_VISSERIE', label: 'Serrage visserie' },
];

const FREQ_OPTIONS = [
  { value: 'QUOTIDIENNE', label: 'Quotidienne' },
  { value: 'HEBDOMADAIRE', label: 'Hebdomadaire' },
  { value: 'MENSUELLE', label: 'Mensuelle' },
  { value: 'TRIMESTRIELLE', label: 'Trimestrielle' },
  { value: 'SEMESTRIELLE', label: 'Semestrielle' },
  { value: 'ANNUELLE', label: 'Annuelle' },
  { value: 'PAR_HEURES', label: 'Par heures' },
];

const FREQ_LABELS = {
  QUOTIDIENNE: 'Quotidienne', HEBDOMADAIRE: 'Hebdomadaire', MENSUELLE: 'Mensuelle',
  TRIMESTRIELLE: 'Trimestrielle', SEMESTRIELLE: 'Semestrielle', ANNUELLE: 'Annuelle', PAR_HEURES: 'Par heures'
};

const TYPE_LABELS = {
  GRAISSAGE: 'Graissage', VIDANGE_HUILE: "Vidange d'huile", VERIFICATION_COURROIE: 'Vérif. courroie',
  VERIFICATION_ROULEMENT: 'Vérif. roulement', CONTROLE_FILTRES: 'Contrôle filtres', SERRAGE_VISSERIE: 'Serrage visserie'
};

const EMPTY_FORM = {
  machineId: '', typeOperation: '', description: '', localisationSurMachine: '',
  typeConsommable: '', referenceConsommable: '', quantiteNecessaire: '', uniteQuantite: '',
  frequence: '', intervalleHeures: '', prochaineDateIntervention: '',
};

function PointForm({ initial, machines, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const machineOptions = (machines || []).map(m => ({ value: String(m.id), label: m.nom }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.machineId || !form.typeOperation || !form.frequence) { setErr('Machine, type et fréquence obligatoires'); return; }
    setSaving(true); setErr('');
    try {
      const payload = {
        ...form,
        machineId: parseInt(form.machineId),
        quantiteNecessaire: form.quantiteNecessaire ? parseFloat(form.quantiteNecessaire) : null,
        intervalleHeures: form.intervalleHeures ? parseInt(form.intervalleHeures) : null,
        prochaineDateIntervention: form.prochaineDateIntervention || null,
      };
      await onSave(payload);
    } catch (e) { setErr(e.message); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSubmit}>
      {err && <div className="alert alert-danger" style={{ marginBottom: 16, fontSize: 13 }}>{err}</div>}
      <div className="grid grid-2">
        <FormField label="Machine" required>
          <Select value={String(form.machineId || '')} onChange={v => set('machineId', v)} options={machineOptions} placeholder="Sélectionner une machine" />
        </FormField>
        <FormField label="Type d'opération" required>
          <Select value={form.typeOperation} onChange={v => set('typeOperation', v)} options={TYPE_OP_OPTIONS} />
        </FormField>
        <FormField label="Description" style={{ gridColumn: '1/-1' }}>
          <input value={form.description} onChange={e => set('description', e.target.value)} placeholder="Description détaillée de l'opération" />
        </FormField>
        <FormField label="Localisation sur la machine">
          <input value={form.localisationSurMachine} onChange={e => set('localisationSurMachine', e.target.value)} placeholder="Réservoir hydraulique, Axes X,Y,Z..." />
        </FormField>
        <FormField label="Type consommable">
          <input value={form.typeConsommable} onChange={e => set('typeConsommable', e.target.value)} placeholder="Graisse lithium, Huile HV46..." />
        </FormField>
        <FormField label="Référence consommable">
          <input value={form.referenceConsommable} onChange={e => set('referenceConsommable', e.target.value)} placeholder="Référence fabricant" />
        </FormField>
        <FormField label="Quantité nécessaire">
          <input type="number" value={form.quantiteNecessaire} onChange={e => set('quantiteNecessaire', e.target.value)} min="0" step="0.01" placeholder="25" />
        </FormField>
        <FormField label="Unité">
          <input value={form.uniteQuantite} onChange={e => set('uniteQuantite', e.target.value)} placeholder="L, g, unités..." />
        </FormField>
        <FormField label="Fréquence" required>
          <Select value={form.frequence} onChange={v => set('frequence', v)} options={FREQ_OPTIONS} />
        </FormField>
        {form.frequence === 'PAR_HEURES' && (
          <FormField label="Intervalle (heures)">
            <input type="number" value={form.intervalleHeures} onChange={e => set('intervalleHeures', e.target.value)} min="1" placeholder="250" />
          </FormField>
        )}
        <FormField label="Prochaine date d'intervention">
          <input type="date" value={form.prochaineDateIntervention} onChange={e => set('prochaineDateIntervention', e.target.value)} />
        </FormField>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement...' : (initial ? 'Modifier' : 'Créer')}</button>
      </div>
    </form>
  );
}

export default function PointsMaintenancePage() {
  const { isResponsable } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filterFreq, setFilterFreq] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editPoint, setEditPoint] = useState(null);
  const [deletePoint, setDeletePoint] = useState(null);

  const { data: points, loading, error, refetch } = useAsync(() => pointsApi.getAll(), []);
  const { data: machines } = useAsync(() => machinesApi.getAll(), []);

  const filtered = (points || []).filter(p => {
    const q = search.toLowerCase();
    const match = !q || p.machineNom?.toLowerCase().includes(q) || TYPE_LABELS[p.typeOperation]?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q);
    const matchFreq = !filterFreq || p.frequence === filterFreq;
    return match && matchFreq;
  });

  const isLate = (d) => d && new Date(d) < new Date();

  const handleCreate = async (data) => {
    await pointsApi.create(data);
    toast.success('Point de maintenance créé');
    setShowForm(false); refetch();
  };

  const handleUpdate = async (data) => {
    await pointsApi.update(editPoint.id, data);
    toast.success('Point de maintenance mis à jour');
    setEditPoint(null); refetch();
  };

  const handleDelete = async () => {
    await pointsApi.delete(deletePoint.id);
    toast.success('Point supprimé');
    refetch();
  };

  const handleToggle = async (p) => {
    await pointsApi.toggleActif(p.id);
    toast.info(p.actif ? 'Point désactivé' : 'Point activé');
    refetch();
  };

  return (
    <div>
      <ToastContainer toasts={toast.toasts} />
      <PageHeader title="Points de maintenance" subtitle={`${filtered.length} point(s) — opérations périodiques sur les machines`}
        actions={<>
          <button className="btn btn-ghost" onClick={refetch}><RefreshCw size={14} /> Actualiser</button>
          {isResponsable() && <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={14} /> Nouveau point</button>}
        </>} />

      <div className="filter-bar">
        <div className="filter-search">
          <span className="filter-search-icon">
            <Search size={14} />
          </span>
          <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..." />
        </div>
        <Select value={filterFreq} onChange={setFilterFreq} options={FREQ_OPTIONS} placeholder="Toutes les fréquences" style={{ width: 200 }} />
      </div>

      {loading && <Spinner />}
      {error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState icon="🔧" title="Aucun point de maintenance" subtitle="Définissez les opérations périodiques sur vos machines"
          action={isResponsable() && <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={14} /> Ajouter un point</button>} />
      )}

      {!loading && filtered.length > 0 && (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Machine</th>
                <th>Opération</th>
                <th>Consommable</th>
                <th>Fréquence</th>
                <th>Prochaine date</th>
                <th>Actif</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} style={{ opacity: p.actif === false ? 0.5 : 1 }}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.machineNom || '—'}</div>
                    {p.localisationSurMachine && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.localisationSurMachine}</div>}
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{TYPE_LABELS[p.typeOperation] || p.typeOperation}</div>
                    {p.description && <div style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.description}</div>}
                  </td>
                  <td style={{ fontSize: 13 }}>
                    {p.typeConsommable ? (
                      <><div>{p.typeConsommable}</div><div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{p.quantiteNecessaire} {p.uniteQuantite}</div></>
                    ) : '—'}
                  </td>
                  <td><span className="badge badge-accent" style={{ fontSize: 11 }}>{FREQ_LABELS[p.frequence] || p.frequence}</span></td>
                  <td>
                    {p.prochaineDateIntervention ? (
                      <span style={{ color: isLate(p.prochaineDateIntervention) ? 'var(--danger)' : 'var(--text-secondary)', fontSize: 13 }}>
                        {isLate(p.prochaineDateIntervention) && '⚠ '}{new Date(p.prochaineDateIntervention).toLocaleDateString('fr-FR')}
                      </span>
                    ) : '—'}
                  </td>
                  <td>
                    <button onClick={() => handleToggle(p)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: p.actif !== false ? 'var(--success)' : 'var(--text-muted)' }}>
                      {p.actif !== false ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      {isResponsable() && <>
                        <button className="btn btn-ghost" style={{ padding: '5px 8px' }} onClick={() => setEditPoint(p)}><Edit2 size={13} /></button>
                        <button className="btn btn-ghost" style={{ padding: '5px 8px', color: 'var(--danger)' }} onClick={() => setDeletePoint(p)}><Trash2 size={13} /></button>
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nouveau point de maintenance" size="lg">
        <PointForm machines={machines} onSave={handleCreate} onClose={() => setShowForm(false)} />
      </Modal>

      <Modal open={!!editPoint} onClose={() => setEditPoint(null)} title="Modifier le point de maintenance" size="lg">
        {editPoint && <PointForm initial={{
          ...editPoint, machineId: String(editPoint.machineId || ''),
          prochaineDateIntervention: editPoint.prochaineDateIntervention || '',
        }} machines={machines} onSave={handleUpdate} onClose={() => setEditPoint(null)} />}
      </Modal>

      <ConfirmDialog open={!!deletePoint} onClose={() => setDeletePoint(null)} onConfirm={handleDelete} danger
        title="Supprimer le point de maintenance"
        message={`Supprimer ce point de maintenance (${TYPE_LABELS[deletePoint?.typeOperation]} — ${deletePoint?.machineNom}) ? Les interventions associées seront également supprimées.`} />
    </div>
  );
}
