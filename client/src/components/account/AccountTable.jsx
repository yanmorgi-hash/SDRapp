import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import FitScoreBadge from './FitScoreBadge.jsx';

const SCORE_ORDER = { High: 0, Medium: 1, Low: 2, null: 3, undefined: 3 };

export default function AccountTable({ accounts, icps, onEdit, onDelete }) {
  const [sortKey, setSortKey] = useState('companyName');
  const [sortDir, setSortDir] = useState('asc');
  const navigate = useNavigate();

  const icpMap = useMemo(() => Object.fromEntries(icps.map((i) => [i.id, i.name])), [icps]);

  const sorted = useMemo(() => {
    return [...accounts].sort((a, b) => {
      let va = a[sortKey];
      let vb = b[sortKey];
      if (sortKey === 'fitScore') {
        va = SCORE_ORDER[va];
        vb = SCORE_ORDER[vb];
        return sortDir === 'asc' ? va - vb : vb - va;
      }
      va = (va || '').toLowerCase();
      vb = (vb || '').toLowerCase();
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [accounts, sortKey, sortDir]);

  const sort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const arrow = (key) => sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : '';

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            {[['companyName', 'Company'], ['industry', 'Industry'], ['companySize', 'Size'], ['fitScore', 'Fit Score']].map(([key, label]) => (
              <th key={key} onClick={() => sort(key)}
                className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700 select-none">
                {label}{arrow(key)}
              </th>
            ))}
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">ICPs</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((account) => (
            <tr key={account.id} onClick={() => navigate(`/accounts/${account.id}`)}
              className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer">
              <td className="px-4 py-3 font-medium text-gray-900">{account.companyName}</td>
              <td className="px-4 py-3 text-gray-600">{account.industry}</td>
              <td className="px-4 py-3 text-gray-600">{account.companySize}</td>
              <td className="px-4 py-3"><FitScoreBadge score={account.fitScore} /></td>
              <td className="px-4 py-3 text-gray-500 text-xs">
                {account.icpIds?.map((id) => icpMap[id]).filter(Boolean).join(', ') || '—'}
              </td>
              <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                <div className="flex gap-2">
                  <button onClick={() => onEdit(account)} className="text-xs text-gray-400 hover:text-indigo-600">Edit</button>
                  <button onClick={() => onDelete(account)} className="text-xs text-gray-400 hover:text-red-500">Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {accounts.length === 0 && (
        <p className="text-sm text-gray-500 text-center py-8">No accounts yet. Add your first target account.</p>
      )}
    </div>
  );
}
