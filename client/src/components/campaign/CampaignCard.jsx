import { useNavigate } from 'react-router-dom';

export default function CampaignCard({ campaign, onEdit, onDelete, compact = false }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/campaigns/${campaign.id}`)}
      className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
              <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 truncate">{campaign.companyName}</h3>
          </div>
          {campaign.description && (
            <p className={`text-sm text-gray-500 ${compact ? 'line-clamp-1' : 'line-clamp-2'} mt-1`}>
              {campaign.description}
            </p>
          )}
          <p className="text-xs text-gray-400 mt-2">
            {new Date(campaign.createdAt).toLocaleDateString()}
          </p>
        </div>
        {(onEdit || onDelete) && (
          <div className="flex gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
            {onEdit && (
              <button onClick={() => onEdit(campaign)} className="text-xs text-gray-400 hover:text-indigo-600 px-2 py-1 rounded hover:bg-gray-50">
                Edit
              </button>
            )}
            {onDelete && (
              <button onClick={() => onDelete(campaign)} className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded hover:bg-gray-50">
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
