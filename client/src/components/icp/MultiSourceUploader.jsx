import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

const ACCEPT_TYPES = {
  'application/pdf': ['.pdf'],
  'text/plain': ['.txt'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'application/vnd.ms-powerpoint': ['.ppt'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
};

function FileIcon({ name }) {
  const ext = name.split('.').pop().toLowerCase();
  const colors = {
    pdf: 'text-red-500', docx: 'text-blue-500', doc: 'text-blue-500',
    pptx: 'text-orange-500', ppt: 'text-orange-500',
    txt: 'text-gray-500', jpg: 'text-green-500', jpeg: 'text-green-500',
    png: 'text-green-500', gif: 'text-green-500', webp: 'text-green-500',
  };
  return (
    <span className={`text-xs font-bold uppercase ${colors[ext] || 'text-gray-500'}`}>{ext}</span>
  );
}

export default function MultiSourceUploader({
  campaignId,
  onDraftsReady,
  onError,
  loading,
  setLoading,
  productName,
  icpCampaignName,
}) {
  const [files, setFiles] = useState([]);
  const [urls, setUrls] = useState([]);
  const [urlInput, setUrlInput] = useState('');
  const [text, setText] = useState('');

  const onDrop = useCallback((accepted) => {
    setFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name));
      return [...prev, ...accepted.filter((f) => !existingNames.has(f.name))];
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT_TYPES,
    multiple: true,
  });

  const removeFile = (idx) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const addURL = () => {
    const val = urlInput.trim();
    if (!val || urls.includes(val)) { setUrlInput(''); return; }
    setUrls((prev) => [...prev, val]);
    setUrlInput('');
  };

  const removeURL = (idx) => setUrls((prev) => prev.filter((_, i) => i !== idx));

  const submit = async () => {
    if (files.length === 0 && urls.length === 0 && !text.trim()) {
      onError('Add at least one file, URL, or text description.');
      return;
    }

    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    formData.append('urls', JSON.stringify(urls));
    if (text.trim()) formData.append('text', text.trim());
    if (campaignId) formData.append('campaignId', campaignId);
    if (productName) formData.append('productName', productName);
    if (icpCampaignName) formData.append('icpCampaignName', icpCampaignName);

    try {
      setLoading(true);
      const res = await fetch('/api/icps/generate', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      onDraftsReady(data.drafts);
    } catch (e) {
      onError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Drop zone */}
      <div>
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-indigo-400 bg-indigo-50' : 'border-gray-300 hover:border-indigo-300 hover:bg-gray-50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="text-gray-500">
            <svg className="w-8 h-8 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-sm font-medium">Drop files here or click to browse</p>
            <p className="text-xs text-gray-400 mt-1">PDF, PPTX, PPT, DOCX, DOC, TXT, images — no limit</p>
          </div>
        </div>

        {files.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {files.map((f, i) => (
              <li key={i} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2">
                <FileIcon name={f.name} />
                <span className="flex-1 text-sm text-gray-700 truncate">{f.name}</span>
                <span className="text-xs text-gray-400">{(f.size / 1024).toFixed(0)} KB</span>
                <button onClick={() => removeFile(i)} className="text-gray-400 hover:text-red-500 text-lg leading-none">&times;</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* URL input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">URLs</label>
        <div className="flex gap-2">
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addURL())}
            placeholder="https://... or Google Drive link"
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button type="button" onClick={addURL}
            className="px-3 py-2 text-sm font-medium text-indigo-600 border border-indigo-300 rounded-lg hover:bg-indigo-50">
            Add
          </button>
        </div>
        {urls.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {urls.map((url, i) => (
              <li key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.172 13.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <span className="flex-1 text-sm text-gray-700 truncate">{url}</span>
                <button onClick={() => removeURL(i)} className="text-gray-400 hover:text-red-500 text-lg leading-none">&times;</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Optional text */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Additional context <span className="text-gray-400 font-normal">(optional)</span></label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Paste additional product description, talking points, or context..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <button
        onClick={submit}
        disabled={loading}
        className="w-full py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Generating ICPs...
          </>
        ) : 'Generate ICPs with AI'}
      </button>
    </div>
  );
}
