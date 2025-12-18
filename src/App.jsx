import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import Layout from "./components/Layout";
import HomePage from "./components/HomePage";
import MyProjectsPage from "./components/MyProjectsPage";
import ProjectPage from "./components/ProjectPage";
import CollaboratorsPage from "./components/CollaboratorsPage";

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<Layout />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/my-projects" element={<MyProjectsPage />} />
          <Route path="/project/:projectId" element={<ProjectPage />} />
          <Route path="/project/:projectId/collaborators" element={<CollaboratorsPage />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;