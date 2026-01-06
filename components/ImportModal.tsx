import React, { useState } from 'react';
import { X, Upload, FileInput } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: string) => void;
}

export const ImportModal: React.FC<Props> = ({ isOpen, onClose, onImport }) => {
  const [text, setText] = useState('');

  if (!isOpen) return null;

  const handleImport = () => {
    if (!text.trim()) return;
    onImport(text);
    setText(''); // Clear after import
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg flex flex-col animate-in fade-in zoom-in duration-200">
        
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Nhập Dữ Liệu</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-blue-50 p-3 rounded-lg flex gap-3 items-start">
            <FileInput className="text-primary shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-slate-600">
              <p className="font-medium text-slate-800 mb-1">Dán dữ liệu Excel/CSV vào bên dưới</p>
              <p className="text-xs opacity-80">Định dạng: "Tên hàng", SL Tồn Nguyên, Đơn vị, SL Tồn Lẻ, Đơn vị</p>
            </div>
          </div>

          <textarea 
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder='"Cà phê hạt gói 1kg",11,Gói,0,Gram...'
            className="w-full h-64 p-3 text-sm font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-none"
          />
        </div>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleImport}
            disabled={!text.trim()}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white bg-primary shadow-lg shadow-primary/20 hover:bg-sky-600 active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none"
          >
            <Upload size={20} />
            Xử Lý Dữ Liệu
          </button>
        </div>

      </div>
    </div>
  );
};