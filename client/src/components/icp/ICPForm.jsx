import { useState } from 'react';
import { COMPANY_SIZES } from '../../utils/constants.js';

const empty = { name: '', industry: '', companySize: '', geography: '', painPoints: '', rationale: '', productName: '', icpCampaignName: '' };

export default function ICPForm({ initial = {}, campaignId, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    ...empty,
    ...initial,
    painPoints: (initial.painPoints || []).join(', '),
  });

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      painPoints: form.painPoints.split(',').map((s) => s.trim()).filter(Boolean),
      campaignId: campaignId || initial.campaignId || null,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Tagging fields */}
      <div className="grid grid-cols-2 gap-3 pb-4 border-b border-gray-100">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Product Name <span className="text-gray-400">(tag)</span></label>
          <input name="productName" value={form.productName} onChange={handle}
            placeholder="e.g. Acme Platform"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">ICP Campaign Name <span className="text-gray-400">(tag)</span></label>
          <input name="icpCampaignName" value={form.icpCampaignName} onChange={handle}
            placeholder="e.g. Q1 ENT Push"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">ICP Name *</label>
        <input name="name" value={form.name} onChange={handle} required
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
        <label className="block text-sm font-medium text-gray-700 mb-1">Pain Points (comma-separated)</label>
        <input name="painPoints" value={form.painPoints} onChange={handle}
          placeholder="e.g. manual reporting, tool sprawl"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Rationale</label>
        <textarea name="rationale" value={form.rationale} onChange={handle} rows={3}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={loading}
          className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
          {loading ? 'Saving...' : 'Save ICP'}
        </button>
      </div>
    </form>
  );
}
