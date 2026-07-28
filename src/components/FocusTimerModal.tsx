import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Check, X, Timer, Flame, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDateIso: string;
  onAddLoggedHours: (dateIso: string, hoursToAdd: number) => void;
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  isOpen,
  onClose,
  selectedDateIso,
  onAddLoggedHours,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [presetMins, setPresetMins] = useState<number | null>(null);

  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  if (!isOpen) return null;

  const handleStartPause = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setSeconds(0);
    setPresetMins(null);
  };

  const setTimerPreset = (mins: number) => {
    setIsActive(false);
    setSeconds(mins * 60);
    setPresetMins(mins);
  };

  const hoursToLog = Math.max(0.1, Math.round((seconds / 3600) * 10) / 10);

  const handleLogSession = () => {
    if (seconds <= 0) return;
    setIsActive(false);

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      console.error(e);
    }

    onAddLoggedHours(selectedDateIso, hoursToLog);
    onClose();
    setSeconds(0);
  };

  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    const pad = (num: number) => String(num).padStart(2, '0');
    if (hrs > 0) {
      return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    }
    return `${pad(mins)}:${pad(secs)}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-slate-100 overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-100 rounded-full bg-slate-800/60 hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Live Focus Session</h3>
            <p className="text-xs text-slate-400">
              Target Date: <strong className="text-emerald-400">{selectedDateIso}</strong>
            </p>
          </div>
        </div>

        {/* Presets */}
        <div className="flex justify-center space-x-2 mb-6">
          {[25, 45, 60, 90].map((m) => (
            <button
              key={m}
              onClick={() => setTimerPreset(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition border ${
                presetMins === m
                  ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                  : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        {/* Big Digital Timer Display */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl py-8 px-4 text-center mb-6 shadow-inner relative">
          <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-amber-400 drop-shadow">
            {formatTime(seconds)}
          </div>
          <div className="mt-2 text-xs text-slate-400 flex items-center justify-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Logged output: <strong className="text-slate-200">{hoursToLog} hrs</strong></span>
          </div>
        </div>

        {/* Play / Pause / Reset Controls */}
        <div className="flex items-center justify-center space-x-4 mb-6">
          <button
            onClick={handleReset}
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl transition"
            title="Reset timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={handleStartPause}
            className={`flex-1 py-3.5 px-6 rounded-2xl font-bold flex items-center justify-center space-x-2 transition shadow-lg ${
              isActive
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {isActive ? (
              <>
                <Pause className="w-5 h-5 fill-current" />
                <span>Pause Session</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>{seconds > 0 ? 'Resume' : 'Start Timer'}</span>
              </>
            )}
          </button>
        </div>

        {/* Log Session Button */}
        <button
          onClick={handleLogSession}
          disabled={seconds <= 0}
          className="w-full py-3 bg-gradient-to-r from-amber-500 to-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-black rounded-xl flex items-center justify-center space-x-2 transition shadow-md"
        >
          <Check className="w-5 h-5 stroke-[3]" />
          <span>Add +{hoursToLog} hrs to {selectedDateIso}</span>
        </button>
      </div>
    </div>
  );
};
