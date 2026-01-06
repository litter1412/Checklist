import React, { memo } from 'react';
import { InventoryItem } from '../types';
import { Plus, Minus } from 'lucide-react';

interface Props {
  item: InventoryItem;
  onUpdate: (id: string, field: 'countWhole' | 'countPartial', value: string) => void;
}

// Memoized to prevent re-rendering the entire list when one item changes
const InventoryItemRow: React.FC<Props> = memo(({ item, onUpdate }) => {
  
  // Function to safely calculate math expressions
  const calculateValue = (value: string): string => {
    if (!value) return '';
    try {
      // 1. Replace comma with dot for Vietnamese number format support
      // 2. Remove any characters that aren't numbers or math operators
      const safeExpression = value.replace(/,/g, '.').replace(/[^0-9+\-*/().]/g, '');
      
      // If it looks like just a number (no operators), return it normalized
      if (/^[\d.]+$/.test(safeExpression)) return value;

      // Evaluate the math expression safely
      // eslint-disable-next-line no-new-func
      const result = new Function('return ' + safeExpression)();
      
      // Check if result is a valid number
      if (typeof result === 'number' && isFinite(result)) {
        // Round to max 2 decimals to avoid floating point errors
        return String(Math.round(result * 100) / 100);
      }
    } catch (error) {
      // If calculation fails (incomplete expression like "5+"), keep original value
      return value;
    }
    return value;
  };

  const handleChange = (field: 'countWhole' | 'countPartial', e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Allow numbers, math operators (+ - * /), parenthesis, dots, and commas
    if (val === '' || /^[0-9+\-*/().,\s]*$/.test(val)) {
      onUpdate(item.id, field, val);
    }
  };

  const handleBlur = (field: 'countWhole' | 'countPartial') => {
    const currentValue = field === 'countWhole' ? item.countWhole : item.countPartial;
    const calculated = calculateValue(currentValue);
    
    // Only update if the value actually changed (e.g. "5+5" -> "10")
    if (calculated !== currentValue) {
      onUpdate(item.id, field, calculated);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur(); // Trigger blur to calculate
    }
  };

  const handleOperatorClick = (field: 'countWhole' | 'countPartial', operator: '+' | '-', e: React.MouseEvent) => {
    // Prevent the input from losing focus if possible, or just append
    e.preventDefault();
    const currentVal = field === 'countWhole' ? item.countWhole : item.countPartial;
    onUpdate(item.id, field, currentVal + operator);
  };

  const isFilled = item.countWhole !== '' || item.countPartial !== '';

  return (
    <div className={`p-4 bg-white border-b border-slate-100 last:border-0 transition-colors ${isFilled ? 'bg-blue-50/30' : ''}`}>
      <div className="mb-2">
        <h3 className="text-base font-medium text-slate-800 leading-tight">{item.name}</h3>
      </div>
      
      <div className="flex gap-3">
        {/* Whole Unit Input */}
        <div className="flex-1 relative">
          <label className="absolute -top-2 left-2 px-1 bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider z-10">
            {item.unitWhole ? `${item.unitWhole} (Nguyên)` : 'Tồn Nguyên'}
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={item.countWhole}
            onChange={(e) => handleChange('countWhole', e)}
            onBlur={() => handleBlur('countWhole')}
            onKeyDown={handleKeyDown}
            placeholder="0"
            className={`w-full h-12 pl-3 pr-20 text-lg font-semibold text-slate-900 bg-slate-50 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all ${item.countWhole ? 'border-primary/50 bg-white' : 'border-slate-200'}`}
          />
          {/* Helper Buttons */}
          <div className="absolute right-1 top-1 bottom-1 flex gap-0.5 z-10">
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => handleOperatorClick('countWhole', '-', e)}
              className="w-9 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors active:bg-slate-200"
              tabIndex={-1}
              aria-label="Subtract"
            >
              <Minus size={18} strokeWidth={3} />
            </button>
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => handleOperatorClick('countWhole', '+', e)}
              className="w-9 flex items-center justify-center text-primary/60 hover:text-primary hover:bg-slate-100 rounded-md transition-colors active:bg-slate-200"
              tabIndex={-1}
              aria-label="Add"
            >
              <Plus size={18} strokeWidth={3} />
            </button>
          </div>
        </div>

        {/* Partial Unit Input */}
        <div className="flex-1 relative">
          <label className="absolute -top-2 left-2 px-1 bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider z-10">
             {item.unitPartial ? `${item.unitPartial} (Lẻ)` : 'Tồn Lẻ'}
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={item.countPartial}
            onChange={(e) => handleChange('countPartial', e)}
            onBlur={() => handleBlur('countPartial')}
            onKeyDown={handleKeyDown}
            placeholder="0"
            className={`w-full h-12 pl-3 pr-20 text-lg font-semibold text-slate-900 bg-slate-50 border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent outline-none transition-all ${item.countPartial ? 'border-accent/50 bg-white' : 'border-slate-200'}`}
          />
          {/* Helper Buttons */}
          <div className="absolute right-1 top-1 bottom-1 flex gap-0.5 z-10">
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => handleOperatorClick('countPartial', '-', e)}
              className="w-9 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors active:bg-slate-200"
              tabIndex={-1}
              aria-label="Subtract"
            >
              <Minus size={18} strokeWidth={3} />
            </button>
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => handleOperatorClick('countPartial', '+', e)}
              className="w-9 flex items-center justify-center text-accent/60 hover:text-accent hover:bg-slate-100 rounded-md transition-colors active:bg-slate-200"
              tabIndex={-1}
              aria-label="Add"
            >
              <Plus size={18} strokeWidth={3} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

InventoryItemRow.displayName = 'InventoryItemRow';

export default InventoryItemRow;