// TreeNode.js (improved tree structure and in-line creation)
import React from "react";

const TreeNode = ({ node, onFileSelect, onContextMenu }) => {
  const [expanded, setExpanded] = React.useState(true);

  return (
    <div className="pl-4 my-1 border-l-2 border-gray-200 cursor-pointer">
      <div className="flex items-center group">
        {node.type === "FOLDER" && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mr- text-gray-500 hover:text-gray-700"
          >
            {expanded ? "▼" : "▶"}
          </button>
        )} 
        
        <div
          className={`flex items-center flex-1 py-1 px-2 rounded border ${
            node.type === "FOLDER" 
              ? "border-blue-100 bg-blue-50" 
              : "border-gray-100 bg-gray-50"
          }`}
          onContextMenu={(e) => onContextMenu(e, node)}
          onClick={() => node.type === "FILE" && onFileSelect(node)}
        >
          <span className="mr-2">
            {node.type === "FILE" ? "📄" : "📁"}
          </span>
          <span className="truncate">{node.name}</span>
        </div>
      </div>

      {node.type === "FOLDER" && expanded && (
        <div className="ml-2">
          {node.children?.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              onFileSelect={onFileSelect}
              onContextMenu={onContextMenu}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TreeNode;