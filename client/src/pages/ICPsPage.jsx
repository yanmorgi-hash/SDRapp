import { useState } from 'react';
import { useICPs } from '../hooks/useICPs.js';
import ICPCard from '../components/icp/ICPCard.jsx';
import ICPForm from '../components/icp/ICPForm.jsx';
import ICPGenerateModal from '../components/icp/ICPGenerateModal.jsx';
import Modal from '../components/shared/Modal.jsx';
import ConfirmDialog from '../components/shared/ConfirmDialog.jsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';
import ErrorBanner from '../components/shared/ErrorBanner.jsx';

export default function ICPsPage() {
  const { icps, loading, error, createICP, updateICP, deleteICP, refetch } = useICPs();
  const [showGenerate, setShowGenerate] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleCreate = async (data) => {
    try {
      setFormLoading(true);
      setFormError('');
      await createICP(data);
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
      await updateICP(editTarget.id, data);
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
          <h1 className="text-2xl font-bold text-gray-900">ICPs & Personas</h1>
          <p className="text-sm text-gray-500 mt-1">Define your Ideal Customer Profiles and buyer personas</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowGenerate(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700">
            Generate with AI
          </button>
          <button onClick={() => setShowCreate(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
            Add Manually
          </button>
        </div>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner message="Loading ICPs..." />
      ) : icps.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-4xl mb-4">🎯</p>
          <p className="font-medium">No ICPs yet</p>
          <p className="text-sm mt-1">Generate with AI from your product description or add one manually.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {icps.map((icp) => (
            <ICPCard key={icp.id} icp={icp} onEdit={setEditTarget} onDelete={setConfirmDelete} />
          ))}
        </div>
      )}

      {showGenerate && (
        <ICPGenerateModal onClose={() => setShowGenerate(false)} onSaved={refetch} />
      )}

      {showCreate && (
        <Modal title="Add ICP" onClose={() => setShowCreate(false)}>
          <ErrorBanner message={formError} />
          <ICPForm onSubmit={handleCreate} onCancel={() => setShowCreate(false)} loading={formLoading} />
        </Modal>
      )}

      {editTarget && (
        <Modal title="Edit ICP" onClose={() => setEditTarget(null)}>
          <ErrorBanner message={formError} />
          <ICPForm initial={editTarget} onSubmit={handleUpdate} onCancel={() => setEditTarget(null)} loading={formLoading} />
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          message={`Delete ICP "${confirmDelete.name}"? This will also delete all associated personas.`}
          onConfirm={() => { deleteICP(confirmDelete.id); setConfirmDelete(null); }}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
