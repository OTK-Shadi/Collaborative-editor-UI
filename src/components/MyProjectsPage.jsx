import { useEffect, useState } from "react";
import axios from "axios";
import { FaCode, FaEye, FaEllipsisV } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";

const MyProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [showMenu, setShowMenu] = useState(null);
  const navigate = useNavigate(); // For navigation

  useEffect(() => {
    const fetchMyProjects = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          window.location.href = "/";
          return;
        }

        const res = await axios.get("http://localhost:8080/api/project/user", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProjects(res.data);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem("token");
          window.location.href = "/";
        }
      }
    };

    fetchMyProjects();
  }, []);

  const handleDelete = async (projectId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:8080/api/project/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setProjects((prev) => prev.filter((proj) => proj.id !== projectId));
    } catch (err) {
      if (err.response?.status === 403) {
        alert("You're not allowed to delete this project.");
      } else if (err.response?.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/";
      } else {
        alert("Something went wrong. Try again later.");
      }
    }
  };

  const toggleMenu = (projectId) => {
    setShowMenu(showMenu === projectId ? null : projectId);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-center">My Projects</h1>
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border-t-4 border-blue-400 relative"
          >
            <div className="flex justify-between items-start mb-4">
              <Link to={`/project/${proj.id}`}>
                <h2 className="text-xl font-semibold hover:underline">{proj.name}</h2>
              </Link>
              <button
                onClick={() => toggleMenu(proj.id)}
                className="absolute top-2 right-2 p-2 rounded-full hover:bg-gray-200 text-gray-600 transition-colors cursor-pointer"
              >
                <FaEllipsisV />
              </button>
              {showMenu === proj.id && (
                <div className="absolute right-2 top-10 bg-white border border-gray-200 rounded-lg shadow-xl w-36 z-10">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(proj.id);
                    }}
                    className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-t-lg transition-colors cursor-pointer"
                  >
                    Delete Project
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/project/${proj.id}/collaborators`);
                    }}
                    className="w-full text-left px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-b-lg transition-colors cursor-pointer"
                  >
                    Collaborators
                  </button>
                </div>
              )}
            </div>
            <div className="flex items-center mb-2">
              <FaCode className="mr-2 text-blue-500" />
              <span>{proj.programmingLanguage}</span>
            </div>
            <div className="flex items-center mb-2">
              <FaEye className="mr-2 text-green-500" />
              <span>{proj.visibility}</span>
            </div>
            <p className="text-sm text-gray-600 mb-2">Owner: {proj.ownerName}</p>
            <p className="text-sm text-gray-500">
              Created At: {new Date(proj.createdAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyProjectsPage;
