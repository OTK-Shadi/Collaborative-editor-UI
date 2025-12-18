import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import { useState } from "react";
import CreateProjectModal from "./CreateProjectModal";

const Layout = () => {
  const location = useLocation();
  const token = localStorage.getItem("token");

  const [showCreateModal, setShowCreateModal] = useState(false); // Manage modal visibility

  const hideHeaderPaths = ["/", "/register"];
  const showHeader = token && !hideHeaderPaths.includes(location.pathname);

  return (
    <div>
      {showHeader && (
        <Header setShowCreateModal={setShowCreateModal} />
      )}
      {showCreateModal && (
        <CreateProjectModal onClose={() => setShowCreateModal(false)} />
      )}
      <main className="p-4">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
