import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getICP } from '../api/icpsApi.js';
import { usePersonas } from '../hooks/usePersonas.js';
import PersonaList from '../components/persona/PersonaList.jsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';
import ErrorBanner from '../components/shared/ErrorBanner.jsx';

export default function ICPDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [icp, setICP] = useState(null);
  const [icpLoading, setICPLoading] = useState(true);
  const [icpError, setICPError] = useState('');
  const { personas, loading, error, createPersona, updatePersona, deletePersona } = usePersonas(id);

  useEffect(() => {
    getICP(id)
      .then(setICP)
      .catch((e) => setICPError(e.response?.data?.error || e.message))
      .finally(() => setICPLoading(false));
  }, [id]);

  const backPath = icp?.campaignId ? `/campaigns/${icp.campaignId}` : '/campaigns';

  if (icpLoading) return <LoadingSpinner />;

  return (
    <div className="p-8">
      <button onClick={() => navigate(backPath)} className="text-sm text-gray-500 hover:text-gray-700 mb-6 flex items-center gap-1">
        ← Back to Campaign
      </button>
      <ErrorBanner message={icpError} />

      {icp && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
          <div className="flex items-start justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">{icp.name}</h1>
            <div className="flex gap-1.5">
              {icp.productName && (
                <span className="bg-blue-50 text-blue-600 text-xs px-2.5 py-1 rounded-full">{icp.productName}</span>
              )}
              {icp.icpCampaignName && (
                <span className="bg-purple-50 text-purple-600 text-xs px-2.5 py-1 rounded-full">{icp.icpCampaignName}</span>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            <div><span className="font-medium text-gray-500 text-xs uppercase">Industry</span><p className="mt-1 text-gray-900">{icp.industry}</p></div>
            <div><span className="font-medium text-gray-500 text-xs uppercase">Company Size</span><p className="mt-1 text-gray-900">{icp.companySize}</p></div>
            {icp.geography && <div><span className="font-medium text-gray-500 text-xs uppercase">Geography</span><p className="mt-1 text-gray-900">{icp.geography}</p></div>}
          </div>
          {icp.painPoints?.length > 0 && (
            <div className="mt-4">
              <span className="text-xs font-medium text-gray-500 uppercase">Pain Points</span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {icp.painPoints.map((pt, i) => (
                  <span key={i} className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-full">{pt}</span>
                ))}
              </div>
            </div>
          )}
          {icp.rationale && (
            <div className="mt-4 bg-gray-50 rounded-lg p-3 text-sm text-gray-600 italic">{icp.rationale}</div>
          )}
        </div>
      )}

      <PersonaList
        icpId={id}
        personas={personas}
        loading={loading}
        error={error}
        onCreate={createPersona}
        onUpdate={updatePersona}
        onDelete={deletePersona}
      />
    </div>
  );
}
