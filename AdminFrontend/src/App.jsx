import { useState } from 'react';

const BlockEditor = ({ blocks, setBlocks, label }) => {
  const addBlock = (type) => {
    const newBlock = {
      id: Date.now() + Math.random(),
      type,
      content: '',
      lang: type === 'code' ? 'javascript' : '',
      file: type === 'code' ? '' : '',
    };
    setBlocks([...blocks, newBlock]);
  };

  const updateBlock = (id, field, value) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, [field]: value } : b));
  };

  const removeBlock = (id) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const moveBlock = (index, direction) => {
    const newBlocks = [...blocks];
    const targetIndex = index + direction;
    if (targetIndex >= 0 && targetIndex < newBlocks.length) {
      [newBlocks[index], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[index]];
      setBlocks(newBlocks);
    }
  };

  return (
    <div className="space-y-4 mb-8">
      <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wider">{label}</label>
      <div className="space-y-3">
        {blocks.map((block, index) => (
          <div key={block.id} className="relative bg-zinc-900 border border-zinc-800 rounded-lg p-4 group transition-all hover:border-zinc-700">
            <div className="absolute -left-10 top-1/2 -translate-y-1/2 flex flex-col space-y-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button type="button" onClick={() => moveBlock(index, -1)} className="p-1 hover:text-blue-500 text-zinc-500" title="Move Up">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="5 15l7-7 7 7" /></svg>
              </button>
              <button type="button" onClick={() => moveBlock(index, 1)} className="p-1 hover:text-blue-500 text-zinc-500" title="Move Down">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="19 9l-7 7-7-7" /></svg>
              </button>
            </div>
            
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-zinc-500 uppercase">{block.type}</span>
              <button type="button" onClick={() => removeBlock(block.id)} className="text-zinc-600 hover:text-red-500 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {block.type === 'text' && (
              <textarea
                value={block.content}
                onChange={(e) => updateBlock(block.id, 'content', e.target.value)}
                placeholder="Enter text content..."
                className="w-full bg-transparent border-none focus:ring-0 text-zinc-200 resize-none min-h-[80px]"
              />
            )}

            {block.type === 'img' && (
              <input
                type="text"
                value={block.content}
                onChange={(e) => updateBlock(block.id, 'content', e.target.value)}
                placeholder="Image URL..."
                className="w-full bg-transparent border-none focus:ring-0 text-blue-400 font-mono text-sm"
              />
            )}

            {block.type === 'code' && (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={block.lang}
                    onChange={(e) => updateBlock(block.id, 'lang', e.target.value)}
                    placeholder="Language (e.g. js, cpp)"
                    className="w-1/3 bg-zinc-800 border-none rounded px-2 py-1 text-xs text-zinc-300"
                  />
                  <input
                    type="text"
                    value={block.file}
                    onChange={(e) => updateBlock(block.id, 'file', e.target.value)}
                    placeholder="Filename (optional)"
                    className="w-2/3 bg-zinc-800 border-none rounded px-2 py-1 text-xs text-zinc-300"
                  />
                </div>
                <textarea
                  value={block.content}
                  onChange={(e) => updateBlock(block.id, 'content', e.target.value)}
                  placeholder="Paste your code here..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-zinc-300 font-mono text-sm min-h-[120px]"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-4">
        <button type="button" onClick={() => addBlock('text')} className="flex-1 py-2 px-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-md text-xs font-semibold flex items-center justify-center gap-2 transition-all">
          <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>
          Add Text
        </button>
        <button type="button" onClick={() => addBlock('code')} className="flex-1 py-2 px-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-md text-xs font-semibold flex items-center justify-center gap-2 transition-all">
          <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
          Add Code
        </button>
        <button type="button" onClick={() => addBlock('img')} className="flex-1 py-2 px-4 bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-md text-xs font-semibold flex items-center justify-center gap-2 transition-all">
          <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h14a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          Add Image
        </button>
      </div>
    </div>
  );
};

function App() {
  const [formData, setFormData] = useState({
    question_no: '',
    title: '',
    difficulty: 'easy',
    topics: '',
    tags: ''
  });
  const [qBlocks, setQBlocks] = useState([]);
  const [aBlocks, setABlocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const serializeBlocks = (blocks) => {
    // Format: [[TYPE|lang:x|file:y]]content::ENDBLOCK::
    return blocks.map(b => {
      if (b.type === 'text') return `[[TEXT]]${b.content}::ENDBLOCK::`;
      if (b.type === 'img') return `[[IMG]]${b.content}::ENDBLOCK::`;
      if (b.type === 'code') return `[[CODE|lang:${b.lang}|file:${b.file}]]${b.content}::ENDBLOCK::`;
      return '';
    }).join('\n');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    const payload = {
      question_no: parseInt(formData.question_no),
      title: formData.title,
      question: serializeBlocks(qBlocks),
      answer: serializeBlocks(aBlocks),
      difficulty: formData.difficulty,
      topics: formData.topics.split(',').map(t => t.trim()).filter(Boolean),
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
    };

    try {
      const response = await fetch('http://localhost:9000/api/v1/questions/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Question added successfully!' });
        // Optional: Reset form
        setFormData({ question_no: '', title: '', difficulty: 'easy', topics: '', tags: '' });
        setQBlocks([]);
        setABlocks([]);
      } else {
        const err = await response.json();
        setMessage({ type: 'error', text: err.message || 'Failed to add question' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Connection failed. Is the backend running?' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 md:p-12 max-w-4xl mx-auto">
      <header className="mb-12">
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500">
          Admin Dashboard
        </h1>
        <p className="text-zinc-500 mt-2">Create and manage coding challenges</p>
      </header>

      {message.text && (
        <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 border ${
          message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
        }`}>
          <div className="flex-1">{message.text}</div>
          <button onClick={() => setMessage({ type: '', text: '' })} className="hover:opacity-70">×</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Question Number</label>
            <input
              type="number"
              required
              value={formData.question_no}
              onChange={(e) => setFormData({ ...formData, question_no: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 focus:border-white transition-colors text-white"
              placeholder="e.g. 5"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Difficulty</label>
            <select
              value={formData.difficulty}
              onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 focus:border-white transition-colors text-white appearance-none"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Problem Title</label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 focus:border-white transition-colors text-white"
            placeholder="e.g. Node Master 01"
          />
        </div>

        <BlockEditor blocks={qBlocks} setBlocks={setQBlocks} label="Question Content Blocks" />
        
        <BlockEditor blocks={aBlocks} setBlocks={setABlocks} label="Answer Content Blocks" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Topics (comma separated)</label>
            <input
              type="text"
              value={formData.topics}
              onChange={(e) => setFormData({ ...formData, topics: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 focus:border-white transition-colors text-white"
              placeholder="nodejs, basics, backend"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Tags (comma separated)</label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 focus:border-white transition-colors text-white"
              placeholder="fundamental, server-side"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-4 rounded-xl font-bold text-black bg-white hover:bg-zinc-200 transition-all transform active:scale-[0.98] ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {loading ? 'Adding Question...' : 'Add Question'}
        </button>
      </form>
    </div>
  );
}

export default App;
