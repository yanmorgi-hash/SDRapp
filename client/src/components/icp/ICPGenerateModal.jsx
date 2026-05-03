import { useState } from 'react';
import Modal from '../shared/Modal.jsx';
import MultiSourceUploader from './MultiSourceUploader.jsx';
import ErrorBanner from '../shared/ErrorBanner.jsx';
import { createICP } from '../../api/icpsApi.js';

export default function ICPGenerateModal({ campaignId, onClose, onSaved }) {
  const [step, setStep] = useState('form'); // 'form' | 'drafts'
  const [productName, setProductName] = useState('');
  const [icpCampaignName, setIcpCampaignName] = useState('');
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(new Set());
  const [saving, setSaving] = useState(null);

  const handleDraftsReady = (d) => {
    setDrafts(d);
    setStep('drafts');
  };

  const handleSave = async (draft, idx) => {
    try {
      setSaving(idx);
      await createICP({ ...draft, campaignId, productName, icpCampaignName });
      setSaved((prev) => new Set([...prev, idx]));
      onSaved();
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setSaving(null);
    }
  };

  return (
    <Modal title="Generate ICPs with AI" onClose={onClose} wide>
      <ErrorBanner message={error} />

      {step === 'form' && (
        <>
          {/* Tagging fields */}
          <div className="grid grid-cols-2 gap-4 mb-5 pb-5 border-b border-gray-100">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Product Name <span className="text-gray-400">(tag)</span></label>
              <input
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Acme Platform"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">ICP Campaign Name <span className="text-gray-400">(tag)</span></label>
              <input
                value={icpCampaignName}
                onChange={(e) => setIcpCampaignName(e.target.value)}
                placeholder="e.g. Q1 ENT Push"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <MultiSourceUploader
            campaignId={campaignId}
            onDraftsReady={handleDraftsReady}
            onError={setError}
            loading={loading}
            setLoading={setLoading}
            productName={productName}
            icpCampaignName={icpCampaignName}
          />
        </>
      )}

      {step === 'drafts' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Review the generated ICPs and save the ones you want to keep.</p>
          {drafts.map((draft, idx) => (
            <div key={idx} className={`border rounded-xl p-4 ${saved.has(idx) ? 'border-green-300 bg-green-50' : 'border-gray-200'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-1.5 text-xs text-gray-600">
                  <p className="font-semibold text-sm text-gray-900">{draft.name}</p>
                  <p><span className="font-medium text-gray-700">Industry:</span> {draft.industry}</p>
                  <p><span className="font-medium text-gray-700">Size:</span> {draft.companySize}</p>
                  {draft.geography && <p><span className="font-medium text-gray-700">Geo:</span> {draft.geography}</p>}
                  {draft.painPoints?.length > 0 && (
                    <p><span className="font-medium text-gray-700">Pain Points:</span> {draft.painPoints.join(', ')}</p>
                  )}
                  {draft.rationale && <p className="italic text-gray-500 mt-1">{draft.rationale}</p>}
                  {(productName || icpCampaignName) && (
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {productName && <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-xs">{productName}</span>}
                      {icpCampaignName && <span className="bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full text-xs">{icpCampaignName}</span>}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleSave(draft, idx)}
                  disabled={saved.has(idx) || saving === idx}
                  className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg ${
                    saved.has(idx) ? 'bg-green-100 text-green-700' : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50'
                  }`}
                >
                  {saved.has(idx) ? 'Saved' : saving === idx ? 'Saving...' : 'Save ICP'}
                </button>
              </div>
            </div>
          ))}
          <div className="flex justify-between pt-2">
            <button onClick={() => { setStep('form'); setSaved(new Set()); }} className="text-sm text-gray-500 hover:text-gray-700">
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
