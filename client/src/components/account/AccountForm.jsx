import { useState } from 'react';
import { COMPANY_SIZES } from '../../utils/constants.js';

const empty = { companyName: '', industry: '', companySize: '', geography: '', notes: '', icpIds: [] };

export default function AccountForm({ initial = {}, icps = [], onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({ ...empty, ...initial });

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const toggleICP = (id) =>
    setForm((f) => ({
      ...f,
      icpIds: f.icpIds.includes(id) ? f.icpIds.filter((i) => i !== id) : [...f.icpIds, id],
    }));

  const submit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
        <input name="companyName" value={form.companyName} onChange={handle} required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Industry *</label>
        <input name="industry" value={form.industry} onChange={handle} required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Company Size *</label>
        <select name="companySize" value={form.companySize} onChange={handle} required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="">Select size...</option>
          {COMPANY_SIZES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Geography</label>
        <input name="geography" value={form.geography} onChange={handle}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea name="notes" value={form.notes} onChange={handle} rows={2}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      {icps.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Assign to ICPs</label>
          <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3">
            {icps.map((icp) => (
              <label key={icp.id} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.icpIds.includes(icp.id)} onChange={() => toggleICP(icp.id)}
                  className="rounded border-gray-300 text-indigo-600" />
                <span className="text-sm text-gray-700">{icp.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={loading}
          className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
          {loading ? 'Saving & Scoring...' : 'Save Account'}
        </button>
      </div>
    </form>
  );
}
