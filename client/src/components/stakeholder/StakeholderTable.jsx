const ROLE_COLORS = {
  'Decision Maker': 'bg-blue-100 text-blue-700',
  Influencer: 'bg-yellow-100 text-yellow-700',
  Champion: 'bg-green-100 text-green-700',
  Blocker: 'bg-red-100 text-red-700',
};

export default function StakeholderTable({ stakeholders, onDelete }) {
  if (stakeholders.length === 0) return null;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Title</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {stakeholders.map((s) => (
            <tr key={s.id} className="border-b border-gray-100">
              <td className="px-4 py-3 font-medium text-gray-900">{s.fullName}</td>
              <td className="px-4 py-3 text-gray-600">{s.jobTitle}</td>
              <td className="px-4 py-3">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[s.roleType] || 'bg-gray-100 text-gray-600'}`}>
                  {s.roleType}
                </span>
              </td>
              <td className="px-4 py-3">
                <button onClick={() => onDelete(s.id)} className="text-xs text-gray-400 hover:text-red-500">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
