import React, { useState } from 'react';
import { Settings } from '../types';
import { Settings as SettingsIcon, X, RotateCcw, Save, ShieldCheck, Download, Upload } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSaveSettings: (newSettings: Settings) => void;
  onResetSampleData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onResetSampleData,
}) => {
  const [defaultTarget, setDefaultTarget] = useState(settings.defaultTargetHours);
  const [meditationMins, setMeditationMins] = useState(settings.meditationTargetMins);
  const [userName, setUserName] = useState(settings.userName || '');

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveSettings({
      defaultTargetHours: Math.max(1, defaultTarget),
      meditationTargetMins: Math.max(1, meditationMins),
      userName,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-100 rounded-full bg-slate-800/60 hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Tracker & Goal Settings</h3>
            <p className="text-xs text-slate-400">Customize target goals and data storage</p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          {/* User Name */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Profile / Goal Tag</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Student, Alex, Focus Mode..."
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Default Daily Target Hours */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <label className="text-xs font-semibold text-slate-300 block">
                Default Daily Study Target
              </label>
              <span className="text-[11px] text-slate-400">
                Assigned automatically to newly viewed days
              </span>
            </div>
            <div className="flex items-center space-x-1.5">
              <input
                type="number"
                step="0.5"
                min="1"
                max="18"
                value={defaultTarget}
                onChange={(e) => setDefaultTarget(parseFloat(e.target.value) || 1)}
                className="w-16 bg-slate-900 border border-slate-700 text-slate-100 text-center font-mono font-bold text-sm py-1.5 rounded-xl focus:outline-none focus:border-emerald-500"
              />
              <span className="text-xs text-slate-400 font-mono">hrs/day</span>
            </div>
          </div>

          {/* Meditation Goal */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <label className="text-xs font-semibold text-slate-300 block">
                Meditation Goal Duration
              </label>
              <span className="text-[11px] text-slate-400">Daily mindfulness session length</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <input
                type="number"
                min="1"
                max="60"
                value={meditationMins}
                onChange={(e) => setMeditationMins(parseInt(e.target.value) || 10)}
                className="w-16 bg-slate-900 border border-slate-700 text-slate-100 text-center font-mono font-bold text-sm py-1.5 rounded-xl focus:outline-none focus:border-emerald-500"
              />
              <span className="text-xs text-slate-400 font-mono">mins/day</span>
            </div>
          </div>

          {/* Reset / Sample Data */}
          <div className="pt-2">
            <button
              onClick={() => {
                if (confirm('Reset tracker to initial sample week data?')) {
                  onResetSampleData();
                  onClose();
                }
              }}
              className="w-full py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-rose-300 border border-rose-500/30 rounded-2xl text-xs font-semibold flex items-center justify-center space-x-2 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset & Reload Sample Data</span>
            </button>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl flex items-center justify-center space-x-2 transition shadow-lg"
        >
          <Save className="w-5 h-5" />
          <span>Save Preference Changes</span>
        </button>
      </div>
    </div>
  );
};
