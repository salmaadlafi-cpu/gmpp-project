import React, { useState, useCallback } from 'react';
import { Plus, Edit2, Trash2, Search, Filter, RefreshCw, Gauge, ChevronLeft, ChevronRight } from 'lucide-react';
import { machinesApi } from '../api/services';
import { useAsync, useToast } from '../hooks';
import { Modal, ConfirmDialog, StatusBadge, EmptyState, ErrorAlert, Spinner, PageHeader, FormField, Select, ToastContainer } from '../components/UI';
import { useAuth } from '../context/AuthContext';

const TYPE_OPTIONS = [
  { value: 'HYDRAULIQUE', label: 'Hydraulique' },
  { value: 'PNEUMATIQUE', label: 'Pneumatique' },
  { value: 'ELECTRIQUE', label: 'Électrique' },
  { value: 'CNC', label: 'CNC' },
];

const STATUT_OPTIONS = [
  { value: 'EN_SERVICE', label: 'En service' },
  { value: 'EN_MAINTENANCE', label: 'En maintenance' },
  { value: 'HORS_SERVICE', label: 'Hors service' },
  { value: 'EN_REPARATION', label: 'En réparation' },
];

const EMPTY_FORM = {
  nom: '', typeMachine: '', marque: '', modele: '', numeroSerie: '',
  anneeFabrication: '', dateMiseEnService: '', localisation: '', atelier: '',
  zone: '', ligneProduction: '', statut: 'EN_SERVICE', compteurHoraire: 0,
};

function MachineForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nom || !form.typeMachine) { setErr('Nom et type obligatoires'); return; }
    setSaving(true);
    setErr('');
    try {
      const payload = {
        ...form,
        anneeFabrication: form.anneeFabrication ? parseInt(form.anneeFabrication) : null,
        compteurHoraire: form.compteurHoraire ? parseFloat(form.compteurHoraire) : 0,
        dateMiseEnService: form.dateMiseEnService || null,
      };
      await onSave(payload);
    } catch (e) { setErr(e.message); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSubmit}>
      {err && <div className="alert alert-danger" style={{ marginBottom: 16, fontSize: 13 }}>{err}</div>}
      <div className="grid grid-2">
        <FormField label="Nom de la machine" required>
          <input value={form.nom} onChange={e => set('nom', e.target.value)} placeholder="Presse hydraulique 1" required />
        </FormField>
        <FormField label="Type" required>
          <Select value={form.typeMachine} onChange={v => set('typeMachine', v)} options={TYPE_OPTIONS} placeholder="Sélectionner le type" />
        </FormField>
        <FormField label="Marque">
          <input value={form.marque} onChange={e => set('marque', e.target.value)} placeholder="Bosch, Siemens..." />
        </FormField>
        <FormField label="Modèle">
          <input value={form.modele} onChange={e => set('modele', e.target.value)} placeholder="HP-500" />
        </FormField>
        <FormField label="Numéro de série">
          <input value={form.numeroSerie} onChange={e => set('numeroSerie', e.target.value)} placeholder="BRH-2019-5523" />
        </FormField>
        <FormField label="Année de fabrication">
          <input type="number" value={form.anneeFabrication} onChange={e => set('anneeFabrication', e.target.value)} placeholder="2020" min="1950" max="2030" />
        </FormField>
        <FormField label="Date de mise en service">
          <input type="date" value={form.dateMiseEnService} onChange={e => set('dateMiseEnService', e.target.value)} />
        </FormField>
        <FormField label="Statut">
          <Select value={form.statut} onChange={v => set('statut', v)} options={STATUT_OPTIONS} />
        </FormField>
        <FormField label="Localisation">
          <input value={form.localisation} onChange={e => set('localisation', e.target.value)} placeholder="Atelier A - Zone 1" />
        </FormField>
        <FormField label="Atelier">
          <input value={form.atelier} onChange={e => set('atelier', e.target.value)} placeholder="Atelier A" />
        </FormField>
        <FormField label="Zone">
          <input value={form.zone} onChange={e => set('zone', e.target.value)} placeholder="Zone 1" />
        </FormField>
        <FormField label="Ligne de production">
          <input value={form.ligneProduction} onChange={e => set('ligneProduction', e.target.value)} placeholder="Ligne 2" />
        </FormField>
        <FormField label="Compteur horaire (h)">
          <input type="number" value={form.compteurHoraire} onChange={e => set('compteurHoraire', e.target.value)} min="0" step="0.1" />
        </FormField>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Enregistrement...' : (initial ? 'Modifier' : 'Créer')}
        </button>
      </div>
    </form>
  );
}

function CompteurModal({ machine, onSave, onClose }) {
  const [heures, setHeures] = useState(machine.compteurHoraire || 0);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try { await onSave(parseFloat(heures)); onClose(); }
    catch (e) { alert(e.message); }
    finally { setSaving(false); }
  };

  return (
    <Modal open onClose={onClose} title={`Compteur — ${machine.nom}`} size="sm"
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>Enregistrer</button>
      </>}>
      <FormField label="Heures de fonctionnement">
        <input type="number" value={heures} onChange={e => setHeures(e.target.value)} min="0" step="0.1" />
      </FormField>
    </Modal>
  );
}

