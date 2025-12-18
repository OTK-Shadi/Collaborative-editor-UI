import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const getInitial = (name) => name?.charAt(0)?.toUpperCase() || "?";

const CollaboratorsPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);
  const [emailToAdd, setEmailToAdd] = useState("");
  const [roleToAdd, setRoleToAdd] = useState("PROJECT_VIEWER");

  const fetchCollaborators = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/");

      const res = await axios.get(`http://localhost:8080/api/collaborator/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCollaborators(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/");
      } else if ([403, 404].includes(err.response?.status)) {
        navigate("/home");
      } else {
        alert("Failed to load collaborators.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchRole = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:8080/api/collaborator/${projectId}/role`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRole(res.data.userRole);
    } catch (err) {
      setRole(null);
    }
  };

  const handleDelete = async (email) => {
    const confirmed = window.confirm(`Are you sure you want to remove ${email}?`);
    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:8080/api/collaborator/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { email },
      });
      setCollaborators((prev) => prev.filter((col) => col.email !== email));
    } catch (err) {
      alert(err.response?.data || "Failed to remove collaborator.");
    }
  };

  const handleAdd = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:8080/api/collaborator/${projectId}`,
        { email: emailToAdd, role: roleToAdd },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEmailToAdd("");
      await fetchCollaborators();
    } catch (err) {
      alert(err.response?.data || "Failed to add collaborator.");
    }
  };

  const handleUpdate = async (email, newRole) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:8080/api/collaborator/${projectId}/role`,
        { email, role: newRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Updated role for ${email}`);
    } catch (err) {
      alert(err.response?.data || "Failed to update collaborator role.");
    }
  };

  useEffect(() => {
    fetchCollaborators();
    fetchRole();
  }, [projectId]);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">Collaborators</h1>
  
      {loading ? (
        <p className="text-center text-gray-500">Loading...</p>
      ) : (
        <>
          {(role === "PROJECT_OWNER" || role === "PROJECT_ADMIN") && (
            <div className="mb-6 bg-white p-6 rounded-2xl shadow-md border max-w-4xl mx-auto">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">Add Collaborator</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div className="flex flex-col">
                  <label htmlFor="email" className="text-sm text-gray-600 mb-1">Email</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="Enter user email"
                    value={emailToAdd}
                    onChange={(e) => setEmailToAdd(e.target.value)}
                    className="border border-gray-300 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex flex-col">
                  <label htmlFor="role" className="text-sm text-gray-600 mb-1">Role</label>
                  <select
                    id="role"
                    value={roleToAdd}
                    onChange={(e) => setRoleToAdd(e.target.value)}
                    className="border border-gray-300 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="PROJECT_VIEWER">PROJECT_VIEWER</option>
                    <option value="PROJECT_EDITOR">PROJECT_EDITOR</option>
                    <option value="PROJECT_ADMIN">PROJECT_ADMIN</option>
                  </select>
                </div>
                <div>
                  <button
                    onClick={handleAdd}
                    disabled={!emailToAdd}
                    className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}
  
          {collaborators.length === 0 ? (
            <p className="text-center text-gray-500">No collaborators found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {collaborators.map((col) => (
                <div
                  key={col.id}
                  className="bg-white p-4 rounded-2xl shadow-sm border flex flex-col gap-3"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 text-blue-600 w-12 h-12 rounded-full flex items-center justify-center text-xl font-semibold">
                      {getInitial(col.username)}
                    </div>
                    <div>
                      <p className="text-lg font-medium">{col.username}</p>
                      <p className="text-sm text-gray-600">{col.email}</p>
                      <p className="text-sm text-gray-400">Role: {col.role}</p>
                    </div>
                  </div>
  
                  {(role === "PROJECT_OWNER" || role === "PROJECT_ADMIN") && col.role !== "PROJECT_OWNER" && (
                    <div className="flex items-center gap-3 mt-2">
                      <select
                        value={col.role}
                        onChange={(e) =>
                          setCollaborators((prev) =>
                            prev.map((c) =>
                              c.email === col.email ? { ...c, role: e.target.value } : c
                            )
                          )
                        }
                        className="border p-1 rounded-md text-sm cursor-pointer"
                      >
                        <option value="PROJECT_VIEWER">PROJECT_VIEWER</option>
                        <option value="PROJECT_EDITOR">PROJECT_EDITOR</option>
                        <option value="PROJECT_ADMIN">PROJECT_ADMIN</option>
                      </select>
  
                      <button
                        onClick={() => handleUpdate(col.email, col.role)}
                        className="text-sm px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 cursor-pointer"
                      >
                        Update
                      </button>
  
                      <button
                        onClick={() => handleDelete(col.email)}
                        className="text-sm text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CollaboratorsPage;
