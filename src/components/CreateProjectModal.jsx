import { useState } from "react";
import axios from "axios";

const CreateProjectModal = ({ onClose }) => {
  const [name, setName] = useState("");
  const [language, setLanguage] = useState("JAVA");
  const [visibility, setVisibility] = useState("PRIVATE");
  const [loading, setLoading] = useState(false); 

  const handleCreate = async () => {
    if (loading) return; 
    setLoading(true); 

    const token = localStorage.getItem("token");
    try {
      await axios.post(
        "http://localhost:8080/api/project/create",
        { name, language, visibility },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Project created!");
      onClose();
    } catch (error) {
      alert("Something went wrong, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div className="absolute inset-0 bg-opacity-40 backdrop-blur-sm z-0"></div>

      <div className="bg-white p-6 rounded-lg shadow-xl relative z-10 w-80 border-2 border-gray-300">
        <h2 className="text-xl font-semibold mb-4">Create Project</h2>
        <input
          type="text"
          placeholder="Project Name"
          className="w-full border p-2 rounded mb-4"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full border p-2 rounded mb-4"
        >
          <option value="JAVA">Java</option>
        </select>
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
          className="w-full border p-2 rounded mb-4"
        >
          <option value="PUBLIC">Public</option>
          <option value="PRIVATE">Private</option>
        </select>
        <div className="flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 rounded cursor-pointer"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading}
            className={`px-4 py-2 rounded text-white cursor-pointer ${
              loading ? "bg-blue-300" : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateProjectModal;
