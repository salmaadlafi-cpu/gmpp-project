import React, { useState, useRef, useCallback } from 'react';
import { Plus, Edit2, Trash2, RefreshCw, Play, CheckCircle, XCircle, Search, Camera, X as XIcon, ClipboardList } from 'lucide-react';
import { interventionsApi, machinesApi, utilisateursApi, pointsApi } from '../api/services';
import { useAsync, useToast } from '../hooks';
import { Modal, ConfirmDialog, StatusBadge, EmptyState, ErrorAlert, Spinner, PageHeader, FormField, Select, ToastContainer } from '../components/UI';
import { useAuth } from '../context/AuthContext';

const STATUT_OPTIONS = [
  { value: 'PLANIFIEE', label: 'Planifiee' },
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'TERMINEE', label: 'Terminee' },
  { value: 'ANNULEE', label: 'Annulee' },
  { value: 'EN_RETARD', label: 'En retard' },
];

const ETAT_OPTIONS = [
  { value: 'NORMAL', label: 'Normal' },
  { value: 'USURE_DETECTEE', label: 'Usure detectee' },
  { value: 'ANOMALIE_TROUVEE', label: 'Anomalie trouvee' },
  { value: 'REPARATION_NECESSAIRE', label: 'Reparation necessaire' },
];

const EMPTY_FORM = {
  machineId: '',
  pointMaintenanceId: '',
  technicienId: '',
  datePlanifiee: '',
  observations: '',
  statut: 'PLANIFIEE',
};

