import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Crop, Type } from 'lucide-react';

interface ImagePreviewModalProps {
  file: File | null;
  isOpen: boolean;
  onClose: () => void;
  onSend: (file: File, caption: string) => void;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ file, isOpen, onClose, onSend }) => {
  const [caption, setCaption] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [editedFile, setEditedFile] = useState<File | null>(null);

  React.useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setEditedFile(file);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  const handleCrop = async () => {
    if (!previewUrl) return;
    const img = new Image();
    img.src = previewUrl;
    await new Promise(r => img.onload = r);
    
    const canvas = document.createElement('canvas');
    const size = Math.min(img.width, img.height);
    canvas.width = size;
    canvas.height = size;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Center crop
    ctx.drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, size, size);
    
    canvas.toBlob(blob => {
        if (blob) {
            const newFile = new File([blob], file?.name || 'edited.jpg', { type: 'image/jpeg' });
            const newUrl = URL.createObjectURL(newFile);
            setPreviewUrl(newUrl);
            setEditedFile(newFile);
        }
    }, 'image/jpeg');
  };

  if (!file || !previewUrl) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="fixed inset-0 z-[100] bg-zinc-950 text-white flex flex-col"
        >
          {/* Header */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-zinc-950/80 backdrop-blur-md">
            <button onClick={onClose} className="p-2 rounded-full text-white hover:bg-white/10 transition-colors">
              <X size={24} />
            </button>
            <div className="flex items-center gap-4">
              <button onClick={handleCrop} className="p-2 rounded-full text-white hover:bg-white/10 transition-colors" title="Crop to Square">
                <Crop size={24} />
              </button>
            </div>
          </div>

          {/* Image */}
          <div className="flex-1 flex items-center justify-center bg-zinc-950 overflow-hidden">
            <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain" />
          </div>

          {/* Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-zinc-950/80 backdrop-blur-md">
            <div className="flex items-center gap-2 mb-4 max-w-2xl mx-auto w-full">
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Add a caption..."
                className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-3 text-white placeholder:text-white/50 outline-none focus:bg-white/20 transition-colors"
                autoFocus
              />
              <button 
                onClick={() => editedFile && onSend(editedFile, caption)}
                className="p-3 bg-blue-600 rounded-full text-white shadow-lg hover:bg-blue-700 transition-colors hover:scale-105 active:scale-95"
              >
                <Check size={24} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
