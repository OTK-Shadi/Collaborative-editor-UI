import { useState, useRef, useEffect } from "react";
import Editor from "@monaco-editor/react";
import axios from "axios";
import OutputBox from "../OutputBox";

const ALLOWED = ["PROJECT_OWNER", "PROJECT_ADMIN", "PROJECT_EDITOR"];

const CodeViewer = ({ file, projectId, setOutput, setError }) => {
  const [role, setRole] = useState(null);
  const [isEditable, setIsEditable] = useState(false);
  const [fileContent, setFileContent] = useState(file?.content || "");
  const editorRef = useRef();
  const token = localStorage.getItem("token");
  const [isRunning, setIsRunning] = useState(false);


  const runProject = async () => {
    if (!projectId) return;
    setIsRunning(true);
    try {
      const resp = await axios.post(
        `http://localhost:8080/api/project/${projectId}/execute`,  // make sure this matches your backend path
        null,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOutput(resp.data);
      setError("");
    } catch (err) {
      setOutput("");
      setError(err.response?.data || err.message);
    } finally {
      setIsRunning(false); // Re-enable button after execution
    }
  };

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isEditable) {
        // Show browser’s “Are you sure?” dialog
        e.preventDefault();
        // Chrome requires setting returnValue
        e.returnValue = 
          "You have the file locked for editing. Please click “Cancel Edit” or “Save” before leaving.";
        // (Optional) fire off a keepalive release if you want:
        fetch(
          `http://localhost:8080/api/lock/${projectId}/release?fileId=${file.id}`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            keepalive: true
          }
        );
      }
    };
  
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isEditable, projectId, file, token]);
  // Fetch the user’s role on mount (and whenever projectId changes)
  useEffect(() => {
    axios
      .get(`http://localhost:8080/api/collaborator/${projectId}/role`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => setRole(res.data.userRole))
      .catch(() => setRole(null));
  }, [projectId, token]);

  // Reset on file change
  useEffect(() => {
    setFileContent(file?.content || "");
    setIsEditable(false);
  }, [file]);

  // Auto‐release on unmount
  useEffect(() => {
    console.log(file);
    return () => {
      if (isEditable && file) {
        axios.post(
          `http://localhost:8080/api/lock/${projectId}/release`,
          null,
          {
            params: { fileId: file.id },
            headers: { Authorization: `Bearer ${token}` }
          }
        ).catch(console.error);
      }
    };
  }, [isEditable, projectId, file, token]);

  useEffect(() => {
    const doRelease = () => {
      if (!file || !isEditable) return;
      const url = `http://localhost:8080/api/lock/${projectId}/release?fileId=${file.id}`;
      navigator.sendBeacon(url);
    };
  
    window.addEventListener("beforeunload", doRelease);
  
    return () => {
      doRelease();
      window.removeEventListener("beforeunload", doRelease);
    };
  }, [isEditable, projectId, file]);

  const handleEditClick = async () => {
    if (!file) return;

    if (!isEditable) {
      // Try to lock
      try {
        const { data } = await axios.post(
          `http://localhost:8080/api/lock/${projectId}/request`,
          null,
          {
            params: { fileId: file.id },
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        // On success, fetch latest content
        const resp = await axios.get(
          `http://localhost:8080/api/files/${projectId}/file/content`,
          {
            params: { fileId: file.id },
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setFileContent(resp.data.content);
        setIsEditable(true);
      } catch (err) {
        const holder = err.response?.data?.holder;
        alert(holder
          ? `File is locked by ${holder}.`
          : "Could not lock file.");
      }
    } else {
      // Cancel edit → release lock
      await axios.post(
        `http://localhost:8080/api/lock/${projectId}/release`,
        null,
        {
          params: { fileId: file.id },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setFileContent(file.content);
      setIsEditable(false);
    }
  };

  const saveContent = async () => {
    if (!file) return;
    try {
      await axios.put(
        `http://localhost:8080/api/files/${projectId}/file/content`,
        { id: file.id, content: editorRef.current.getValue() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await axios.post(
        `http://localhost:8080/api/lock/${projectId}/release`,
        null,
        {
          params: { fileId: file.id },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      alert("Saved!");
      setIsEditable(false);
    } catch (err) {
      console.error(err);
      alert("Save failed.");
    }
  };

  if (!file) return <p className="text-gray-500 italic">Select a file to view its content.</p>;
  const canEdit = ALLOWED.includes(role);

  return (
    <div className="border p-4 bg-white rounded-xl shadow-md h-full">
      <div className="flex justify-between items-center mb-3">
        <div className="font-semibold text-lg">{file.name}</div>
        <div className="flex gap-2">
          {canEdit && (
            <button
              className={`px-4 py-1 rounded text-sm text-white cursor-pointer ${
                isEditable ? "bg-red-500" : "bg-blue-500"
              }`}
              onClick={handleEditClick}
            >
              {isEditable ? "Cancel Edit" : "Edit"}
            </button>
          )}
  
          {canEdit && isEditable && (
            <button
              className="px-4 py-1 rounded text-sm bg-green-500 text-white cursor-pointer"
              onClick={saveContent}
            >
              Save
            </button>
          )}
        </div>
      </div>
  
      <Editor
        height="500px"
        defaultLanguage="java"
        value={fileContent}
        onMount={(editor) => (editorRef.current = editor)}
        options={{
          readOnly: !isEditable,
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: "on",
        }}
      />
      {/* Run button */}
     <div className="mt-3">
     <button
        onClick={runProject}
        className={`px-4 py-2 rounded text-white cursor-pointer ${
          isRunning
            ? "bg-purple-300 cursor-not-allowed opacity-50" // Styles for disabled state
            : "bg-purple-600 hover:bg-purple-700"
        }`}
        disabled={isRunning}
      >
        {isRunning ? "Running..." : "Run Project"}
      </button>
     </div>
    </div>
  );
};

export default CodeViewer;
