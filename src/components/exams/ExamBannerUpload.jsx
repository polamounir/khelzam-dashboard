import React from 'react';
import { ImageIcon, Loader2, Trash2 } from 'lucide-react';

const ExamBannerUpload = ({ imagePreview, isUploading, onImageChange, onRemoveImage }) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <h2 className="text-lg font-bold text-slate-800">Exam Banner</h2>
      <div 
        className="relative group border-2 border-dashed border-slate-200 rounded-2xl aspect-video flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer overflow-hidden"
        onClick={() => document.getElementById('banner-upload')?.click()}
      >
        {imagePreview ? (
          <>
            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            <div className={`absolute inset-0 bg-black/40 ${isUploading ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100 flex items-center justify-center transition-opacity`}>
              {isUploading ? (
                <Loader2 className="w-10 h-10 text-white animate-spin" />
              ) : (
                <button 
                  type="button"
                  className="p-2 bg-white rounded-full text-slate-800 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  onClick={(e) => { e.stopPropagation(); onRemoveImage(); }}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            {isUploading ? (
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            ) : (
              <>
                <ImageIcon className="w-10 h-10 text-slate-300 mb-2" />
                <p className="text-sm text-slate-500">Click to upload banner</p>
                <p className="text-[10px] text-slate-400 mt-1">Recommended: 1200x600px</p>
              </>
            )}
          </>
        )}
        <input 
          id="banner-upload"
          type="file"
          className="hidden"
          accept="image/*"
          onChange={onImageChange}
        />
      </div>
    </div>
  );
};

export default ExamBannerUpload;
