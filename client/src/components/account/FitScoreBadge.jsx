const colors = {
  High: 'bg-green-100 text-green-700',
  Medium: 'bg-yellow-100 text-yellow-700',
  Low: 'bg-red-100 text-red-700',
};

export default function FitScoreBadge({ score }) {
  if (!score) return <span className="text-xs text-gray-400">—</span>;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[score] || 'bg-gray-100 text-gray-600'}`}>
      {score}
    </span>
  );
}
