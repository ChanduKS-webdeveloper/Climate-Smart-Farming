import React from 'react';

const EMOJI_OPTIONS = [
  { id: 'cow', label: 'Cow', symbol: '🐄' },
  { id: 'tractor', label: 'Tractor', symbol: '🚜' },
  { id: 'crop', label: 'Crop', symbol: '🌾' },
  { id: 'bird', label: 'Bird', symbol: '🐦' },
  { id: 'tree', label: 'Tree', symbol: '🌳' },
  { id: 'sun', label: 'Sun', symbol: '☀️' },
  { id: 'plant', label: 'Plant', symbol: '🪴' },
];

export const EMOJI_OPTIONS_LIST = EMOJI_OPTIONS;

function EmojiPatternSelector({
  title,
  pattern,
  onChange,
  disabled,
  helper,
}) {
  const handleClick = (id) => {
    if (disabled) return;
    if (pattern.length >= 4) return;
    onChange([...pattern, id]);
  };

  const handleClear = () => {
    if (disabled) return;
    onChange([]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-700">{title}</p>
          <p className="text-xs text-gray-500">Step 1 → Step 2 → Step 3 → Step 4</p>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="text-xs px-3 py-1 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-50"
        >
          Clear Pattern
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {EMOJI_OPTIONS.map((e) => {
          const position = pattern.indexOf(e.id);
          const isSelected = position !== -1;
          return (
            <button
              key={e.id}
              type="button"
              disabled={disabled || (!isSelected && pattern.length >= 4)}
              onClick={() => handleClick(e.id)}
              className={`flex flex-col items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-2xl border text-2xl transition-all select-none
                ${isSelected ? 'bg-green-100 border-green-500 shadow-inner' : 'bg-white border-gray-200 hover:border-green-400 hover:shadow'}
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <span className="text-3xl mb-1">{e.symbol}</span>
              <span className="text-[10px] font-medium text-gray-700 uppercase tracking-wide">
                {e.label}
                {isSelected && <span className="ml-1 text-[9px] text-green-700">#{position + 1}</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center flex-wrap gap-2 mt-1">
        <span className="text-xs font-medium text-gray-600">Selected:</span>
        {pattern.length === 0 && (
          <span className="text-xs text-gray-400">No emojis chosen yet.</span>
        )}
        {pattern.map((id, idx) => {
          const found = EMOJI_OPTIONS.find((e) => e.id === id);
          if (!found) return null;
          return (
            <span
              key={`${id}-${idx}`}
              className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium"
            >
              <span className="mr-1 text-sm">{found.symbol}</span>
              <span>{idx + 1}</span>
            </span>
          );
        })}
      </div>

      {helper && <p className="text-[11px] text-gray-500">{helper}</p>}
    </div>
  );
}

export default EmojiPatternSelector;
