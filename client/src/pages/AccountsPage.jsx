import { useState } from 'react';
import { useAccounts } from '../hooks/useAccounts.js';
import { useICPs } from '../hooks/useICPs.js';
import AccountTable from '../components/account/AccountTable.jsx';
import AccountForm from '../components/account/AccountForm.jsx';
import Modal from '../components/shared/Modal.jsx';
import ConfirmDialog from '../components/shared/ConfirmDialog.jsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';
import ErrorBanner from '../components/shared/ErrorBanner.jsx';
import ExportButton from '../components/shared/ExportButton.jsx';

export default function AccountsPage() {
  const { accounts, loading, error, createAccount, updateAccount, deleteAccount } = useAccounts();
  const { icps } = useICPs();
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleCreate = async (data) => {
    try {
      setFormLoading(true);
      setFormError('');
      await createAccount(data);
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
      await updateAccount(editTarget.id, data);
      setEditTarget(null);
    } catch (e) {
      setFormError(e.response?.data?.error || e.message);
    } finally {
      setFormLoading(false);
    }
  };

  const icpMap = Object.fromEntries(icps.map((i) => [i.id, i.name]));
  const exportData = accounts.map((a) => ({
    Company: a.companyName,
    Industry: a.industry,
    Size: a.companySize,
    Geography: a.geography,
    'Fit Score': a.fitScore,
    'Fit Rationale': a.fitRationale,
    ICPs: a.icpIds?.map((id) => icpMap[id]).filter(Boolean).join(', '),
    Notes: a.notes,
  }));

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Target Accounts</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your target company list with AI fit scoring</p>
        </div>
        <div className="flex gap-3">
          <ExportButton data={exportData} filename="accounts.csv" />
          <button onClick={() => setShowCreate(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
            Add Account
          </button>
        </div>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner message="Loading accounts..." />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <AccountTable
            accounts={accounts}
            icps={icps}
            onEdit={setEditTarget}
            onDelete={setConfirmDelete}
          />
        </div>
      )}

      {showCreate && (
        <Modal title="Add Account" onClose={() => setShowCreate(false)}>
          <ErrorBanner message={formError} />
          {formLoading && <p className="text-sm text-indigo-600 mb-2">Scoring fit with AI, please wait...</p>}
          <AccountForm icps={icps} onSubmit={handleCreate} onCancel={() => setShowCreate(false)} loading={formLoading} />
        </Modal>
      )}

      {editTarget && (
        <Modal title="Edit Account" onClose={() => setEditTarget(null)}>
          <ErrorBanner message={formError} />
          {formLoading && <p className="text-sm text-indigo-600 mb-2">Re-scoring fit with AI, please wait...</p>}
          <AccountForm initial={editTarget} icps={icps} onSubmit={handleUpdate} onCancel={() => setEditTarget(null)} loading={formLoading} />
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          message={`Delete "${confirmDelete.companyName}"? This will also delete all stakeholders for this account.`}
          onConfirm={() => { deleteAccount(confirmDelete.id); setConfirmDelete(null); }}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
