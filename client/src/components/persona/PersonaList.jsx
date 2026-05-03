import { useState } from 'react';
import PersonaCard from './PersonaCard.jsx';
import PersonaForm from './PersonaForm.jsx';
import Modal from '../shared/Modal.jsx';
import ConfirmDialog from '../shared/ConfirmDialog.jsx';
import ExportButton from '../shared/ExportButton.jsx';
import LoadingSpinner from '../shared/LoadingSpinner.jsx';
import ErrorBanner from '../shared/ErrorBanner.jsx';
import { generatePersonas } from '../../api/personasApi.js';
import { createICP } from '../../api/icpsApi.js';

export default function PersonaList({ icpId, personas, loading, error, onCreate, onUpdate, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [drafts, setDrafts] = useState(null);
  const [savedDrafts, setSavedDrafts] = useState(new Set());
  const [savingDraft, setSavingDraft] = useState(null);

  const handleCreate = async (data) => {
    try {
      setFormLoading(true);
      setFormError('');
      await onCreate(data);
      setShowForm(false);
    } catch (e) {
      setFormError(e.response?.data?.error || e.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    try {
      setFormLoading(true);
      setFormError('');
      await onUpdate(editTarget.id, data);
      setEditTarget(null);
    } catch (e) {
      setFormError(e.response?.data?.error || e.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setGenError('');
      const { drafts: d } = await generatePersonas(icpId);
      setDrafts(d);
    } catch (e) {
      setGenError(e.response?.data?.error || e.message);
    } finally {
      setGenerating(false);
    }
  };

  const saveDraft = async (draft, idx) => {
    try {
      setSavingDraft(idx);
      await onCreate({ ...draft, icpId });
      setSavedDrafts((prev) => new Set([...prev, idx]));
    } catch (e) {
      setGenError(e.response?.data?.error || e.message);
    } finally {
      setSavingDraft(null);
    }
  };

  const exportData = personas.map((p) => ({
    Title: p.title,
    Seniority: p.seniority,
    Responsibilities: p.responsibilities?.join('; '),
    Goals: p.goals?.join('; '),
    'Pain Points': p.painPoints?.join('; '),
    Channels: p.channels?.join(', '),
  }));

  if (loading) return <LoadingSpinner message="Loading personas..." />;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Personas ({personas.length})</h3>
        <div className="flex gap-2">
          <ExportButton data={exportData} filename="personas.csv" />
          <button onClick={handleGenerate} disabled={generating}
            className="px-3 py-2 text-sm text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-50">
            {generating ? 'Generating...' : 'Generate with AI'}
          </button>
          <button onClick={() => setShowForm(true)}
            className="px-3 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
            Add Manually
          </button>
        </div>
      </div>

      <ErrorBanner message={error || genError} />

      {drafts && (
        <div className="mb-6 border border-purple-200 bg-purple-50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-purple-800">AI-Generated Persona Drafts</p>
            <button onClick={() => { setDrafts(null); setSavedDrafts(new Set()); }}
              className="text-xs text-purple-600 hover:underline">Discard all</button>
          </div>
          <div className="grid gap-3">
            {drafts.map((draft, idx) => (
              <div key={idx} className={`bg-white rounded-lg border p-3 ${savedDrafts.has(idx) ? 'border-green-300' : 'border-purple-200'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-gray-700 space-y-1 flex-1">
                    <p className="font-semibold text-sm text-gray-900">{draft.title}</p>
                    <p><span className="font-medium">Seniority:</span> {draft.seniority}</p>
                    {draft.goals?.length > 0 && <p><span className="font-medium">Goals:</span> {draft.goals.join(', ')}</p>}
                    {draft.painPoints?.length > 0 && <p><span className="font-medium">Pain Points:</span> {draft.painPoints.join(', ')}</p>}
                  </div>
                  <button onClick={() => saveDraft(draft, idx)} disabled={savedDrafts.has(idx) || savingDraft === idx}
                    className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg ${
                      savedDrafts.has(idx) ? 'bg-green-100 text-green-700' : 'bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50'
                    }`}>
                    {savedDrafts.has(idx) ? 'Saved' : savingDraft === idx ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {personas.length === 0 && !drafts ? (
        <p className="text-sm text-gray-500 py-4">No personas yet. Generate with AI or add manually.</p>
      ) : (
        <div className="grid gap-3">
          {personas.map((p) => (
            <PersonaCard
              key={p.id}
              persona={p}
              onEdit={setEditTarget}
              onDelete={setConfirmDelete}
            />
          ))}
        </div>
      )}

      {(showForm || editTarget) && (
        <Modal title={editTarget ? 'Edit Persona' : 'Add Persona'} onClose={() => { setShowForm(false); setEditTarget(null); }}>
          <ErrorBanner message={formError} />
          <PersonaForm
            initial={editTarget || {}}
            icpId={icpId}
            onSubmit={editTarget ? handleUpdate : handleCreate}
            onCancel={() => { setShowForm(false); setEditTarget(null); }}
            loading={formLoading}
          />
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          message={`Delete persona "${confirmDelete.title}"?`}
          onConfirm={() => { onDelete(confirmDelete.id); setConfirmDelete(null); }}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
