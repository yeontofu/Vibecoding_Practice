
import React from 'react';
import { AppMode } from '../types';

interface ModeSelectorProps {
  currentMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const modes = [
  { id: AppMode.Edit, label: 'Image Editor' },
  { id: AppMode.Analyze, label: 'Image Analyzer' },
  { id: AppMode.TimeTravel, label: 'Time-Travel Booth' },
];

const ModeSelector: React.FC<ModeSelectorProps> = ({ currentMode, onModeChange }) => {
  return (
    <div className="flex p-1 space-x-1 rounded-lg bg-slate-800">
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => onModeChange(mode.id)}
          className={`w-full rounded-md px-3 py-2 text-sm font-medium leading-5 transition-colors focus:outline-none focus:ring-2 ring-offset-2 ring-offset-slate-900 ring-white
            ${
              currentMode === mode.id
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }
          `}
        >
          {mode.label}
        </button>
      ))}
    </div>
  );
};

export default ModeSelector;
