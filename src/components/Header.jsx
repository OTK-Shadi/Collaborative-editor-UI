import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Header = ({ setShowCreateModal }) => {
  const [username, setUsername] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsername = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const response = await axios.get(
            "http://localhost:8080/api/auth/username",
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setUsername(response.data.username);
        }
      } catch (error) {
        console.error("Failed to fetch username:", error);
      }
    };
    fetchUsername();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <header className="w-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-md p-4 flex justify-between items-center sticky top-0 z-50">
      
      <div className="flex items-center space-x-4">
        <img
          src="https://cdn2.iconfinder.com/data/icons/picol-vector/32/source_code-512.png"
          alt="Code Icon"
          className="w-8 h-8"
        />
        <h1
          className="text-2xl font-bold cursor-pointer"
          onClick={() => navigate("/home")}
        >
          Code Collab
        </h1>
        {username && (
          <span className="text-lg border border-white px-2 py-1 rounded">
            {username}
          </span>
        )}
      </div>

      {/* Right block: action buttons */}
      <div className="flex items-center space-x-6">
        <button
          onClick={() => navigate("/my-projects")}
          className="text-lg font-medium hover:text-blue-300 cursor-pointer transition-colors"
        >
          My Projects
        </button>
        <button
          onClick={() => setShowCreateModal(true)}
          className="text-lg font-medium hover:text-blue-300 cursor-pointer transition-colors"
        >
          Create Project
        </button>
        <button
          onClick={handleLogout}
          className="text-lg font-medium hover:text-red-300 cursor-pointer transition-colors"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
