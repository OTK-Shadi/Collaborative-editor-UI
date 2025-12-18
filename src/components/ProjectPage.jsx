import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import FileTree from "./FileTree/FileTree";
import CodeViewer from "./Editor/CodeViewer";
import OutputBox from "./OutputBox";

const ProjectPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [projectData, setProjectData] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemType, setNewItemType] = useState('FILE');
  const [createParentNode, setCreateParentNode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");


  // fetch project structure
  const fetchProject = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:8080/api/project/${projectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProjectData(res.data);
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
      else if (err.response?.status === 403 || err.response?.status === 404) navigate("/home");
      else setError("Failed to load project.");
    }
  };

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  // Add this effect for closing the context menu
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (contextMenu && !e.target.closest('.context-menu')) {
        setContextMenu(null);
      }
    };

    const handleKeyPress = (e) => {
      if (e.key === 'Escape') {
        setContextMenu(null);
      }
    };

    const handleScroll = () => {
      setContextMenu(null);
    };

    if (contextMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyPress);
      window.addEventListener('scroll', handleScroll, true);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyPress);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [contextMenu]);

  // file selection
  const handleFileSelect = (file) => {
    setSelectedFile(file);
  };

  // -- context menu handlers ------------------------------------------------
  const onContextMenu = (e, node) => {
    e.preventDefault();
    setContextMenu({ 
      node,
      x: e.clientX,
      y: e.clientY
    });
  };

  const handleContextRename = async () => {
    const { node } = contextMenu;
    const newName = prompt("New name", node.name);
    if (!newName?.trim()) {
      setContextMenu(null);
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:8080/api/files/${projectId}/node/name`,
        { id: node.id, newName, type: node.type },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchProject();
    } catch (err) {
      alert(err.response?.data || "Rename failed");
    }
    setContextMenu(null);
  };

  const handleContextDelete = async () => {
    const { node } = contextMenu;
    if (!window.confirm(`Delete ${node.type.toLowerCase()} “${node.name}”?`)) {
      setContextMenu(null);
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const urlBase = `http://localhost:8080/api/files/${projectId}`;
      const endpoint = node.type === "FILE" ? `/file/${node.id}` : `/folder/${node.id}`;
      await axios.delete(urlBase + endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchProject();
    } catch (err) {
      alert(err.response?.data || "Delete failed");
    }
    setContextMenu(null);
  };

  const handleContextCreate = () => {
    setCreateParentNode(contextMenu.node); // store parent node
    setContextMenu(null);
    setShowCreateModal(true);
  };
  
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newItemName.trim() || loading) return;
  
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:8080/api/files/${projectId}/create`,
        {
          name: newItemName,
          parentId: createParentNode.id,
          type: newItemType
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchProject();
    } catch (err) {
      alert(err.response?.data || "Create failed");
    } finally {
      // reset all
      setLoading(false);
      setShowCreateModal(false);
      setNewItemName('');
      setNewItemType('FILE');
      setCreateParentNode(null);
    }
  };
  // ----------------------------------------------------------------------------

  if (error) return <div className="p-4 text-red-500">{error}</div>;
  if (!projectData) return <div className="p-4">Loading project...</div>;

  return (
    <div className="relative p-4">
      <h2 className="text-2xl font-bold mb-4">{projectData.name}</h2>
      <div className="flex gap-8">
        <div className="w-1/2 overflow-auto">
          <FileTree
            data={projectData.children}
            onFileSelect={handleFileSelect}
            onContextMenu={onContextMenu}
          />
        </div>
        <div className="w-1/2">
          <CodeViewer
            file={selectedFile}
            projectId={projectId}
            setOutput={setOutput}
            setError={setError}
        />
        </div>
      </div>

      {contextMenu && (
        <div
          className="context-menu fixed bg-white rounded-md shadow-lg border border-gray-100 text-sm z-50"
          style={{
            top: contextMenu.y,
            left: contextMenu.x,
            minWidth: 160,
          }}
        >
          <div className="py-1">
            <button
              className="w-full px-4 py-2 text-left hover:bg-gray-50"
              onClick={handleContextRename}
            >
              Rename
            </button>
            <button
              className="w-full px-4 py-2 text-left hover:bg-gray-50 text-red-600"
              onClick={handleContextDelete}
            >
              Delete
            </button>
            {contextMenu.node.type === "FOLDER" && (
              <button
                className="w-full px-4 py-2 text-left hover:bg-gray-50 text-green-600"
                onClick={handleContextCreate}
              >
                Create here...
              </button>
            )}
          </div>
        </div>
      )}
        {showCreateModal && (
        <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center backdrop-blur-sm z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl relative z-10 w-80 border-2 border-gray-300">
            <h3 className="text-lg font-bold mb-4">Create New Item</h3>
            <form onSubmit={handleCreateSubmit}>
                <div className="mb-4">
                <label className="block mb-2">Name:</label>
                <input
                    type="text"
                    className="w-full p-2 border rounded"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    autoFocus
                />
                </div>
                <div className="mb-4">
                <label className="block mb-2">Type:</label>
                <select
                    className="w-full p-2 border rounded"
                    value={newItemType}
                    onChange={(e) => setNewItemType(e.target.value)}
                >
                    <option value="FILE">File</option>
                    <option value="FOLDER">Folder</option>
                </select>
                </div>
                <div className="flex justify-end gap-2">
                <button
                    type="button"
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                    onClick={() => setShowCreateModal(false)}
                    disabled={loading}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className={`px-4 py-2 rounded text-white cursor-pointer ${
                    loading ? "bg-blue-300" : "bg-blue-500 hover:bg-blue-600"
                    }`}
                    disabled={loading}
                >
                    {loading ? "Creating..." : "Create"}
                </button>
                </div>
            </form>
            </div>
        </div>
        )}
        <div className="px-6 pb-6 w-full">
          <OutputBox output={output} error={error} />
        </div>
    </div>
  );
};

export default ProjectPage;