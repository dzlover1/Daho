import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  X, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Check, 
  Loader2,
  TrendingDown,
  TrendingUp,
  Dumbbell,
  Apple
} from 'lucide-react';
import { Participant, ParticipantScoreSummary, InBodyRecord } from '../../types';

interface AICoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  participants: Participant[];
  summaries: ParticipantScoreSummary[];
  inBodyRecords: InBodyRecord[];
  initialParticipantId?: string;
}

export const AICoachModal: React.FC<AICoachModalProps> = ({
  isOpen,
  onClose,
  participants,
  summaries,
  inBodyRecords,
  initialParticipantId,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialParticipantId || participants[0]?.id || 'AM001'
  );
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [customQuestion, setCustomQuestion] = useState('');

  useEffect(() => {
    if (initialParticipantId) {
      setSelectedId(initialParticipantId);
    } else if (participants.length > 0 && !participants.some(p => p.id === selectedId)) {
      setSelectedId(participants[0].id);
    }
  }, [initialParticipantId, participants, selectedId]);

  const participant = participants.find((p) => p.id === selectedId) || participants[0];
  const summary = summaries.find((s) => s.participantId === (participant?.id || selectedId));

  const fetchAICoachAdvice = async (customPrompt?: string) => {
    if (!participant || !summary) return;
    setLoading(true);
    setAdvice('');

    try {
      const response = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participant: {
            ...participant,
            currentWeight: summary.currentWeight,
            currentBodyFat: summary.currentBodyFat,
            currentMuscle: summary.currentMuscle,
            currentVisceralFat: summary.currentVisceralFat,
          },
          history: inBodyRecords.filter(r => r.participantId === selectedId).sort((a, b) => a.week - b.week),
          currentWeek: Math.max(...inBodyRecords.map(r => r.week), 0),
          question: customPrompt || customQuestion,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate AI advice');
      }

      const data = await response.json();
      setAdvice(data.analysis || data.advice || 'No advice received.');
    } catch (err: any) {
      setAdvice(
        `Unable to reach AI Coach at this moment: ${err.message}. Please check your network or GEMINI_API_KEY.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!advice) return;
    navigator.clipboard.writeText(advice);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-teal-500 text-slate-950 shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                Gemini InBody Dial AI Coach
                <span className="text-[10px] bg-teal-50 text-teal-700 font-bold px-2 py-0.5 rounded border border-teal-200 uppercase tracking-wider">
                  Smart Bio-Metrics
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Personalized body composition diagnostics and Nutrilite/BodyKey protocol recommendations.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Participant Selector & InBody Metrics Snapshot */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Select Challenger:</span>
              <select
                value={selectedId}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  setAdvice('');
                }}
                className="bg-white text-xs font-bold text-teal-700 rounded-lg px-3 py-1.5 border border-slate-200 focus:outline-none cursor-pointer shadow-xs"
              >
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} - {p.name} ({p.goal})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => fetchAICoachAdvice()}
              disabled={loading}
              className="px-3.5 py-1.5 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer shadow-xs active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-950" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                  <span>Analyze InBody Scan</span>
                </>
              )}
            </button>
          </div>

          {summary && (
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Δ Weight</span>
                <span className="font-bold text-slate-900">
                  {summary.deltaWeight > 0 ? `+${summary.deltaWeight}` : summary.deltaWeight} kg
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Δ Body Fat</span>
                <span className="font-bold text-rose-600">{summary.deltaBodyFat}%</span>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Δ Muscle (SMM)</span>
                <span className="font-bold text-teal-700">
                  {summary.deltaMuscle > 0 ? `+${summary.deltaMuscle}` : summary.deltaMuscle} kg
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Visceral Fat</span>
                <span className="font-bold text-amber-700">
                  Lvl {summary.currentVisceralFat} ({summary.deltaVisceralFat > 0 ? `+${summary.deltaVisceralFat}` : summary.deltaVisceralFat})
                </span>
              </div>
            </div>
          )}
        </div>

        {/* AI Output Content Box */}
        <div className="flex-1 overflow-y-auto bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 leading-relaxed font-sans space-y-2">
          {loading ? (
            <div className="h-48 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
              <p>Analyzing InBody Dial bio-impedance metrics and crafting customized coaching strategy...</p>
            </div>
          ) : advice ? (
            <div className="whitespace-pre-line select-text font-sans text-slate-800">
              {advice}
            </div>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-center gap-2 text-slate-500">
              <Bot className="w-8 h-8 text-teal-600/60" />
              <p className="font-bold text-slate-800">Ready to provide InBody coaching insights.</p>
              <p className="text-[11px] max-w-sm text-slate-500">
                Click "Analyze InBody Scan" to get scientific feedback on skeletal muscle retention, visceral fat reduction, and nutrition tweaks.
              </p>
            </div>
          )}
        </div>

        {/* Optional Custom Question & Action Bar */}
        <div className="space-y-2 flex-shrink-0 pt-2 border-t border-slate-100">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ask AI Coach a specific question (e.g. How to prevent muscle loss while cutting?)..."
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customQuestion.trim()) {
                  fetchAICoachAdvice(customQuestion);
                }
              }}
              className="flex-1 bg-white text-xs text-slate-900 rounded-lg px-3 py-2 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-xs"
            />
            <button
              onClick={() => fetchAICoachAdvice(customQuestion)}
              disabled={loading || !customQuestion.trim()}
              className="px-3.5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg text-xs font-bold disabled:opacity-50 transition cursor-pointer shadow-xs active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Powered by Gemini 2.5 Flash</span>
            {advice && (
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-slate-700 hover:text-slate-950 font-medium transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-teal-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Coach Notes' : 'Copy Advice'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
