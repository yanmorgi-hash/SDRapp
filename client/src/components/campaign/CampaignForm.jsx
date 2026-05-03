import { useState } from 'react';

export default function CampaignForm({ initial = {}, lastCampaign = null, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    companyName: initial.companyName || '',
    description: initial.description || '',
  });

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const fillFromLast = () => {
    if (!lastCampaign) return;
    setForm({ companyName: lastCampaign.companyName, description: lastCampaign.description || '' });
  };

  const submit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {lastCampaign && !initial.id && (
        <div className="flex justify-end">
          <button type="button" onClick={fillFromLast}
            className="text-xs text-indigo-600 hover:underline">
            Fill from last campaign
          </button>
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
        <input
          name="companyName"
          value={form.companyName}
          onChange={handle}
          required
          autoComplete="off"
          placeholder="e.g. Acme Corp"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handle}
          rows={3}
          placeholder="What's this campaign about? Target market, goals..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={loading}
          className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
          {loading ? 'Creating...' : initial.id ? 'Save Changes' : 'Create Campaign'}
        </button>
      </div>
    </form>
  );
}
