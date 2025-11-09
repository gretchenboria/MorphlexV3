
import React, { useState, useRef, useCallback } from 'react';
import { FileIcon } from './icons/FileIcon';

interface ImageUploaderProps {
  onUpload: (base64: string) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUpload }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImagePreview(reader.result as string);
        onUpload(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
  };
  
  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if(file) {
        const manualEvent = { target: { files: [file] } } as unknown as React.ChangeEvent<HTMLInputElement>;
        handleFileChange(manualEvent);
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/gif"
      />
      <label 
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleButtonClick}
        className={`w-full p-6 border-2 border-dashed rounded-lg cursor-pointer flex flex-col items-center justify-center text-center transition-colors border-gray-600 hover:border-blue-500 hover:bg-gray-800`}
      >
        <FileIcon className="w-10 h-10 mb-3 text-gray-500" />
        <p className="font-semibold">
          {fileName ? `Selected: ${fileName}` : 'Click to upload or drag and drop a screenshot'}
        </p>
        <p className="text-xs text-gray-400">PNG, JPG or GIF</p>
      </label>
      {imagePreview && (
        <div className="mt-4 w-full p-2 bg-gray-800 rounded-lg">
          <img src={imagePreview} alt="Preview" className="max-h-32 w-auto mx-auto rounded" />
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
