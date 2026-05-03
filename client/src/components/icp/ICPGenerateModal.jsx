import { useState } from 'react';
import Modal from '../shared/Modal.jsx';
import ProductUploader from './ProductUploader.jsx';
import ErrorBanner from '../shared/ErrorBanner.jsx';
import { createICP } from '../../api/icpsApi.js';

export default function ICPGenerateModal({ onClose, onSaved }) {
  const [drafts, setDrafts] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(new Set());
  const [saving, setSaving] = useState(null);

  const handleSave = async (draft, idx) => {
    try {
      setSaving(idx);
      await createICP(draft);
      setSaved((prev) => new Set([...prev, idx]));
      onSaved();
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setSaving(null);
    }
  };

  return (
    <Modal title="Generate ICPs with AI" onClose={onClose} wide={!!drafts}>
      <ErrorBanner message={error} />
      {!drafts ? (
        <ProductUploader
          onDraftsReady={setDrafts}
          onError={setError}
          loading={loading}
          setLoading={setLoading}
        />
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Review the generated ICPs below and save the ones you want to keep.</p>
          {drafts.map((draft, idx) => (
            <div key={idx} className={`border rounded-xl p-4 ${saved.has(idx) ? 'border-green-300 bg-green-50' : 'border-gray-200'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <h3 className="font-semibold text-gray-900 text-sm">{draft.name}</h3>
                  <div className="text-xs text-gray-600 space-y-1">
                    <p><span className="font-medium">Industry:</span> {draft.industry}</p>
                    <p><span className="font-medium">Size:</span> {draft.companySize}</p>
                    {draft.geography && <p><span className="font-medium">Geo:</span> {draft.geography}</p>}
                    {draft.painPoints?.length > 0 && (
                      <p><span className="font-medium">Pain Points:</span> {draft.painPoints.join(', ')}</p>
                    )}
                    {draft.rationale && <p className="italic text-gray-500">{draft.rationale}</p>}
                  </div>
                </div>
                <button
                  onClick={() => handleSave(draft, idx)}
                  disabled={saved.has(idx) || saving === idx}
                  className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg ${
                    saved.has(idx)
                      ? 'bg-green-100 text-green-700'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50'
                  }`}
                >
                  {saved.has(idx) ? 'Saved' : saving === idx ? 'Saving...' : 'Save this ICP'}
                </button>
              </div>
            </div>
          ))}
          <div className="flex justify-between pt-2">
            <button onClick={() => setDrafts(null)} className="text-sm text-gray-500 hover:text-gray-700">
              Start over
            </button>
            <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
              Done
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
