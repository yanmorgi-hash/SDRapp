import { useState } from 'react';
import { SENIORITY_LEVELS, CHANNELS } from '../../utils/constants.js';

const empty = { title: '', seniority: '', responsibilities: '', goals: '', painPoints: '', channels: [] };

export default function PersonaForm({ initial = {}, icpId, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    ...empty,
    ...initial,
    responsibilities: (initial.responsibilities || []).join(', '),
    goals: (initial.goals || []).join(', '),
    painPoints: (initial.painPoints || []).join(', '),
    channels: initial.channels || [],
  });

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const toggleChannel = (ch) =>
    setForm((f) => ({
      ...f,
      channels: f.channels.includes(ch) ? f.channels.filter((c) => c !== ch) : [...f.channels, ch],
    }));

  const split = (str) => str.split(',').map((s) => s.trim()).filter(Boolean);

  const submit = (e) => {
    e.preventDefault();
    onSubmit({
      icpId,
      title: form.title,
      seniority: form.seniority,
      responsibilities: split(form.responsibilities),
      goals: split(form.goals),
      painPoints: split(form.painPoints),
      channels: form.channels,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
        <input name="title" value={form.title} onChange={handle} required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Seniority *</label>
        <select name="seniority" value={form.seniority} onChange={handle} required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="">Select...</option>
          {SENIORITY_LEVELS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Responsibilities (comma-separated)</label>
        <input name="responsibilities" value={form.responsibilities} onChange={handle}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Goals (comma-separated)</label>
        <input name="goals" value={form.goals} onChange={handle}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Pain Points (comma-separated)</label>
        <input name="painPoints" value={form.painPoints} onChange={handle}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Channels</label>
        <div className="flex flex-wrap gap-2">
          {CHANNELS.map((ch) => (
            <button key={ch} type="button" onClick={() => toggleChannel(ch)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                form.channels.includes(ch)
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'text-gray-600 border-gray-300 hover:border-gray-400'
              }`}>
              {ch}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={loading}
          className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
          {loading ? 'Saving...' : 'Save Persona'}
        </button>
      </div>
    </form>
  );
}
