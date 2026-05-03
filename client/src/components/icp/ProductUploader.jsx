import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

export default function ProductUploader({ onDraftsReady, onError, loading, setLoading }) {
  const [mode, setMode] = useState('text');
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);

  const onDrop = useCallback((accepted) => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'text/plain': ['.txt'] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
  });

  const submit = async () => {
    const formData = new FormData();
    if (mode === 'file' && file) {
      formData.append('file', file);
    } else if (mode === 'text' && text.trim()) {
      formData.append('text', text.trim());
    } else {
      onError('Please provide product description text or upload a file.');
      return;
    }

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
    <div className="space-y-4">
      <div className="flex border-b border-gray-200">
        {['text', 'file'].map((m) => (
          <button key={m} onClick={() => setMode(m)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              mode === m ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {m === 'text' ? 'Paste Text' : 'Upload File'}
          </button>
        ))}
      </div>

      {mode === 'text' ? (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          placeholder="Describe your product: value props, use cases, target problems..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      ) : (
        <div {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-indigo-400 bg-indigo-50' : 'border-gray-300 hover:border-gray-400'
          }`}>
          <input {...getInputProps()} />
          {file ? (
            <div className="text-sm text-gray-700">
              <p className="font-medium">{file.name}</p>
              <p className="text-gray-500 mt-1">{(file.size / 1024).toFixed(0)} KB</p>
              <button onClick={(e) => { e.stopPropagation(); setFile(null); }}
                className="text-red-500 text-xs mt-2 hover:underline">Remove</button>
            </div>
          ) : (
            <div className="text-sm text-gray-500">
              <p>Drop a PDF or .txt file here, or click to browse</p>
              <p className="text-xs mt-1">Max 5MB</p>
            </div>
          )}
        </div>
      )}

      <button onClick={submit} disabled={loading}
        className="w-full py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
        {loading ? 'Generating ICPs...' : 'Generate ICPs with AI'}
      </button>
    </div>
  );
}
