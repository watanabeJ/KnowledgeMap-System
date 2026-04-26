import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  MarkerType,
  useReactFlow,
  Panel
} from 'reactflow';
import 'reactflow/dist/style.css';
import { mindMapAPI, fileAPI } from '../services/api';
import { generateNodeId, formatFileSize, getFileType } from '../utils/auth';
import CustomNode from '../components/CustomNode';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Edit2,
  FileText,
  Paperclip,
  Link2,
  Upload,
  Image as ImageIcon,
  File,
  Download,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

const nodeTypes = {
  custom: CustomNode
};

const MindMapEditorContent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fitView, setCenter } = useReactFlow();
  
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [mindMap, setMindMap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [newLink, setNewLink] = useState({ title: '', url: '' });

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (id) {
      loadMindMap();
    }
  }, [id]);

  useEffect(() => {
    if (nodes.length > 0) {
      setTimeout(() => fitView({ padding: 0.2 }), 100);
    }
  }, [nodes, fitView]);

  const loadMindMap = async () => {
    try {
      setLoading(true);
      const response = await mindMapAPI.getById(id);
      
      if (response.data.success) {
        const mapData = response.data.data;
        setMindMap(mapData);
        setEditTitle(mapData.title);
        convertToReactFlow(mapData);
      }
    } catch (err) {
      console.error('Failed to load mind map:', err);
      setError('Failed to load mind map.');
    } finally {
      setLoading(false);
    }
  };

  const convertToReactFlow = (mapData) => {
    const nodesMap = mapData.nodes;
    const rootNodeId = mapData.rootNodeId;
    
    if (!nodesMap || Object.keys(nodesMap).length === 0) return;

    const flowNodes = [];
    const flowEdges = [];

    Object.entries(nodesMap).forEach(([nodeId, nodeData]) => {
      const data = nodeData instanceof Object ? nodeData : { title: nodeData };
      
      flowNodes.push({
        id: nodeId,
        type: 'custom',
        position: data.position || { x: 0, y: 0 },
        data: {
          label: data.title,
          title: data.title,
          content: data.content || { text: '', files: [], links: [] }
        }
      });

      if (data.children && data.children.length > 0) {
        data.children.forEach((childId, index) => {
          flowEdges.push({
            id: `e-${nodeId}-${childId}`,
            source: nodeId,
            target: childId,
            animated: false,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: '#94a3b8'
            },
            style: { stroke: '#94a3b8', strokeWidth: 2 }
          });
        });
      }
    });

    setNodes(flowNodes);
    setEdges(flowEdges);
  };

  const convertFromReactFlow = () => {
    const nodesMap = {};

    nodes.forEach((node) => {
      const childEdges = edges.filter(edge => edge.source === node.id);
      const children = childEdges.map(edge => edge.target);

      nodesMap[node.id] = {
        id: node.id,
        title: node.data.label || node.data.title || 'Untitled',
        content: node.data.content || { text: '', files: [], links: [] },
        position: node.position,
        children: children
      };
    });

    return nodesMap;
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSaveSuccess(false);

      const nodesMap = convertFromReactFlow();
      
      const response = await mindMapAPI.update(id, {
        title: editTitle,
        nodes: nodesMap,
        rootNodeId: mindMap?.rootNodeId
      });

      if (response.data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
      }
    } catch (err) {
      console.error('Failed to save mind map:', err);
      setError('Failed to save mind map.');
    } finally {
      setSaving(false);
    }
  };

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({
      ...params,
      animated: false,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#94a3b8'
      },
      style: { stroke: '#94a3b8', strokeWidth: 2 }
    }, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_event, node) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const handleAddChild = () => {
    if (!selectedNodeId) return;

    const parentNode = nodes.find(n => n.id === selectedNodeId);
    if (!parentNode) return;

    const newNodeId = generateNodeId();
    const newPosition = {
      x: parentNode.position.x + 250,
      y: parentNode.position.y + (nodes.filter(n => edges.some(e => e.source === selectedNodeId && e.target === n.id)).length * 80)
    };

    const newNode = {
      id: newNodeId,
      type: 'custom',
      position: newPosition,
      data: {
        label: 'New Node',
        title: 'New Node',
        content: { text: '', files: [], links: [] }
      }
    };

    setNodes((prev) => [...prev, newNode]);
    
    const newEdge = {
      id: `e-${selectedNodeId}-${newNodeId}`,
      source: selectedNodeId,
      target: newNodeId,
      animated: false,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#94a3b8'
      },
      style: { stroke: '#94a3b8', strokeWidth: 2 }
    };

    setEdges((prev) => [...prev, newEdge]);
    setSelectedNodeId(newNodeId);
  };

  const handleDeleteNode = () => {
    if (!selectedNodeId || selectedNodeId === mindMap?.rootNodeId) return;

    const getDescendants = (nodeId) => {
      const descendants = [];
      const queue = [nodeId];
      
      while (queue.length > 0) {
        const current = queue.shift();
        const childEdges = edges.filter(e => e.source === current);
        childEdges.forEach(edge => {
          descendants.push(edge.target);
          queue.push(edge.target);
        });
      }
      
      return descendants;
    };

    const nodesToDelete = [selectedNodeId, ...getDescendants(selectedNodeId)];
    const edgesToDelete = edges.filter(
      e => nodesToDelete.includes(e.source) || nodesToDelete.includes(e.target)
    );

    setNodes(prev => prev.filter(n => !nodesToDelete.includes(n.id)));
    setEdges(prev => prev.filter(e => !edgesToDelete.includes(ed => edgesToDelete.includes(ed.id))));
    setSelectedNodeId(null);
  };

  const handleUpdateNodeTitle = (newTitle) => {
    setNodes(prev => prev.map(n => {
      if (n.id === selectedNodeId) {
        return {
          ...n,
          data: {
            ...n.data,
            label: newTitle,
            title: newTitle
          }
        };
      }
      return n;
    }));
  };

  const handleUpdateNodeContent = (field, value) => {
    setNodes(prev => prev.map(n => {
      if (n.id === selectedNodeId) {
        return {
          ...n,
          data: {
            ...n.data,
            content: {
              ...n.data.content,
              [field]: value
            }
          }
        };
      }
      return n;
    }));
  };

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append('file', file);

      try {
        setUploadingFile(true);
        const response = await fileAPI.upload(formData);
        
        if (response.data.success) {
          const newFile = {
            id: response.data.data.id,
            name: response.data.data.name,
            url: response.data.data.url,
            type: response.data.data.type,
            size: response.data.data.size
          };

          const currentNode = nodes.find(n => n.id === selectedNodeId);
          const currentFiles = currentNode?.data?.content?.files || [];
          
          handleUpdateNodeContent('files', [...currentFiles, newFile]);
        }
      } catch (err) {
        console.error('Failed to upload file:', err);
        setError('Failed to upload file.');
      } finally {
        setUploadingFile(false);
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (fileId) => {
    const currentNode = nodes.find(n => n.id === selectedNodeId);
    const currentFiles = currentNode?.data?.content?.files || [];
    handleUpdateNodeContent('files', currentFiles.filter(f => f.id !== fileId));
  };

  const handleAddLink = () => {
    if (!newLink.url.trim()) return;

    const link = {
      id: `link-${Date.now()}`,
      title: newLink.title.trim() || newLink.url,
      url: newLink.url.trim()
    };

    const currentNode = nodes.find(n => n.id === selectedNodeId);
    const currentLinks = currentNode?.data?.content?.links || [];
    
    handleUpdateNodeContent('links', [...currentLinks, link]);
    setNewLink({ title: '', url: '' });
  };

  const handleRemoveLink = (linkId) => {
    const currentNode = nodes.find(n => n.id === selectedNodeId);
    const currentLinks = currentNode?.data?.content?.links || [];
    handleUpdateNodeContent('links', currentLinks.filter(l => l.id !== linkId));
  };

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  const renderFilePreview = (file) => {
    const fileType = getFileType(file.type);
    
    if (fileType === 'image') {
      return (
        <div className="relative group">
          <img
            src={file.url}
            alt={file.name}
            className="max-h-48 w-full object-contain rounded-lg border border-gray-200"
          />
        </div>
      );
    }

    if (fileType === 'pdf') {
      return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <iframe
            src={file.url}
            title={file.name}
            className="w-full h-64"
          />
        </div>
      );
    }

    return (
      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
        <File className="w-8 h-8 text-gray-400" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-700 truncate">{file.name}</p>
          <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
        </div>
        <a
          href={file.url}
          download={file.name}
          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          title="Download"
        >
          <Download className="w-5 h-5" />
        </a>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-gray-600">Loading mind map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/mindmaps')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <div className="flex items-center gap-2">
            {isEditingTitle ? (
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={() => setIsEditingTitle(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setIsEditingTitle(false);
                }}
                className="text-lg font-semibold px-2 py-1 border border-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            ) : (
              <div className="flex items-center gap-2 group">
                <h1 className="text-lg font-semibold text-gray-900">{editTitle}</h1>
                <button
                  onClick={() => setIsEditingTitle(true)}
                  className="p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-100 rounded transition-all"
                >
                  <Edit2 className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {saveSuccess && (
            <span className="flex items-center gap-1 text-sm text-green-600">
              <CheckCircle2 className="w-4 h-4" />
              Saved
            </span>
          )}
          
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save</span>
              </>
            )}
          </button>
        </div>
      </header>

      {error && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 shadow-lg">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-sm text-red-700">{error}</span>
          <button
            onClick={() => setError('')}
            className="ml-2 text-red-500 hover:text-red-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            attributionPosition="bottom-left"
          >
            <Background color="#e5e7eb" gap={20} />
            <Controls className="bg-white border border-gray-200 shadow-sm rounded-lg" />
            <MiniMap
              className="bg-white border border-gray-200 shadow-sm rounded-lg"
              nodeColor={(node) => node.id === selectedNodeId ? '#3b82f6' : '#94a3b8'}
            />
            <Panel position="top-left" className="bg-white/90 backdrop-blur border border-gray-200 rounded-lg p-2 m-2 flex gap-2">
              <button
                onClick={handleAddChild}
                disabled={!selectedNodeId}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                Add Child
              </button>
              <button
                onClick={handleDeleteNode}
                disabled={!selectedNodeId || selectedNodeId === mindMap?.rootNodeId}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-red-50 text-red-700 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </Panel>
          </ReactFlow>
        </div>

        <div className="w-96 bg-white border-l border-gray-200 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex-shrink-0">
            <h2 className="font-semibold text-gray-900">
              {selectedNode ? 'Node Details' : 'Select a node'}
            </h2>
          </div>

          {selectedNode ? (
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="p-4 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={selectedNode.data.label || selectedNode.data.title || ''}
                    onChange={(e) => handleUpdateNodeTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Content
                  </label>
                  <textarea
                    value={selectedNode.data.content?.text || ''}
                    onChange={(e) => handleUpdateNodeContent('text', e.target.value)}
                    placeholder="Add notes here..."
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Paperclip className="w-4 h-4" />
                      Files ({selectedNode.data.content?.files?.length || 0})
                    </label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-md transition-colors cursor-pointer"
                    >
                      {uploadingFile ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          Upload
                        </>
                      )}
                    </label>
                  </div>

                  {selectedNode.data.content?.files?.length > 0 ? (
                    <div className="space-y-3">
                      {selectedNode.data.content.files.map((file) => (
                        <div key={file.id} className="relative group">
                          <button
                            onClick={() => handleRemoveFile(file.id)}
                            className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          {renderFilePreview(file)}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                      <Paperclip className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">No files attached</p>
                      <label
                        htmlFor="file-upload"
                        className="inline-block mt-2 text-sm text-blue-600 hover:text-blue-700 cursor-pointer"
                      >
                        Click to upload files
                      </label>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Link2 className="w-4 h-4" />
                      Links ({selectedNode.data.content?.links?.length || 0})
                    </label>
                  </div>

                  <div className="space-y-2 mb-4">
                    <input
                      type="text"
                      value={newLink.title}
                      onChange={(e) => setNewLink(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Link title (optional)"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={newLink.url}
                        onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))}
                        placeholder="https://example.com"
                        className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddLink();
                        }}
                      />
                      <button
                        onClick={handleAddLink}
                        disabled={!newLink.url.trim()}
                        className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {selectedNode.data.content?.links?.length > 0 ? (
                    <div className="space-y-2">
                      {selectedNode.data.content.links.map((link) => (
                        <div
                          key={link.id}
                          className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg group"
                        >
                          <Link2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-medium text-blue-600 hover:text-blue-700 truncate block"
                            >
                              {link.title}
                            </a>
                            <p className="text-xs text-gray-500 truncate">{link.url}</p>
                          </div>
                          <button
                            onClick={() => handleRemoveLink(link.id)}
                            className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                      <Link2 className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                      <p className="text-sm text-gray-500">No links added</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Edit2 className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-sm font-medium text-gray-700 mb-1">No node selected</h3>
                <p className="text-xs text-gray-500">
                  Click on a node in the canvas to edit its details
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MindMapEditor = () => {
  return (
    <ReactFlowProvider>
      <MindMapEditorContent />
    </ReactFlowProvider>
  );
};

export default MindMapEditor;
