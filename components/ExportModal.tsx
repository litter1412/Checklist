import React from 'react';
import { InventoryItem } from '../types';
import { X, Copy, Check, FileJson, FileText } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  items: InventoryItem[];
}

export const ExportModal: React.FC<Props> = ({ isOpen, onClose, items }) => {
  const [copied, setCopied] = React.useState(false);
  const [format, setFormat] = React.useState<'csv' | 'json'>('csv');

  if (!isOpen) return null;

  const filledItems = items.filter(i => i.countWhole !== '' || i.countPartial !== '');

  const generateContent = () => {
    if (format === 'json') {
      return JSON.stringify(
        filledItems.map(({ id, name, unitWhole, unitPartial, countWhole, countPartial }) => ({
          name,
          countWhole: countWhole || 0,
          unitWhole,
          countPartial: countPartial || 0,
          unitPartial
        })),
        null,
        2
      );
    } else {
      const headers = "Tên hàng,Số lượng tồn nguyên,Đơn vị nguyên,Số lượng tồn lẻ,Đơn vị lẻ\n";
      const rows = filledItems.map(i => 
        `"${i.name}",${i.countWhole || 0},${i.unitWhole},${i.countPartial || 0},${i.unitPartial}`
      ).join("\n");
      return headers + rows;
    }
  };

  const content = generateContent();

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col animate-in fade-in zoom-in duration-200">
        
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Xuất Dữ Liệu</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4 flex-1 overflow-hidden flex flex-col">
          <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setFormat('csv')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${format === 'csv' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <FileText size={16} /> Excel / CSV
            </button>
            <button 
              onClick={() => setFormat('json')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${format === 'json' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <FileJson size={16} /> JSON
            </button>
          </div>

          <div className="relative flex-1 border rounded-lg bg-slate-50 overflow-hidden">
            <textarea 
              readOnly
              value={content}
              className="w-full h-full p-3 text-xs font-mono text-slate-600 bg-transparent resize-none focus:outline-none"
            />
          </div>
          
          <div className="text-xs text-center text-slate-400">
            Đã nhập: <span className="font-bold text-slate-700">{filledItems.length}</span> mặt hàng
          </div>
        </div>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleCopy}
            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white transition-all shadow-lg shadow-primary/20 ${copied ? 'bg-green-500' : 'bg-primary active:scale-[0.98]'}`}
          >
            {copied ? <Check size={20} /> : <Copy size={20} />}
            {copied ? 'Đã Sao Chép!' : 'Sao Chép Kết Quả'}
          </button>
        </div>

      </div>
    </div>
  );
};