import { ROLE_TYPES } from '../../utils/constants.js';

const ROLE_STYLES = {
  'Decision Maker': { bg: 'bg-blue-50', border: 'border-blue-200', badge: 'bg-blue-600 text-white', icon: '👑' },
  Influencer: { bg: 'bg-yellow-50', border: 'border-yellow-200', badge: 'bg-yellow-500 text-white', icon: '💡' },
  Champion: { bg: 'bg-green-50', border: 'border-green-200', badge: 'bg-green-600 text-white', icon: '⭐' },
  Blocker: { bg: 'bg-red-50', border: 'border-red-200', badge: 'bg-red-600 text-white', icon: '🚧' },
};

export default function OrgChart({ stakeholders }) {
  const grouped = ROLE_TYPES.reduce((acc, role) => {
    acc[role] = stakeholders.filter((s) => s.roleType === role);
    return acc;
  }, {});

  const hasAny = stakeholders.length > 0;
  if (!hasAny) return null;

  return (
    <div>
      <h3 className="font-semibold text-gray-900 mb-4">Stakeholder Map</h3>
      <div className="grid grid-cols-2 gap-4">
        {ROLE_TYPES.map((role) => {
          const members = grouped[role];
          if (members.length === 0) return null;
          const style = ROLE_STYLES[role];
          return (
            <div key={role} className={`rounded-xl border p-4 ${style.bg} ${style.border}`}>
              <div className="flex items-center gap-2 mb-3">
                <span>{style.icon}</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${style.badge}`}>{role}</span>
                <span className="text-xs text-gray-500">{members.length}</span>
              </div>
              <div className="space-y-2">
                {members.map((s) => (
                  <div key={s.id} className="bg-white rounded-lg border border-white/80 p-3 shadow-sm">
                    <p className="font-medium text-sm text-gray-900">{s.fullName}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{s.jobTitle}</p>
                    {s.aiSuggestedPainPoints?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {s.aiSuggestedPainPoints.map((pt, i) => (
                          <span key={i} className="bg-gray-100 text-gray-600 text-xs px-1.5 py-0.5 rounded">{pt}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
