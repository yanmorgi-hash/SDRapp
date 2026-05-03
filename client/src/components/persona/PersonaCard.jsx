export default function PersonaCard({ persona, onEdit, onDelete }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-semibold text-gray-900 text-sm">{persona.title}</h4>
          <p className="text-xs text-indigo-600 mt-0.5">{persona.seniority}</p>
        </div>
        <div className="flex gap-1">
          <button onClick={() => onEdit(persona)} className="text-xs text-gray-400 hover:text-indigo-600 px-2 py-1 rounded hover:bg-gray-50">Edit</button>
          <button onClick={() => onDelete(persona)} className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded hover:bg-gray-50">Delete</button>
        </div>
      </div>
      <div className="text-xs text-gray-600 space-y-2">
        {persona.goals?.length > 0 && (
          <div><span className="font-medium text-gray-700">Goals:</span> {persona.goals.join(', ')}</div>
        )}
        {persona.painPoints?.length > 0 && (
          <div><span className="font-medium text-gray-700">Pain Points:</span> {persona.painPoints.join(', ')}</div>
        )}
        {persona.channels?.length > 0 && (
          <div className="flex gap-1 flex-wrap mt-1">
            {persona.channels.map((ch, i) => (
              <span key={i} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{ch}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
