import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getAccount } from '../api/accountsApi.js';
import { useStakeholders } from '../hooks/useStakeholders.js';
import StakeholderForm from '../components/stakeholder/StakeholderForm.jsx';
import StakeholderTable from '../components/stakeholder/StakeholderTable.jsx';
import OrgChart from '../components/stakeholder/OrgChart.jsx';
import ExportButton from '../components/shared/ExportButton.jsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';
import ErrorBanner from '../components/shared/ErrorBanner.jsx';

export default function StakeholderMapPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const { stakeholders, loading, error, createStakeholder, deleteStakeholder } = useStakeholders(id);

  useEffect(() => {
    getAccount(id).then(setAccount).catch(() => {});
  }, [id]);

  const handleAdd = async (data) => {
    try {
      setAddLoading(true);
      setAddError('');
      await createStakeholder(data);
    } catch (e) {
      setAddError(e.response?.data?.error || e.message);
    } finally {
      setAddLoading(false);
    }
  };

  const exportData = stakeholders.map((s) => ({
    Name: s.fullName,
    Title: s.jobTitle,
    Role: s.roleType,
    'AI Pain Points': s.aiSuggestedPainPoints?.join('; '),
  }));

  return (
    <div className="p-8">
      <button onClick={() => navigate(`/accounts/${id}`)} className="text-sm text-gray-500 hover:text-gray-700 mb-6 flex items-center gap-1">
        ← Back to Account
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Stakeholder Map{account ? ` — ${account.companyName}` : ''}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Map key decision makers, influencers, champions, and blockers</p>
        </div>
        <ExportButton data={exportData} filename={`stakeholders-${id}.csv`} />
      </div>

      <ErrorBanner message={addError} />

      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
        <h2 className="font-semibold text-gray-900 text-sm mb-4">Add Stakeholder</h2>
        <StakeholderForm accountId={id} onSubmit={handleAdd} loading={addLoading} />
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingSpinner message="Loading stakeholders..." />
      ) : (
        <>
          {stakeholders.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
              <StakeholderTable stakeholders={stakeholders} onDelete={deleteStakeholder} />
            </div>
          )}
          <OrgChart stakeholders={stakeholders} />
        </>
      )}
    </div>
  );
}
