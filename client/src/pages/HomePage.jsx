import { useNavigate } from 'react-router-dom';
import { useCampaigns } from '../hooks/useCampaigns.js';
import CampaignCard from '../components/campaign/CampaignCard.jsx';
import LoadingSpinner from '../components/shared/LoadingSpinner.jsx';

export default function HomePage() {
  const { campaigns, loading } = useCampaigns();
  const navigate = useNavigate();
  const recent = campaigns.slice(0, 3);

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
        <p className="text-sm text-gray-500 mt-1">Pick up where you left off or start a new campaign.</p>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-800">Recent campaigns</h2>
          <button
            onClick={() => navigate('/campaigns')}
            className="text-sm text-indigo-600 hover:text-indigo-700"
          >
            View all →
          </button>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading campaigns..." />
        ) : recent.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
            <div className="text-4xl mb-3">🚀</div>
            <p className="font-medium text-gray-700">No campaigns yet</p>
            <p className="text-sm text-gray-500 mt-1 mb-4">Create your first campaign to get started.</p>
            <button
              onClick={() => navigate('/campaigns')}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              Create Campaign
            </button>
          </div>
        ) : (
          <div className="grid gap-3">
            {recent.map((c) => (
              <CampaignCard key={c.id} campaign={c} compact />
            ))}
          </div>
        )}
      </div>

      {recent.length > 0 && (
        <button
          onClick={() => navigate('/campaigns')}
          className="w-full py-2.5 text-sm font-medium text-indigo-600 border border-indigo-200 rounded-xl hover:bg-indigo-50 transition-colors"
        >
          + New Campaign
        </button>
      )}
    </div>
  );
}
