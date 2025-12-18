const OutputBox = ({ output, error }) => {
    return (
        <div className="mt-4 bg-gray-100 border border-gray-300 rounded-lg p-4 max-h-96 overflow-y-auto">
        <div className="text-sm font-semibold text-gray-700 mb-2">Output</div>
        <pre className="text-sm text-gray-800 whitespace-pre-wrap">
          {error ? (
            <span className="text-red-500">{error}</span>
          ) : (
            output || "No output yet."
          )}
        </pre>
      </div>
    );
  };
  
  export default OutputBox;