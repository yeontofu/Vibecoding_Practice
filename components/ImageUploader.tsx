
import React, { useRef } from 'react';
import UploadIcon from './icons/UploadIcon';

interface ImageUploaderProps {
  onImageReady: (base64: string, mimeType: string) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageReady }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        if (base64) {
          onImageReady(base64, file.type);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      className="w-full max-w-lg p-8 text-center border-2 border-dashed rounded-lg cursor-pointer bg-slate-800 border-slate-600 hover:border-indigo-500 hover:bg-slate-700 transition-colors"
      onClick={handleClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      <div className="flex flex-col items-center justify-center">
        <UploadIcon className="w-12 h-12 mx-auto mb-4 text-slate-400" />
        <p className="font-semibold text-slate-300">Click to upload an image</p>
        <p className="text-sm text-slate-500">PNG, JPG, or WEBP</p>
      </div>
    </div>
  );
};

export default ImageUploader;
