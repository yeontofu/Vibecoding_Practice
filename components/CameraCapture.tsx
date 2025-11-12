
import React, { useRef, useState, useCallback, useEffect } from 'react';
import CameraIcon from './icons/CameraIcon';

interface CameraCaptureProps {
  onImageReady: (base64: string, mimeType: string) => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onImageReady }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  useEffect(() => {
    // When the stream is ready, attach it to the video element.
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsCameraReady(false);
    }
  }, [stream]);

  useEffect(() => {
    // Cleanup effect to stop the camera when the component unmounts
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = async () => {
    setError(null);
    setIsCameraReady(false);
    if (stream) {
      stopCamera();
    }
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access camera. Please check permissions.");
    }
  };

  const takePhoto = () => {
    if (videoRef.current && isCameraReady) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        const base64 = dataUrl.split(',')[1];
        if (base64) {
          onImageReady(base64, 'image/jpeg');
        }
      }
      stopCamera();
    }
  };

  if (stream) {
    return (
      <div className="flex flex-col items-center w-full max-w-lg">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          onCanPlay={() => setIsCameraReady(true)}
          className="w-full mb-4 rounded-lg shadow-lg" 
        />
        <button
          onClick={takePhoto}
          disabled={!isCameraReady}
          className="w-full px-4 py-2 font-bold text-white bg-red-600 rounded-lg hover:bg-red-500 transition-colors disabled:bg-red-500/50 disabled:cursor-not-allowed"
        >
          {isCameraReady ? 'Take Photo' : 'Preparing Camera...'}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-lg">
        <div
            className="w-full p-8 text-center border-2 border-dashed rounded-lg cursor-pointer bg-slate-800 border-slate-600 hover:border-indigo-500 hover:bg-slate-700 transition-colors"
            onClick={startCamera}
            >
            <CameraIcon className="w-12 h-12 mx-auto mb-4 text-slate-400" />
            <p className="font-semibold text-slate-300">Start Camera for Photo Booth</p>
            <p className="text-sm text-slate-500">Capture your face for time travel</p>
        </div>
        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
    </div>
  );
};

export default CameraCapture;
