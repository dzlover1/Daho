import React from 'react';
import { 
  FileSpreadsheet, 
  Bot, 
  RotateCcw,
  ClipboardCheck,
  Scale
} from 'lucide-react';

interface NavbarProps {
  currentWeek: number;
  onWeekChange: (week: number) => void;
  onOpenAICoach: () => void;
  onOpenCheckIn: () => void;
  onExportExcel: () => void;
  onResetData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentWeek,
  onWeekChange,
  onOpenAICoach,
  onOpenCheckIn,
  onExportExcel,
  onResetData,
}) => {
  return (
    <header className="bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between shrink-0 border-b-4 border-teal-500 shadow-lg sticky top-0 z-40 gap-3">
      {/* Brand & Identity */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center font-bold text-xl text-slate-950 shadow-md">
          B
        </div>
        <div>
          <h1 className="text-base sm:text-lg font-bold leading-none tracking-tight uppercase text-white flex items-center gap-2">
            Amway Body Transformation
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] mt-1">
            Leader's Control Center • Phase 0{currentWeek === 0 ? 1 : Math.ceil(currentWeek / 2)} • Week {currentWeek}
          </p>
        </div>
      </div>

      {/* Center / Right Controls & Live Badge */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Timeline Selector */}
        <div className="flex items-center bg-slate-800/90 rounded-lg px-2.5 py-1 border border-slate-700 text-xs">
          <span className="text-[10px] text-slate-400 uppercase font-semibold mr-2">Phase:</span>
          <select
            value={currentWeek}
            onChange={(e) => onWeekChange(Number(e.target.value))}
            className="bg-slate-900 text-xs font-mono font-bold text-teal-400 rounded px-2 py-0.5 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
          >
            <option value={0}>Day 0 — Baseline</option>
            <option value={1}>Week 1 — Habit Build</option>
            <option value={2}>Week 2 — Habit Lock</option>
            <option value={3}>Week 3 — Momentum</option>
            <option value={4}>Week 4 — Mid-Challenge (Active)</option>
            <option value={5}>Week 5 — Push Phase</option>
            <option value={6}>Week 6 — Deep Burn</option>
            <option value={7}>Week 7 — Final Push</option>
            <option value={8}>Week 8 — Finals & Awards</option>
          </select>
        </div>

        {/* Live Status Pill */}
        <div className="hidden lg:flex items-center gap-1.5 bg-slate-800 rounded-full px-3 py-1 text-xs font-semibold text-slate-200 border border-slate-700">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span>LIVE</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Participant Check-In */}
          <button
            onClick={onOpenCheckIn}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold shadow-sm transition active:scale-95 cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-slate-950" />
            <span>Check-In</span>
          </button>

          {/* AI Coach */}
          <button
            onClick={onOpenAICoach}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 text-xs font-semibold shadow-sm transition active:scale-95 cursor-pointer"
          >
            <Bot className="w-4 h-4 text-teal-400" />
            <span className="hidden sm:inline">AI InBody Coach</span>
            <span className="sm:hidden">AI Coach</span>
          </button>

          {/* Export Excel / Google Sheets */}
          <button
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition cursor-pointer"
            title="Download full 8-tab workbook (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-teal-400" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>

          {/* Reset Demo Data */}
          <button
            onClick={onResetData}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 transition cursor-pointer"
            title="Reset to Challenge Defaults"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