export default function MachinesPage() {
  const { isResponsable } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editMachine, setEditMachine] = useState(null);
  const [deleteMachine, setDeleteMachine] = useState(null);
  const [compteurMachine, setCompteurMachine] = useState(null);

  const { data: machines, loading, error, refetch } = useAsync(() => machinesApi.getAll(), []);

  const filtered = (machines || []).filter(m => {
    const q = search.toLowerCase();
    const matchSearch = !q || m.nom?.toLowerCase().includes(q) || m.marque?.toLowerCase().includes(q) || m.localisation?.toLowerCase().includes(q);
    const matchStatut = !filterStatut || m.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  const handleCreate = async (data) => {
    await machinesApi.create(data);
    toast.success('Machine créée avec succès');
    setShowForm(false);
    refetch();
  };

  const handleUpdate = async (data) => {
    await machinesApi.update(editMachine.id, data);
    toast.success('Machine mise à jour');
    setEditMachine(null);
    refetch();
  };

  const handleDelete = async () => {
    await machinesApi.delete(deleteMachine.id);
    toast.success('Machine supprimée');
    refetch();
  };

  const handleCompteur = async (heures) => {
    await machinesApi.updateCompteur(compteurMachine.id, heures);
    toast.success('Compteur mis à jour');
    setCompteurMachine(null);
    refetch();
  };

  return (
    <div>
      <ToastContainer toasts={toast.toasts} />
      <PageHeader title="Parc machines" subtitle={`${filtered.length} machine(s) — gestion du parc industriel`}
        actions={<>
          <button className="btn btn-ghost" onClick={refetch}><RefreshCw size={14} /> Actualiser</button>
          {isResponsable() && <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={14} /> Nouvelle machine</button>}
        </>} />

      <div className="filter-bar">
        <div className="filter-search">
          <span className="filter-search-icon">
            <Search size={14} />
          </span>
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher par nom, marque, localisation..."
          />
        </div>
        <Select value={filterStatut} onChange={setFilterStatut}
          options={STATUT_OPTIONS} placeholder="Tous les statuts"
        />
      </div>

      {loading && <Spinner />}
      {error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState icon="⚙️" title="Aucune machine trouvée"
          subtitle={search ? 'Modifiez vos critères de recherche' : 'Commencez par ajouter une machine'}
          action={isResponsable() && <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={14} /> Ajouter une machine</button>} />
      )}

      {!loading && filtered.length > 0 && (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Machine</th>
                <th>Type</th>
                <th>Localisation</th>
                <th>Compteur (h)</th>
                <th>Statut</th>
                <th>Points maint.</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(m => (
                <tr key={m.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{m.nom}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.marque} {m.modele}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{m.numeroSerie}</div>
                  </td>
                  <td><span className="badge badge-accent" style={{ fontSize: 11 }}>{m.typeMachine}</span></td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{m.localisation || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 600 }}>{(m.compteurHoraire || 0).toLocaleString()}</span>
                      <button title="Mettre à jour compteur" onClick={() => setCompteurMachine(m)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}>
                        <Gauge size={13} />
                      </button>
                    </div>
                  </td>
                  <td><StatusBadge statut={m.statut} /></td>
                  <td style={{ textAlign: 'center' }}><span className="badge badge-default">{m.nbPointsMaintenance || 0}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      {isResponsable() && <>
                        <button className="btn btn-ghost" style={{ padding: '5px 8px' }} onClick={() => setEditMachine(m)}>
                          <Edit2 size={13} />
                        </button>
                        <button className="btn btn-ghost" style={{ padding: '5px 8px', color: 'var(--danger)' }} onClick={() => setDeleteMachine(m)}>
                          <Trash2 size={13} />
                        </button>
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nouvelle machine" size="lg">
        <MachineForm onSave={handleCreate} onClose={() => setShowForm(false)} />
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editMachine} onClose={() => setEditMachine(null)} title="Modifier la machine" size="lg">
        {editMachine && (
          <MachineForm initial={{
            ...editMachine,
            dateMiseEnService: editMachine.dateMiseEnService ? editMachine.dateMiseEnService.split('T')[0] : '',
          }} onSave={handleUpdate} onClose={() => setEditMachine(null)} />
        )}
      </Modal>

      {/* Compteur modal */}
      {compteurMachine && (
        <CompteurModal machine={compteurMachine} onSave={handleCompteur} onClose={() => setCompteurMachine(null)} />
      )}

      {/* Confirm delete */}
      <ConfirmDialog open={!!deleteMachine} onClose={() => setDeleteMachine(null)} onConfirm={handleDelete} danger
        title="Supprimer la machine"
        message={`Êtes-vous sûr de vouloir supprimer "${deleteMachine?.nom}" ? Cette action est irréversible et supprimera aussi les points de maintenance associés.`} />
    </div>
  );
}
