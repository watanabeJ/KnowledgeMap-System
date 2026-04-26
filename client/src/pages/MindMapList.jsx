import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mindMapAPI } from '../services/api';
import { useAuth } from '../App';
import { 
  Brain, 
  Plus, 
  LogOut, 
  FileText, 
  Calendar, 
  MoreVertical,
  Trash2,
  Edit,
  AlertCircle,
  Loader2
} from 'lucide-react';

const MindMapList = () => {
  const [mindMaps, setMindMaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [showNewMapModal, setShowNewMapModal] = useState(false);
  const [newMapTitle, setNewMapTitle] = useState('');
  const [newMapDescription, setNewMapDescription] = useState('');
  const [contextMenu, setContextMenu] = useState(null);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMindMaps();

    const handleClickOutside = () => {
      setContextMenu(null);
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchMindMaps = async () => {
    try {
      setLoading(true);
      const response = await mindMapAPI.getAll();
      if (response.data.success) {
        setMindMaps(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch mind maps:', err);
      setError('Failed to load mind maps. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMindMap = async (e) => {
    e.preventDefault();
    
    if (!newMapTitle.trim()) return;

    try {
      setCreating(true);
      const response = await mindMapAPI.create({
        title: newMapTitle.trim(),
        description: newMapDescription.trim()
      });

      if (response.data.success) {
        setShowNewMapModal(false);
        setNewMapTitle('');
        setNewMapDescription('');
        navigate(`/mindmaps/${response.data.data._id}`);
      }
    } catch (err) {
      console.error('Failed to create mind map:', err);
      setError('Failed to create mind map. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteMindMap = async (id, e) => {
    e.stopPropagation();
    
    if (!window.confirm('Are you sure you want to delete this mind map? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await mindMapAPI.delete(id);
      if (response.data.success) {
        setMindMaps(prev => prev.filter(map => map._id !== id));
        setContextMenu(null);
      }
    } catch (err) {
      console.error('Failed to delete mind map:', err);
      setError('Failed to delete mind map. Please try again.');
    }
  };

  const handleOpenContextMenu = (mapId, e) => {
    e.stopPropagation();
    setContextMenu({
      id: mapId,
      x: e.clientX,
      y: e.clientY
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">KnowledgeMap</h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    {user?.username?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block">
                  {user?.username}
                </span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">My Mind Maps</h2>
            <p className="text-gray-600 mt-1">Manage and organize your knowledge</p>
          </div>
          <button
            onClick={() => setShowNewMapModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            <span>New Map</span>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
            <button
              onClick={() => setError('')}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="text-gray-500 mt-4">Loading your mind maps...</p>
          </div>
        ) : mindMaps.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No mind maps yet</h3>
            <p className="text-gray-500 mb-6">Create your first mind map to get started</p>
            <button
              onClick={() => setShowNewMapModal(true)}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Create First Map</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mindMaps.map((map) => (
              <div
                key={map._id}
                onClick={() => navigate(`/mindmaps/${map._id}`)}
                className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer overflow-hidden group"
              >
                <div className="h-32 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center relative">
                  <Brain className="w-16 h-16 text-white opacity-30" />
                  <button
                    onClick={(e) => handleOpenContextMenu(map._id, e)}
                    className="absolute top-3 right-3 p-2 bg-black/20 hover:bg-black/40 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <MoreVertical className="w-4 h-4 text-white" />
                  </button>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-gray-900 text-lg mb-2 truncate">
                    {map.title}
                  </h3>
                  {map.description && (
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                      {map.description}
                    </p>
                  )}
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Updated {formatDate(map.updatedAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {contextMenu && (
        <div
          className="fixed bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              navigate(`/mindmaps/${contextMenu.id}`);
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            <Edit className="w-4 h-4" />
            <span>Open</span>
          </button>
          <button
            onClick={(e) => handleDeleteMindMap(contextMenu.id, e)}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
        </div>
      )}

      {showNewMapModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Plus className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Create New Mind Map</h3>
              </div>
            </div>

            <form onSubmit={handleCreateMindMap} className="p-6">
              <div className="mb-4">
                <label htmlFor="mapTitle" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="mapTitle"
                  value={newMapTitle}
                  onChange={(e) => setNewMapTitle(e.target.value)}
                  placeholder="Enter mind map title"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                />
              </div>

              <div className="mb-6">
                <label htmlFor="mapDescription" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea
                  id="mapDescription"
                  value={newMapDescription}
                  onChange={(e) => setNewMapDescription(e.target.value)}
                  placeholder="Enter description (optional)"
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowNewMapModal(false);
                    setNewMapTitle('');
                    setNewMapDescription('');
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newMapTitle.trim() || creating}
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {creating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <span>Create</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MindMapList;
