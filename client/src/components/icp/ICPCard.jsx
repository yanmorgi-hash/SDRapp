import { useNavigate } from 'react-router-dom';

export default function ICPCard({ icp, onEdit, onDelete }) {
  const navigate = useNavigate();

  return (
    <div
      className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => navigate(`/icps/${icp.id}`)}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-900 text-sm leading-tight">{icp.name}</h3>
        <div className="flex gap-1 shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onEdit(icp)}
            className="text-xs text-gray-400 hover:text-indigo-600 px-2 py-1 rounded hover:bg-gray-50"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(icp)}
            className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded hover:bg-gray-50"
          >
            Delete
          </button>
        </div>
      </div>
      <div className="space-y-1.5 text-xs text-gray-600">
        <p><span className="font-medium text-gray-700">Industry:</span> {icp.industry}</p>
        <p><span className="font-medium text-gray-700">Size:</span> {icp.companySize}</p>
        {icp.geography && <p><span className="font-medium text-gray-700">Geo:</span> {icp.geography}</p>}
      </div>
      {icp.painPoints?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {icp.painPoints.slice(0, 3).map((pt, i) => (
            <span key={i} className="bg-indigo-50 text-indigo-700 text-xs px-2 py-0.5 rounded-full">
              {pt}
            </span>
          ))}
        </div>
      )}
      {icp.rationale && (
        <p className="mt-3 text-xs text-gray-500 italic line-clamp-2">{icp.rationale}</p>
      )}
    </div>
  );
}
