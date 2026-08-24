import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:9000/api/v1';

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
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
              </button>
              <button type="button" onClick={() => moveBlock(index, 1)} className="p-1 hover:text-blue-500 text-zinc-500" title="Move Down">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
            </div>
            
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-zinc-500 uppercase">{block.type}</span>
              <button type="button" onClick={() => removeBlock(block.id)} className="text-zinc-600 hover:text-red-500 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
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

const deserializeBlocks = (str) => {
  if (!str) return [];
  const rawBlocks = str.split('::ENDBLOCK::').filter(b => b.trim());
  return rawBlocks.map((raw, idx) => {
    let type = 'text';
    let lang = '';
    let file = '';
    let content = raw;

    const match = raw.match(/^\[\[(TEXT|IMG|CODE)(?:\|lang:([^|]*))?(?:\|file:([^\]]*))?\]\]([\s\S]*)$/);
    if (match) {
      type = match[1].toLowerCase();
      lang = match[2] || '';
      file = match[3] || '';
      content = match[4];
    }

    return {
      id: Date.now() + Math.random() + idx,
      type,
      lang,
      file,
      content
    };
  });
};

function App() {
  // Authentication states
  const [token, setToken] = useState(() => localStorage.getItem('devhoper_admin_token') || '');
  const [adminUsername, setAdminUsername] = useState(() => localStorage.getItem('devhoper_admin_username') || '');
  const [loginCreds, setLoginCreds] = useState({ username: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Dashboard active tab: 'editor' | 'manage'
  const [activeTab, setActiveTab] = useState('editor');

  // Form & Editing States
  const [editingQuestionId, setEditingQuestionId] = useState(null);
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

  // Manage Questions States
  const [questionsList, setQuestionsList] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  // Groq API Automation States
  const [groqKey, setGroqKey] = useState(() => localStorage.getItem('groq_api_key') || '');
  const [groqModel, setGroqModel] = useState('openai/gpt-oss-120b');
  const [rawText, setRawText] = useState('');

  const [isFormatting, setIsFormatting] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);

  // Auto-fetch questions when managing questions tab is selected
  useEffect(() => {
    if (token && activeTab === 'manage') {
      fetchQuestions();
    }
  }, [token, activeTab]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/admin-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginCreds)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Invalid login credentials');
      }

      setToken(data.token);
      setAdminUsername(data.admin?.username || loginCreds.username);
      localStorage.setItem('devhoper_admin_token', data.token);
      localStorage.setItem('devhoper_admin_username', data.admin?.username || loginCreds.username);
      setLoginCreds({ username: '', password: '' });
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setAdminUsername('');
    localStorage.removeItem('devhoper_admin_token');
    localStorage.removeItem('devhoper_admin_username');
  };

  const handleUnauthorized = () => {
    handleLogout();
    setMessage({ type: 'error', text: 'Session expired or unauthorized. Please log in again.' });
  };

  const fetchQuestions = async () => {
    setQuestionsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/questions/`);
      if (response.ok) {
        const data = await response.json();
        // Support array response or paginated data object
        setQuestionsList(Array.isArray(data) ? data : (data.questions || data.data || []));
      }
    } catch (err) {
      console.error('Failed to fetch questions:', err);
    } finally {
      setQuestionsLoading(false);
    }
  };

  const handleKeyChange = (value) => {
    setGroqKey(value);
    localStorage.setItem('groq_api_key', value);
  };

  const handleAiFormat = async () => {
    if (!groqKey.trim()) {
      setMessage({ type: 'error', text: 'Please enter your Groq API Key first.' });
      return;
    }
    if (!rawText.trim()) {
      setMessage({ type: 'error', text: 'Please paste some raw text to format.' });
      return;
    }

    setIsFormatting(true);
    setMessage({ type: '', text: '' });

    const systemPrompt = `You are a helpful assistant that converts raw coding challenge details into a structured JSON object.
Extract all details from the user's input text. Do not omit any details.
Generate the response in the following JSON format:

{
  "question_no": number or null,
  "title": "string",
  "difficulty": "easy" | "medium" | "hard",
  "topics": ["array of strings"],
  "tags": ["array of strings"],
  "qBlocks": [
    {
      "type": "text" | "code" | "img",
      "content": "string",
      "lang": "string (optional, only for code, e.g. javascript, python, sql)",
      "file": "string (optional)"
    }
  ],
  "aBlocks": [
    {
      "type": "text" | "code" | "img",
      "content": "string",
      "lang": "string (optional, only for code)",
      "file": "string (optional)"
    }
  ]
}

Instructions:
1. Divide the question content into logical blocks ('qBlocks') of text, code, or images.
2. Divide the answer / solution content into logical blocks ('aBlocks') of text, code, or images.
3. Make sure to identify code languages (like js, cpp, python, css, html, sql) and include them in 'lang' for 'code' block types.
4. Convert all topics in the "topics" array to lowercase.
5. Output ONLY the JSON object. Do not wrap in markdown code block formatting.`;

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: groqModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: rawText }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.1
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.error?.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const contentStr = data.choices[0].message.content;
      const parsed = JSON.parse(contentStr);

      setFormData({
        question_no: parsed.question_no !== null && parsed.question_no !== undefined ? String(parsed.question_no) : '',
        title: parsed.title || '',
        difficulty: ['easy', 'medium', 'hard'].includes(parsed.difficulty) ? parsed.difficulty : 'easy',
        topics: Array.isArray(parsed.topics) ? parsed.topics.map(t => String(t).trim().toLowerCase()).join(', ') : '',
        tags: Array.isArray(parsed.tags) ? parsed.tags.join(', ') : ''
      });

      if (Array.isArray(parsed.qBlocks)) {
        setQBlocks(parsed.qBlocks.map((b, idx) => ({
          id: Date.now() + Math.random() + idx,
          type: b.type || 'text',
          content: b.content || '',
          lang: b.lang || (b.type === 'code' ? 'javascript' : ''),
          file: b.file || ''
        })));
      }

      if (Array.isArray(parsed.aBlocks)) {
        setABlocks(parsed.aBlocks.map((b, idx) => ({
          id: Date.now() + Math.random() + idx + 100,
          type: b.type || 'text',
          content: b.content || '',
          lang: b.lang || (b.type === 'code' ? 'javascript' : ''),
          file: b.file || ''
        })));
      }

      setMessage({ type: 'success', text: 'AI formatting complete! Please review the fields below.' });
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: `Formatting failed: ${err.message}` });
    } finally {
      setIsFormatting(false);
    }
  };

  const serializeBlocks = (blocks) => {
    return blocks.map(b => {
      if (b.type === 'text') return `[[TEXT]]${b.content}::ENDBLOCK::`;
      if (b.type === 'img') return `[[IMG]]${b.content}::ENDBLOCK::`;
      if (b.type === 'code') return `[[CODE|lang:${b.lang}|file:${b.file}]]${b.content}::ENDBLOCK::`;
      return '';
    }).join('\n');
  };

  const resetForm = () => {
    setFormData({ question_no: '', title: '', difficulty: 'easy', topics: '', tags: '' });
    setQBlocks([]);
    setABlocks([]);
    setEditingQuestionId(null);
  };

  const handleEditClick = (q) => {
    setEditingQuestionId(q.id);
    setFormData({
      question_no: q.question_no || '',
      title: q.title || '',
      difficulty: q.difficulty || 'easy',
      topics: Array.isArray(q.topics) ? q.topics.join(', ') : (q.topics || ''),
      tags: Array.isArray(q.tags) ? q.tags.join(', ') : (q.tags || '')
    });
    setQBlocks(deserializeBlocks(q.question));
    setABlocks(deserializeBlocks(q.answer));
    setActiveTab('editor');
    setMessage({ type: 'success', text: `Editing Question #${q.question_no}: ${q.title}` });
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      return;
    }

    setDeletingId(id);
    try {
      const response = await fetch(`${API_BASE_URL}/questions/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (response.ok) {
        setMessage({ type: 'success', text: 'Question deleted successfully.' });
        fetchQuestions();
      } else {
        const errData = await response.json().catch(() => ({}));
        setMessage({ type: 'error', text: errData.message || 'Failed to delete question.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network error deleting question.' });
    } finally {
      setDeletingId(null);
    }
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
      topics: formData.topics.split(',').map(t => t.trim().toLowerCase()).filter(Boolean),
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
    };

    const isEdit = Boolean(editingQuestionId);
    const targetUrl = isEdit ? `${API_BASE_URL}/questions/${editingQuestionId}` : `${API_BASE_URL}/questions/`;
    const targetMethod = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(targetUrl, {
        method: targetMethod,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 401 || response.status === 403) {
        handleUnauthorized();
        return;
      }

      if (response.ok) {
        setMessage({
          type: 'success',
          text: isEdit ? 'Question updated successfully!' : 'Question added successfully!'
        });
        resetForm();
      } else {
        const err = await response.json().catch(() => ({}));
        setMessage({ type: 'error', text: err.message || (isEdit ? 'Failed to update question' : 'Failed to add question') });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Connection failed. Is the backend running?' });
    } finally {
      setLoading(false);
    }
  };

  // If unauthenticated, show sleek Admin Login screen
  if (!token) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-zinc-900/90 border border-zinc-800 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Admin Authentication</h1>
            <p className="text-sm text-zinc-500 mt-1">Sign in to manage Devhoper challenges</p>
          </div>

          {loginError && (
            <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
              {loginError}
            </div>
          )}

          {message.text && (
            <div className={`mb-6 p-3 rounded-lg text-sm text-center border ${
              message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">Username</label>
              <input
                type="text"
                required
                value={loginCreds.username}
                onChange={(e) => setLoginCreds({ ...loginCreds, username: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:border-indigo-500 outline-none text-white transition-colors"
                placeholder="Enter admin username"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">Password</label>
              <input
                type="password"
                required
                value={loginCreds.password}
                onChange={(e) => setLoginCreds({ ...loginCreds, password: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-sm focus:border-indigo-500 outline-none text-white transition-colors"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 mt-2 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 font-semibold text-white rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {loginLoading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Authenticating...
                </>
              ) : (
                'Login as Admin'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Filter questions by search query
  const filteredQuestions = questionsList.filter(q => {
    const qNo = String(q.question_no || '');
    const title = (q.title || '').toLowerCase();
    const topics = Array.isArray(q.topics) ? q.topics.join(' ') : String(q.topics || '');
    const query = searchQuery.toLowerCase();
    return qNo.includes(query) || title.includes(query) || topics.toLowerCase().includes(query);
  });

  return (
    <div className="min-h-screen p-6 md:p-12 max-w-5xl mx-auto">
      {/* Header with Navigation and Admin session */}
      <header className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500">
              Admin Dashboard
            </h1>
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Authorized ({adminUsername})
            </span>
          </div>
          <p className="text-zinc-500 mt-1">Authorized challenge management & platform control</p>
        </div>

        <div className="flex items-center gap-3">
          <nav className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'editor' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {editingQuestionId ? 'Edit Question' : 'Create Question'}
            </button>
            <button
              onClick={() => setActiveTab('manage')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'manage' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Manage Questions
            </button>
          </nav>

          <button
            onClick={handleLogout}
            className="px-3.5 py-2 text-xs font-semibold text-zinc-400 hover:text-red-400 border border-zinc-800 hover:border-red-500/30 rounded-xl transition-all"
            title="Log out from admin"
          >
            Logout
          </button>
        </div>
      </header>

      {message.text && (
        <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 border ${
          message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
        }`}>
          <div className="flex-1">{message.text}</div>
          <button onClick={() => setMessage({ type: '', text: '' })} className="hover:opacity-70">×</button>
        </div>
      )}

      {/* MANAGE QUESTIONS TAB */}
      {activeTab === 'manage' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, number, topic..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 outline-none pl-10"
              />
              <svg className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button
              onClick={fetchQuestions}
              className="px-4 py-2.5 text-xs font-semibold bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl text-zinc-300 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh List
            </button>
          </div>

          {questionsLoading ? (
            <div className="p-12 text-center text-zinc-500">Loading questions...</div>
          ) : filteredQuestions.length === 0 ? (
            <div className="p-12 text-center bg-zinc-900/40 border border-zinc-800 rounded-xl text-zinc-500">
              No questions found.
            </div>
          ) : (
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-xs font-bold text-zinc-500 uppercase bg-zinc-900/80">
                    <th className="p-4 w-16">#</th>
                    <th className="p-4">Title</th>
                    <th className="p-4">Difficulty</th>
                    <th className="p-4">Topics</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-sm">
                  {filteredQuestions.map((q) => (
                    <tr key={q.id} className="hover:bg-zinc-800/30 transition-colors group">
                      <td className="p-4 font-mono font-bold text-zinc-400">#{q.question_no}</td>
                      <td className="p-4 font-medium text-white">{q.title}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full uppercase ${
                          q.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          q.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="p-4 text-zinc-400 text-xs">
                        {Array.isArray(q.topics) ? q.topics.join(', ') : q.topics}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditClick(q)}
                            className="px-3 py-1.5 text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 rounded-lg transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            disabled={deletingId === q.id}
                            className="px-3 py-1.5 text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {deletingId === q.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* CREATE / EDIT QUESTION TAB */}
      {activeTab === 'editor' && (
        <>
          {editingQuestionId && (
            <div className="mb-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-between">
              <span className="text-sm font-semibold text-indigo-300">
                Currently editing question ID: <span className="font-mono text-white">{editingQuestionId}</span>
              </span>
              <button
                onClick={resetForm}
                className="px-3 py-1 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors"
              >
                Cancel Edit (Create New)
              </button>
            </div>
          )}

          {/* AI Import Assist Section */}
          <div className="mb-8 bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden transition-all duration-300">
            <button
              type="button"
              onClick={() => setShowAiPanel(!showAiPanel)}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-zinc-900/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                  <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">AI Import Assist</h2>
                  <p className="text-xs text-zinc-500">Paste unformatted details and let Groq AI fill the form</p>
                </div>
              </div>
              <svg
                className={`w-5 h-5 text-zinc-500 transition-transform duration-200 ${showAiPanel ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showAiPanel && (
              <div className="px-6 pb-6 pt-2 border-t border-zinc-800 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-2 flex items-center justify-between">
                      <span>Groq API Key</span>
                      <button
                        type="button"
                        onClick={() => setShowKey(!showKey)}
                        className="text-indigo-400 hover:text-indigo-300 text-[10px] normal-case font-semibold"
                      >
                        {showKey ? 'Hide' : 'Show'}
                      </button>
                    </label>
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={groqKey}
                      onChange={(e) => handleKeyChange(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none text-white font-mono placeholder:text-zinc-700"
                      placeholder="gsk_..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Groq Model</label>
                    <select
                      value={groqModel}
                      onChange={(e) => setGroqModel(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none text-white appearance-none"
                    >
                      <option value="openai/gpt-oss-120b">openai/gpt-oss-120b</option>
                    </select>

                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Raw Question / Answer Details</label>
                  <textarea
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder="Paste unformatted question details here..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm focus:border-indigo-500 outline-none text-white min-h-[160px] resize-y placeholder:text-zinc-650"
                  />
                </div>

                <button
                  type="button"
                  disabled={isFormatting}
                  onClick={handleAiFormat}
                  className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                    isFormatting
                      ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500'
                  }`}
                >
                  {isFormatting ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Formatting with Groq...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                      </svg>
                      Format & Populate Form
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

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
                  onChange={(e) => setFormData({ ...formData, topics: e.target.value.toLowerCase() })}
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

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className={`flex-1 py-4 rounded-xl font-bold text-black bg-white hover:bg-zinc-200 transition-all transform active:scale-[0.98] ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {loading
                  ? (editingQuestionId ? 'Updating Question...' : 'Adding Question...')
                  : (editingQuestionId ? 'Update Question' : 'Add Question')}
              </button>

              {editingQuestionId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="py-4 px-6 rounded-xl font-semibold text-zinc-400 bg-zinc-900 border border-zinc-800 hover:text-white transition-all"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </>
      )}
    </div>
  );
}

export default App;
