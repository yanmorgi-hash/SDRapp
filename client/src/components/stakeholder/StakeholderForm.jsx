import { useState } from 'react';
import { ROLE_TYPES } from '../../utils/constants.js';
import { suggestRole } from '../../api/stakeholdersApi.js';
import ErrorBanner from '../shared/ErrorBanner.jsx';

const empty = { fullName: '', jobTitle: '', roleType: '', aiSuggestedPainPoints: [] };

export default function StakeholderForm({ accountId, onSubmit, loading }) {
  const [form, setForm] = useState(empty);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestError, setSuggestError] = useState('');

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSuggest = async () => {
    if (!form.jobTitle.trim()) return;
    try {
      setSuggesting(true);
      setSuggestError('');
      const result = await suggestRole(form.jobTitle);
      setForm((f) => ({ ...f, roleType: result.roleType, aiSuggestedPainPoints: result.aiSuggestedPainPoints || [] }));
    } catch (e) {
      setSuggestError(e.response?.data?.error || e.message);
    } finally {
      setSuggesting(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, accountId });
    setForm(empty);
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <ErrorBanner message={suggestError} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Full Name *</label>
          <input name="fullName" value={form.fullName} onChange={handle} required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Job Title *</label>
          <div className="flex gap-2">
            <input name="jobTitle" value={form.jobTitle} onChange={handle} required
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <button type="button" onClick={handleSuggest} disabled={suggesting || !form.jobTitle.trim()}
              className="px-2 py-2 text-xs bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 disabled:opacity-50 whitespace-nowrap">
              {suggesting ? '...' : 'AI Suggest'}
            </button>
          </div>
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Role Type *</label>
        <select name="roleType" value={form.roleType} onChange={handle} required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="">Select role...</option>
          {ROLE_TYPES.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      {form.aiSuggestedPainPoints?.length > 0 && (
        <div className="text-xs text-purple-700 bg-purple-50 rounded-lg p-2">
          <span className="font-medium">AI suggested pain points:</span> {form.aiSuggestedPainPoints.join(', ')}
        </div>
      )}
      <button type="submit" disabled={loading}
        className="w-full py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
        {loading ? 'Adding...' : 'Add Stakeholder'}
      </button>
    </form>
  );
}
