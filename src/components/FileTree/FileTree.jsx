import React from "react";
import TreeNode from "./TreeNode";

const FileTree = ({ data, onFileSelect, onContextMenu }) => (
  <div className="p-4 border rounded-lg border-gray-200 bg-white">
    {data?.map((node) => (
      <TreeNode
        key={node.id}
        node={node}
        onFileSelect={onFileSelect}
        onContextMenu={onContextMenu}
      />
    ))} 
  </div>
);

export default FileTree;
