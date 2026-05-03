import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCampaign, listUploads } from '../api/campaignsApi.js';
import { useICPs } from '../hooks/useICPs.js';
import ICPCard from '../components/icp/ICPCard.jsx';
import ICPForm from '../components/icp/ICPForm.jsx';
import ICPGenerateModal from '../components/icp/ICPGenerateModal.jsx';
import Modal from '../components/shared/Modal.jsx';
import ConfirmDialog from '../components/shared/ConfirmDialog.jsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';
import ErrorBanner from '../components/shared/ErrorBanner.jsx';

function UploadsBadge({ type, name, url }) {
  const isImage = name && /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(name);
  const isUrl = type === 'url';

  return (
    <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-xs">
      {isUrl ? (
        <svg className="w-3.5 h-3.5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101M10.172 13.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      ) : isImage ? (
        <svg className="w-3.5 h-3.5 text-green-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )}
      <span className="text-gray-700 truncate max-w-[180px]">
        {isUrl ? (url?.replace(/^https?:\/\//, '').slice(0, 40)) : name}
      </span>
    </div>
  );
}

export default function CampaignDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [uploads, setUploads] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [showGenerate, setShowGenerate] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const { icps, loading: icpsLoading, error: icpsError, createICP, updateICP, deleteICP, refetch } = useICPs(id);

  useEffect(() => {
    Promise.all([getCampaign(id), listUploads(id)])
      .then(([camp, ups]) => { setCampaign(camp); setUploads(ups); })
      .catch((e) => setPageError(e.response?.data?.error || e.message))
      .finally(() => setPageLoading(false));
  }, [id]);

  const refreshUploads = () => listUploads(id).then(setUploads).catch(() => {});

  const handleCreate = async (data) => {
    try {
      setFormLoading(true);
      setFormError('');
      await createICP({ ...data, campaignId: id });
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

  if (pageLoading) return <LoadingSpinner />;

  return (
    <div className="p-8">
      <button onClick={() => navigate('/campaigns')} className="text-sm text-gray-500 hover:text-gray-700 mb-6 flex items-center gap-1">
        ← Back to Campaigns
      </button>

      <ErrorBanner message={pageError} />

      {campaign && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{campaign.companyName}</h1>
          {campaign.description && (
            <p className="text-sm text-gray-600">{campaign.description}</p>
          )}
          <p className="text-xs text-gray-400 mt-2">Created {new Date(campaign.createdAt).toLocaleDateString()}</p>
        </div>
      )}

      {/* Uploaded sources */}
      {uploads.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">Sources used ({uploads.length})</h2>
          <div className="flex flex-wrap gap-2">
            {uploads.map((u) => (
              <UploadsBadge key={u.id} type={u.type} name={u.originalName} url={u.url} />
            ))}
          </div>
        </div>
      )}

      {/* ICPs section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">ICPs & Personas ({icps.length})</h2>
          <div className="flex gap-2">
            <button
              onClick={() => { setShowGenerate(true); }}
              className="px-3 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700"
            >
              Generate with AI
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="px-3 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              Add Manually
            </button>
          </div>
        </div>

        <ErrorBanner message={icpsError} />

        {icpsLoading ? (
          <LoadingSpinner message="Loading ICPs..." />
        ) : icps.length === 0 ? (
          <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-xl text-gray-500">
            <p className="text-sm">No ICPs yet. Generate with AI or add one manually.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {icps.map((icp) => (
              <ICPCard key={icp.id} icp={icp} onEdit={setEditTarget} onDelete={setConfirmDelete} />
            ))}
          </div>
        )}
      </div>

      {showGenerate && (
        <ICPGenerateModal
          campaignId={id}
          onClose={() => { setShowGenerate(false); refreshUploads(); }}
          onSaved={refetch}
        />
      )}

      {showCreate && (
        <Modal title="Add ICP" onClose={() => setShowCreate(false)} wide>
          <ErrorBanner message={formError} />
          <ICPForm campaignId={id} onSubmit={handleCreate} onCancel={() => setShowCreate(false)} loading={formLoading} />
        </Modal>
      )}

      {editTarget && (
        <Modal title="Edit ICP" onClose={() => setEditTarget(null)} wide>
          <ErrorBanner message={formError} />
          <ICPForm initial={editTarget} campaignId={id} onSubmit={handleUpdate} onCancel={() => setEditTarget(null)} loading={formLoading} />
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
