import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getAccount, rescoreAccount } from '../api/accountsApi.js';
import { listICPs } from '../api/icpsApi.js';
import FitScoreBadge from '../components/account/FitScoreBadge.jsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';
import ErrorBanner from '../components/shared/ErrorBanner.jsx';

export default function AccountDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [icps, setICPs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rescoring, setRescoring] = useState(false);

  useEffect(() => {
    Promise.all([getAccount(id), listICPs()])
      .then(([acc, allICPs]) => { setAccount(acc); setICPs(allICPs); })
      .catch((e) => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRescore = async () => {
    try {
      setRescoring(true);
      setError('');
      const updated = await rescoreAccount(id);
      setAccount(updated);
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setRescoring(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const icpMap = Object.fromEntries(icps.map((i) => [i.id, i.name]));

  return (
    <div className="p-8">
      <button onClick={() => navigate('/accounts')} className="text-sm text-gray-500 hover:text-gray-700 mb-6 flex items-center gap-1">
        ← Back to Accounts
      </button>
      <ErrorBanner message={error} />

      {account && (
        <>
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
            <div className="flex items-start justify-between mb-4">
              <h1 className="text-2xl font-bold text-gray-900">{account.companyName}</h1>
              <Link
                to={`/accounts/${id}/stakeholders`}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
              >
                View Stakeholder Map
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm mb-4">
              <div><span className="text-xs font-medium text-gray-500 uppercase">Industry</span><p className="mt-1 text-gray-900">{account.industry}</p></div>
              <div><span className="text-xs font-medium text-gray-500 uppercase">Size</span><p className="mt-1 text-gray-900">{account.companySize}</p></div>
              {account.geography && <div><span className="text-xs font-medium text-gray-500 uppercase">Geography</span><p className="mt-1 text-gray-900">{account.geography}</p></div>}
            </div>
            {account.icpIds?.length > 0 && (
              <div className="mb-4">
                <span className="text-xs font-medium text-gray-500 uppercase">ICPs</span>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {account.icpIds.map((iid) => (
                    <span key={iid} className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-full">
                      {icpMap[iid] || iid}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {account.notes && (
              <div className="mb-4 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{account.notes}</div>
            )}
            <div className="flex items-center gap-4">
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase block mb-1">Fit Score</span>
                <FitScoreBadge score={account.fitScore} />
              </div>
              {account.fitRationale && (
                <p className="text-sm text-gray-600 italic flex-1">{account.fitRationale}</p>
              )}
              <button onClick={handleRescore} disabled={rescoring}
                className="px-3 py-2 text-xs text-purple-700 bg-purple-100 rounded-lg hover:bg-purple-200 disabled:opacity-50">
                {rescoring ? 'Re-scoring...' : 'Re-score with AI'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
