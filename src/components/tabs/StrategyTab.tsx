import React from 'react';
import { 
  Target, Users, ShieldCheck, CheckCircle2, Loader2, 
  Play, Send, History, Info, ChevronRight, ChevronDown 
} from 'lucide-react';
import { motion } from 'motion/react';
import { Campaign, AgentLog } from '../../types';

interface StrategyTabProps {
  selectedCampaign: Campaign | null;
  logs: AgentLog[];
  isProcessing: boolean;
  executeStep: (step: string) => Promise<void>;
}

export const StrategyTab: React.FC<StrategyTabProps> = ({ 
  selectedCampaign, logs, isProcessing, executeStep 
}) => {
  if (!selectedCampaign) return null;

  const plan = JSON.parse(selectedCampaign.plan || "[]");

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-zinc-900/30 border border-zinc-800/50 p-8 rounded-3xl space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-bold">Campaign Strategy & Execution</h2>
            <p className="text-sm text-zinc-500">Your AI strategist has mapped out the following offensive.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              {plan.map((step: string, i: number) => (
                <div key={i} className="group p-6 bg-black border border-zinc-800 rounded-3xl hover:border-emerald-500/30 transition-all space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-500">
                        {i + 1}
                      </div>
                      <h3 className="font-bold">{step}</h3>
                    </div>
                    <button 
                      onClick={() => executeStep(step)}
                      disabled={isProcessing}
                      className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl hover:bg-emerald-500 hover:text-black transition-all disabled:opacity-50"
                    >
                      {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-black border border-zinc-800 rounded-3xl p-6 space-y-6">
              <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                <History className="w-4 h-4" />
                Agent Audit Trail
              </div>
              <div className="space-y-4 max-h-[400px] overflow-y-auto scrollbar-hide">
                {logs.map((log, i) => (
                  <div key={i} className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">{log.agentName}</div>
                      <div className="text-[8px] text-zinc-600">{new Date(log.timestamp).toLocaleTimeString()}</div>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">{log.thoughtProcess}</p>
                    {log.actionTaken && <p className="text-[10px] text-zinc-500 italic">{log.actionTaken}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
