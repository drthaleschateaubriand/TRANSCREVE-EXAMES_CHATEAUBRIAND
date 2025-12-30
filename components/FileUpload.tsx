import React, { useCallback } from 'react';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, disabled }) => {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (disabled) return;
      
      // Cast the result of Array.from to File[] to ensure TS treats elements as Files
      const files = (Array.from(e.dataTransfer.files) as File[]).filter(
        (file) => file.type === 'application/pdf' || file.type.startsWith('image/')
      );
      if (files.length > 0) {
        onFilesSelected(files);
      }
    },
    [onFilesSelected, disabled]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && !disabled) {
      const files = Array.from(e.target.files);
      onFilesSelected(files);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors duration-200 
        ${disabled 
          ? 'border-gray-300 bg-gray-50 cursor-not-allowed opacity-60' 
          : 'border-blue-300 bg-blue-50 hover:bg-blue-100 hover:border-blue-400 cursor-pointer'
        }`}
    >
      <input
        type="file"
        id="fileInput"
        multiple
        accept="application/pdf,image/*"
        className="hidden"
        onChange={handleChange}
        disabled={disabled}
      />
      <label htmlFor="fileInput" className="cursor-pointer w-full h-full block">
        <div className="flex flex-col items-center justify-center space-y-4">
          <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <div>
            <p className="text-lg font-medium text-gray-700">
              Drag & Drop PDF or Images here
            </p>
            <p className="text-sm text-gray-500 mt-1">
              or click to browse
            </p>
          </div>
          <p className="text-xs text-gray-400">
            Supports PDF, JPG, PNG
          </p>
        </div>
      </label>
    </div>
  );
};

export default FileUpload;