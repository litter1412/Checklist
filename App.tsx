import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Search, Save, RotateCcw, Filter, Download, Smartphone, X, Loader2, CheckCircle2 } from 'lucide-react';
import { INITIAL_ITEMS } from './constants';
import { InventoryItem } from './types';
import InventoryItemRow from './components/InventoryItemRow';
import { ExportModal } from './components/ExportModal';
import { ImportModal } from './components/ImportModal';

const App: React.FC = () => {
  // Initialize state from localStorage or fall back to INITIAL_ITEMS
  // This ensures data persists across reloads
  const [items, setItems] = useState<InventoryItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('inventory_app_data');
        if (saved) {
          const parsedSavedItems = JSON.parse(saved) as InventoryItem[];
          // Create a map for O(1) lookup of saved counts
          const savedMap = new Map(parsedSavedItems.map(i => [i.id, i]));
          
          // Merge saved counts with current constant structure
          // This prevents issues if INITIAL_ITEMS definition changes in code updates
          return INITIAL_ITEMS.map(item => {
            const savedItem = savedMap.get(item.id);
            if (savedItem) {
              return {
                ...item,
                countWhole: savedItem.countWhole || '',
                countPartial: savedItem.countPartial || ''
              };
            }
            return item;
          });
        }
      } catch (error) {
        console.error("Failed to load local storage", error);
      }
    }
    return INITIAL_ITEMS;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | 'All'>('All');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-save to localStorage whenever items change
  useEffect(() => {
    // Save data immediately
    localStorage.setItem('inventory_app_data', JSON.stringify(items));
    
    // Show "Saved" status after a brief moment to let user see "Saving..."
    const timer = setTimeout(() => {
      setIsSaving(false);
    }, 800);
    
    return () => clearTimeout(timer);
  }, [items]);

  // Listen for PWA install prompt
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    });
  };

  // Derived categories
  const categories = useMemo(() => {
    const cats = Array.from(new Set(items.map(i => i.category || 'Other')));
    return ['All', ...cats];
  }, [items]);

  // Handlers
  const handleUpdateItem = useCallback((id: string, field: 'countWhole' | 'countPartial', value: string) => {
    setIsSaving(true); // Set saving state immediately upon interaction
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  }, []);

  const handleReset = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tất cả dữ liệu đã nhập?')) {
      setItems(INITIAL_ITEMS.map(i => ({ ...i, countWhole: '', countPartial: '' })));
      localStorage.removeItem('inventory_app_data');
    }
  };

  const handleImportData = (csvText: string) => {
    const lines = csvText.split(/\r?\n/);
    const updates = new Map<string, { whole: string, partial: string }>();

    let successCount = 0;

    lines.forEach(line => {
      if (!line.trim()) return;
      
      // Basic CSV parsing: handle quotes
      // Format: "Name",Whole,Unit,Partial,Unit
      
      const parts: string[] = [];
      let current = '';
      let inQuote = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuote = !inQuote;
        } else if (char === ',' && !inQuote) {
          parts.push(current);
          current = '';
        } else {
          current += char;
        }
      }
      parts.push(current);

      if (parts.length >= 4) {
        // Remove quotes from name if present
        const name = parts[0].trim().replace(/^"|"$/g, '');
        const whole = parts[1].trim();
        // parts[2] is Unit Whole
        const partial = parts[3].trim();
        // parts[4] is Unit Partial

        // Only add if there is actual data to import
        if ((whole !== '0' && whole !== '') || (partial !== '0' && partial !== '')) {
           updates.set(name.toLowerCase(), { whole, partial });
        }
      }
    });

    if (updates.size > 0) {
      setItems(prev => prev.map(item => {
        const update = updates.get(item.name.toLowerCase());
        if (update) {
          successCount++;
          return {
            ...item,
            countWhole: update.whole !== '0' ? update.whole : item.countWhole,
            countPartial: update.partial !== '0' ? update.partial : item.countPartial
          };
        }
        return item;
      }));
      alert(`Đã cập nhật thành công ${successCount} mặt hàng.`);
    } else {
      alert('Không tìm thấy dữ liệu phù hợp hoặc định dạng không đúng.');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    // Focus back to input after clearing
    searchInputRef.current?.focus();
  };

  // Filter logic
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, activeCategory]);

  const totalFilled = useMemo(() => {
    return items.filter(i => i.countWhole !== '' || i.countPartial !== '').length;
  }, [items]);

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header - Sticky with safe area padding for iOS */}
      <header className="flex-none bg-white shadow-sm z-20 relative pt-[env(safe-area-inset-top)]">
        <div className="px-4 pt-4 pb-3">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Kiểm Kho</h1>
              <div className="flex items-center gap-3 text-xs font-medium mt-1">
                <span className="text-slate-500">{new Date().toLocaleDateString('vi-VN')}</span>
                <span className="text-slate-300">|</span>
                <span className="text-slate-500">Đã nhập: <b className="text-primary">{totalFilled}</b></span>
                <span className="text-slate-300">|</span>
                <div className={`flex items-center gap-1 transition-all duration-300 ${isSaving ? 'text-amber-500' : 'text-green-600'}`}>
                    {isSaving ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
                    <span>{isSaving ? 'Đang lưu...' : 'Đã lưu'}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              {installPrompt && (
                <button 
                  onClick={handleInstallClick}
                  className="p-2 rounded-full bg-primary text-white hover:bg-sky-600 transition-colors shadow-sm"
                  aria-label="Install App"
                  title="Cài đặt ứng dụng"
                >
                  <Smartphone size={20} />
                </button>
              )}
              <button 
                onClick={() => setIsImportModalOpen(true)}
                className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-blue-50 hover:text-blue-500 transition-colors"
                aria-label="Import"
              >
                <Download size={20} />
              </button>
              <button 
                onClick={handleReset}
                className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-500 transition-colors"
                aria-label="Reset"
              >
                <RotateCcw size={20} />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Tìm tên nguyên liệu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-14 py-3 bg-slate-100 border-none rounded-xl text-base focus:ring-2 focus:ring-primary outline-none transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={handleClearSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-200 transition-colors active:bg-slate-300 touch-manipulation"
                aria-label="Clear search"
              >
                <X size={28} strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter - Horizontal Scroll */}
        <div className="flex overflow-x-auto no-scrollbar px-4 pb-3 gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setSearchQuery(''); // Clear search when switching categories
              }}
              className={`flex-none px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeCategory === cat 
                  ? 'bg-slate-800 text-white' 
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Main List Area */}
      <main className="flex-1 overflow-y-auto overscroll-contain z-0 pb-24 relative">
        <div className="divide-y divide-slate-100">
          {filteredItems.length > 0 ? (
            filteredItems.map(item => (
              <InventoryItemRow 
                key={item.id} 
                item={item} 
                onUpdate={handleUpdateItem} 
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Filter size={48} className="mb-4 opacity-20" />
              <p>Không tìm thấy sản phẩm nào</p>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Floating Action Button */}
      <div className="absolute bottom-6 right-6 z-30">
        <button
          onClick={() => setIsExportModalOpen(true)}
          className="flex items-center gap-2 px-6 py-4 bg-primary text-white rounded-full shadow-lg shadow-primary/30 hover:bg-sky-600 active:scale-95 transition-all font-bold text-lg"
        >
          <Save size={24} />
          <span>Hoàn tất ({totalFilled})</span>
        </button>
      </div>

      <ExportModal 
        isOpen={isExportModalOpen} 
        onClose={() => setIsExportModalOpen(false)} 
        items={items} 
      />

      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportData}
      />
    </div>
  );
};

export default App;