function ImageUploadZone({ files, onChange, maxFiles = 5 }) {
  const inputRef = useRef();
  const [dragging, setDragging] = useState(false);

  const addFiles = useCallback((newFiles) => {
    const accepted = Array.from(newFiles || []).filter((file) => file.type?.startsWith('image/'));
    const all = [...files, ...accepted].slice(0, maxFiles);
    onChange(all);
    if (inputRef.current) inputRef.current.value = '';
  }, [files, maxFiles, onChange]);

  const removeFile = (idx) => {
    onChange(files.filter((_, i) => i !== idx));
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }, [addFiles]);

  return (
    <div>
      <div
        className={`image-upload-zone${dragging ? ' drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <Camera size={22} style={{ color: 'var(--text-muted)', marginBottom: 8 }} />
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
          Cliquez ou glissez-deposez des images
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
          JPG, PNG, WEBP - max {maxFiles} fichiers, 10 Mo chacun
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="image-preview-grid">
          {files.map((f, idx) => (
            <div key={`${f.name}-${idx}`} className="image-preview-item">
              <img src={URL.createObjectURL(f)} alt={f.name} />
              <button type="button" className="image-preview-remove" onClick={(e) => { e.stopPropagation(); removeFile(idx); }} aria-label="Retirer l'image">
                <XIcon size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InterventionForm({ initial, machines, techniciens, points, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const machineOptions = (machines || []).map((m) => ({ value: String(m.id), label: m.nom }));
  const techOptions = (techniciens || []).map((t) => ({ value: String(t.id), label: `${t.nomComplet} (${t.role})` }));
  const pointOptions = (points || [])
    .filter((p) => !form.machineId || String(p.machineId) === String(form.machineId))
    .map((p) => ({ value: String(p.id), label: `${p.typeOperation?.replace('_', ' ')} - ${p.localisationSurMachine || p.description || ''}` }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.machineId || !form.datePlanifiee) {
      setErr('Machine et date planifiee obligatoires');
      return;
    }

    setSaving(true);
    setErr('');
    try {
      await onSave({
        machineId: parseInt(form.machineId, 10),
        pointMaintenanceId: form.pointMaintenanceId ? parseInt(form.pointMaintenanceId, 10) : null,
        technicienId: form.technicienId ? parseInt(form.technicienId, 10) : null,
        datePlanifiee: form.datePlanifiee ? new Date(form.datePlanifiee).toISOString() : null,
        statut: form.statut || 'PLANIFIEE',
        observations: form.observations || '',
      });
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {err && <div className="alert alert-danger" style={{ marginBottom: 16, fontSize: 13 }}>{err}</div>}
      <div className="grid grid-2">
        <FormField label="Machine" required>
          <Select value={String(form.machineId || '')} onChange={(v) => { set('machineId', v); set('pointMaintenanceId', ''); }} options={machineOptions} />
        </FormField>
        <FormField label="Point de maintenance">
          <Select value={String(form.pointMaintenanceId || '')} onChange={(v) => set('pointMaintenanceId', v)} options={pointOptions} placeholder="Optionnel" />
        </FormField>
        <FormField label="Technicien assigne">
          <Select value={String(form.technicienId || '')} onChange={(v) => set('technicienId', v)} options={techOptions} placeholder="Non assigne" />
        </FormField>
        <FormField label="Date planifiee" required>
          <input type="datetime-local" value={form.datePlanifiee} onChange={(e) => set('datePlanifiee', e.target.value)} required />
        </FormField>
        <FormField label="Statut">
          <Select value={form.statut} onChange={(v) => set('statut', v)} options={STATUT_OPTIONS} />
        </FormField>
        <FormField label="Observations">
          <textarea value={form.observations} onChange={(e) => set('observations', e.target.value)} rows={3} placeholder="Notes, remarques..." />
        </FormField>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Enregistrement...' : (initial ? 'Modifier' : 'Creer')}</button>
      </div>
    </form>
  );
}

function ConfirmerForm({ intervention, onSave, onClose }) {
  const [form, setForm] = useState({ dureeEffectiveMinutes: '', observations: '', etatConstate: 'NORMAL', signatureTechnicien: '' });
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.etatConstate) {
      setErr('Etat constate obligatoire');
      return;
    }

    setSaving(true);
    setErr('');
    try {
      await onSave({
        confirmData: {
          dureeEffectiveMinutes: form.dureeEffectiveMinutes ? parseInt(form.dureeEffectiveMinutes, 10) : null,
          observations: form.observations,
          etatConstate: form.etatConstate,
          signatureTechnicien: form.signatureTechnicien || 'signed',
        },
        images,
      });
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {err && <div className="alert alert-danger" style={{ marginBottom: 16, fontSize: 13 }}>{err}</div>}
      <div style={{ background: 'var(--bg-tertiary)', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
        <strong>{intervention.machineNom}</strong> - {intervention.typeOperation || 'Intervention'}
      </div>
      <div className="grid grid-2">
        <FormField label="Duree effective (minutes)">
          <input type="number" value={form.dureeEffectiveMinutes} onChange={(e) => set('dureeEffectiveMinutes', e.target.value)} min="1" placeholder="90" />
        </FormField>
        <FormField label="Etat constate" required>
          <Select value={form.etatConstate} onChange={(v) => set('etatConstate', v)} options={ETAT_OPTIONS} />
        </FormField>
        <FormField label="Observations">
          <textarea value={form.observations} onChange={(e) => set('observations', e.target.value)} rows={3} placeholder="Compte-rendu de l'intervention..." />
        </FormField>
        <FormField label="Signature technicien">
          <input value={form.signatureTechnicien} onChange={(e) => set('signatureTechnicien', e.target.value)} placeholder="Nom du technicien" />
        </FormField>
      </div>

      <FormField label="Photos de l'intervention (optionnel)">
        <ImageUploadZone files={images} onChange={setImages} maxFiles={5} />
      </FormField>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Confirmation...' : "Confirmer l'intervention"}</button>
      </div>
    </form>
  );
}

function AnnulerForm({ onSave, onClose }) {
  const [justification, setJustification] = useState('');
  const [saving, setSaving] = useState(false);
  return (
    <div>
      <FormField label="Justification de l'annulation" required>
        <textarea value={justification} onChange={(e) => setJustification(e.target.value)} rows={3} placeholder="Raison de l'annulation..." />
      </FormField>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Retour</button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={saving || !justification.trim()}
          onClick={async () => {
            setSaving(true);
            try { await onSave(justification); } finally { setSaving(false); }
          }}
        >
          {saving ? 'Annulation...' : "Confirmer l'annulation"}
        </button>
      </div>
    </div>
  );
}

function UploadImagesModal({ intervention, onSave, onClose }) {
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async () => {
    if (!images.length) {
      setErr('Selectionnez au moins une image');
      return;
    }

    setSaving(true);
    setErr('');
    try {
      await onSave(images);
    } catch (e) {
      setErr(e.message);
      setSaving(false);
    }
  };

  return (
    <div>
      {err && <div className="alert alert-danger" style={{ marginBottom: 14, fontSize: 13 }}>{err}</div>}
      <div style={{ background: 'var(--bg-tertiary)', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
        <strong>{intervention.machineNom}</strong> - Ajout de photos
      </div>
      <ImageUploadZone files={images} onChange={setImages} maxFiles={5} />
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button type="button" className="btn btn-primary" disabled={saving || !images.length} onClick={handleSubmit}>
          {saving ? 'Upload...' : `Envoyer ${images.length > 0 ? `(${images.length})` : ''}`}
        </button>
      </div>
    </div>
  );
}

export default function InterventionsPage() {
  const { isChef } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editInt, setEditInt] = useState(null);
  const [deleteInt, setDeleteInt] = useState(null);
  const [confirmerInt, setConfirmerInt] = useState(null);
  const [annulerInt, setAnnulerInt] = useState(null);
  const [uploadInt, setUploadInt] = useState(null);

  const { data: interventions, loading, error, refetch } = useAsync(() => interventionsApi.getAll(), []);
  const { data: machines } = useAsync(() => machinesApi.getAll(), []);
  const { data: techniciens } = useAsync(() => utilisateursApi.getTechniciens(), []);
  const { data: points } = useAsync(() => pointsApi.getAll(), []);

  const filtered = (interventions || []).filter((i) => {
    const q = search.toLowerCase();
    const match = !q || i.machineNom?.toLowerCase().includes(q) || i.technicienNom?.toLowerCase().includes(q) || i.typeOperation?.toLowerCase().includes(q);
    const matchStatut = !filterStatut || i.statut === filterStatut;
    return match && matchStatut;
  });

  const handleCreate = async (data) => {
    await interventionsApi.create(data);
    toast.success('Intervention creee');
    setShowForm(false);
    refetch();
  };

  const handleUpdate = async (data) => {
    await interventionsApi.update(editInt.id, data);
    toast.success('Intervention mise a jour');
    setEditInt(null);
    refetch();
  };

  const handleDelete = async () => {
    await interventionsApi.delete(deleteInt.id);
    toast.success('Intervention supprimee');
    refetch();
  };

  const handleDemarrer = async (i) => {
    try {
      await interventionsApi.demarrer(i.id);
      toast.success('Intervention demarree');
      refetch();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleConfirmer = async ({ confirmData, images }) => {
    await interventionsApi.confirmer(confirmerInt.id, confirmData);
    if (images && images.length > 0) {
      try {
        await interventionsApi.uploadImages(confirmerInt.id, images);
      } catch (e) {
        toast.error(`Intervention confirmee, upload image en erreur : ${e.message}`);
      }
    }
    toast.success('Intervention confirmee');
    setConfirmerInt(null);
    refetch();
  };

  const handleAnnuler = async (justification) => {
    await interventionsApi.annuler(annulerInt.id, justification);
    toast.info('Intervention annulee');
    setAnnulerInt(null);
    refetch();
  };

  const handleUploadImages = async (files) => {
    await interventionsApi.uploadImages(uploadInt.id, files);
    toast.success(`${files.length} image(s) uploadee(s)`);
    setUploadInt(null);
    refetch();
  };

  const fmtDate = (d) => (d ? new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-');
  const getImageUrls = (i) => (i.cheminDocument || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => interventionsApi.imageUrl(`/uploads/${p}`));

  return (
    <div>
      <ToastContainer toasts={toast.toasts} />
      <PageHeader
        title="Interventions"
        subtitle={`${filtered.length} intervention(s) - suivi des operations de maintenance`}
        actions={(
          <>
            <button type="button" className="btn btn-ghost" onClick={refetch}><RefreshCw size={14} /> Actualiser</button>
            {isChef() && <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={14} /> Nouvelle intervention</button>}
          </>
        )}
      />

      <div className="filter-bar">
        <div className="filter-search">
          <span className="filter-search-icon">
            <Search size={14} />
          </span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par machine, technicien..." />
        </div>
        <Select value={filterStatut} onChange={setFilterStatut} options={STATUT_OPTIONS} placeholder="Tous les statuts" />
      </div>

      {loading && <Spinner />}
      {error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          icon={<ClipboardList size={44} />}
          title="Aucune intervention trouvee"
          action={isChef() && <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={14} /> Creer une intervention</button>}
        />
      )}

      {!loading && filtered.length > 0 && (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Machine / Operation</th>
                <th>Technicien</th>
                <th>Date planifiee</th>
                <th>Date reelle</th>
                <th>Duree</th>
                <th>Statut</th>
                <th>Etat constate</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((i) => (
                <tr key={i.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{i.machineNom}</div>
                    {i.typeOperation && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{i.typeOperation.replace(/_/g, ' ')}</div>}
                    {getImageUrls(i).length > 0 && (
                      <div style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
                        {getImageUrls(i).slice(0, 3).map((url, idx) => (
                          <a key={url} href={url} target="_blank" rel="noreferrer" title={`Photo ${idx + 1}`}>
                            <img src={url} alt={`Intervention ${i.id}`} style={{ width: 30, height: 30, objectFit: 'cover', borderRadius: 5, border: '1px solid var(--border)' }} />
                          </a>
                        ))}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: 13 }}>{i.technicienNom || <span style={{ color: 'var(--text-muted)' }}>Non assigne</span>}</td>
                  <td style={{ fontSize: 13 }}>{fmtDate(i.datePlanifiee)}</td>
                  <td style={{ fontSize: 13 }}>{fmtDate(i.dateReelle)}</td>
                  <td style={{ fontSize: 13 }}>{i.dureeEffectiveMinutes ? `${i.dureeEffectiveMinutes} min` : '-'}</td>
                  <td><StatusBadge statut={i.statut} /></td>
                  <td>{i.etatConstate ? <StatusBadge statut={i.etatConstate} /> : '-'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                      {i.statut === 'PLANIFIEE' && isChef() && (
                        <button type="button" className="btn btn-ghost" style={{ padding: '4px 7px', fontSize: 11, color: 'var(--accent)' }} onClick={() => handleDemarrer(i)} title="Demarrer">
                          <Play size={12} />
                        </button>
                      )}
                      {i.statut === 'EN_COURS' && (
                        <button type="button" className="btn btn-ghost" style={{ padding: '4px 7px', fontSize: 11, color: 'var(--success)' }} onClick={() => setConfirmerInt(i)} title="Confirmer">
                          <CheckCircle size={12} />
                        </button>
                      )}
                      {(i.statut === 'EN_COURS' || i.statut === 'PLANIFIEE' || i.statut === 'TERMINEE') && (
                        <button type="button" className="btn btn-ghost" style={{ padding: '4px 7px', color: 'var(--info)' }} onClick={() => setUploadInt(i)} title="Ajouter des photos">
                          <Camera size={12} />
                        </button>
                      )}
                      {(i.statut === 'PLANIFIEE' || i.statut === 'EN_COURS' || i.statut === 'EN_RETARD') && isChef() && (
                        <button type="button" className="btn btn-ghost" style={{ padding: '4px 7px', color: 'var(--danger)' }} onClick={() => setAnnulerInt(i)} title="Annuler">
                          <XCircle size={12} />
                        </button>
                      )}
                      {isChef() && i.statut !== 'TERMINEE' && i.statut !== 'ANNULEE' && (
                        <button type="button" className="btn btn-ghost" style={{ padding: '4px 7px' }} onClick={() => setEditInt(i)} title="Modifier">
                          <Edit2 size={12} />
                        </button>
                      )}
                      {isChef() && (
                        <button type="button" className="btn btn-ghost" style={{ padding: '4px 7px', color: 'var(--danger)' }} onClick={() => setDeleteInt(i)} title="Supprimer">
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nouvelle intervention" size="lg">
        <InterventionForm machines={machines} techniciens={techniciens} points={points} onSave={handleCreate} onClose={() => setShowForm(false)} />
      </Modal>

      <Modal open={!!editInt} onClose={() => setEditInt(null)} title="Modifier l'intervention" size="lg">
        {editInt && (
          <InterventionForm
            initial={{
              ...editInt,
              machineId: String(editInt.machineId || ''),
              technicienId: String(editInt.technicienId || ''),
              pointMaintenanceId: String(editInt.pointMaintenanceId || ''),
              datePlanifiee: editInt.datePlanifiee ? editInt.datePlanifiee.replace('Z', '').substring(0, 16) : '',
            }}
            machines={machines}
            techniciens={techniciens}
            points={points}
            onSave={handleUpdate}
            onClose={() => setEditInt(null)}
          />
        )}
      </Modal>

      <Modal open={!!confirmerInt} onClose={() => setConfirmerInt(null)} title="Confirmer l'intervention" size="md">
        {confirmerInt && <ConfirmerForm intervention={confirmerInt} onSave={handleConfirmer} onClose={() => setConfirmerInt(null)} />}
      </Modal>

      <Modal open={!!annulerInt} onClose={() => setAnnulerInt(null)} title="Annuler l'intervention" size="sm">
        {annulerInt && <AnnulerForm onSave={handleAnnuler} onClose={() => setAnnulerInt(null)} />}
      </Modal>

      <Modal open={!!uploadInt} onClose={() => setUploadInt(null)} title="Ajouter des photos" size="md">
        {uploadInt && <UploadImagesModal intervention={uploadInt} onSave={handleUploadImages} onClose={() => setUploadInt(null)} />}
      </Modal>

      <ConfirmDialog
        open={!!deleteInt}
        onClose={() => setDeleteInt(null)}
        onConfirm={handleDelete}
        danger
        title="Supprimer l'intervention"
        message={`Supprimer l'intervention sur "${deleteInt?.machineNom}" ? Cette action est irreversible.`}
      />
    </div>
  );
}
