import { useState } from 'react';
import { useCampaigns } from '../hooks/useCampaigns.js';
import CampaignCard from '../components/campaign/CampaignCard.jsx';
import CampaignForm from '../components/campaign/CampaignForm.jsx';
import Modal from '../components/shared/Modal.jsx';
import ConfirmDialog from '../components/shared/ConfirmDialog.jsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';
import ErrorBanner from '../components/shared/ErrorBanner.jsx';

export default function CampaignsPage() {
  const { campaigns, loading, error, createCampaign, updateCampaign, deleteCampaign } = useCampaigns();
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const lastCampaign = campaigns[0] || null;

  const handleCreate = async (data) => {
    try {
      setFormLoading(true);
      setFormError('');
      await createCampaign(data);
      setShowCreate(false);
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
      await updateCampaign(editTarget.id, data);
      setEditTarget(null);
    } catch (e) {
      setFormError(e.response?.data?.error || e.message);
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
          <p className="text-sm text-gray-500 mt-1">ICP & Persona generation, organised by company</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
        >
          + New Campaign
        </button>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner message="Loading campaigns..." />
      ) : campaigns.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-xl text-gray-500">
          <div className="text-4xl mb-4">📋</div>
          <p className="font-medium">No campaigns yet</p>
          <p className="text-sm mt-1 mb-4">Create a campaign to start generating ICPs and personas.</p>
          <button onClick={() => setShowCreate(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
            Create your first campaign
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map((c) => (
            <CampaignCard
              key={c.id}
              campaign={c}
              onEdit={setEditTarget}
              onDelete={setConfirmDelete}
            />
          ))}
        </div>
      )}

      {showCreate && (
        <Modal title="New Campaign" onClose={() => setShowCreate(false)}>
          <ErrorBanner message={formError} />
          <CampaignForm
            lastCampaign={lastCampaign}
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            loading={formLoading}
          />
        </Modal>
      )}

      {editTarget && (
        <Modal title="Edit Campaign" onClose={() => setEditTarget(null)}>
          <ErrorBanner message={formError} />
          <CampaignForm
            initial={editTarget}
            onSubmit={handleUpdate}
            onCancel={() => setEditTarget(null)}
            loading={formLoading}
          />
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          message={`Delete campaign "${confirmDelete.companyName}"? All ICPs, personas, and sources in this campaign will be deleted.`}
          onConfirm={() => { deleteCampaign(confirmDelete.id); setConfirmDelete(null); }}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
