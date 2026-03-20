import React from 'react';
import { 
  LayoutDashboard, Plus, Loader2, CheckCircle2, AlertCircle, 
  Play, Send, History, ShieldCheck, User as UserIcon, 
  Beaker, Image as ImageIcon, Video, Calendar, Share2, 
  DollarSign, Search, Globe, Users, BarChart3, Zap, 
  TrendingUp, ArrowUpRight, Newspaper, Info, Fingerprint, 
  Cpu, Network, Activity, Settings, Save, FlaskConical, 
  Lightbulb, RotateCcw, Crown, Brain, Palette, Rocket, 
  LineChart, Layout, ChevronRight, ChevronDown, Menu, X 
} from 'lucide-react';
import { motion } from 'motion/react';
import { Campaign, AgentLog } from '../../types';

interface DashboardTabProps {
  selectedCampaign: Campaign | null;
  logs: AgentLog[];
  setIsCreating: (b: boolean) => void;
  setActiveTab: (tab: any) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({ 
  selectedCampaign, logs, setIsCreating, setActiveTab 
}) => {
  if (!selectedCampaign) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center space-y-8 p-12">
        <div className="relative">
          <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full animate-pulse" />
          <div className="relative p-8 bg-zinc-900 border border-zinc-800 rounded-[3rem] shadow-2xl">
            <Brain className="w-16 h-16 text-emerald-500" />
          </div>
        </div>
        <div className="space-y-4 max-w-md">
          <h1 className="text-4xl font-bold tracking-tight">Welcome to AMMS</h1>
          <p className="text-zinc-500 text-lg leading-relaxed">
            Your Agentic Marketing Management System is ready. Initialize a new goal to begin orchestrating your marketing offensive.
          </p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="px-8 py-4 bg-emerald-500 text-black rounded-2xl font-bold hover:bg-emerald-400 transition-all flex items-center gap-2 shadow-xl shadow-emerald-500/20"
        >
          <Plus className="w-5 h-5" />
          Start New Campaign
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-8 bg-zinc-900/30 border border-zinc-800/50 rounded-3xl space-y-2">
          <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Active Agents</div>
          <div className="text-3xl font-bold">4</div>
          <div className="text-xs text-emerald-500 font-bold flex items-center gap-1">
            <Activity className="w-3 h-3" />
            Operational
          </div>
        </div>
        <div className="p-8 bg-zinc-900/30 border border-zinc-800/50 rounded-3xl space-y-2">
          <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Execution Steps</div>
          <div className="text-3xl font-bold">12/24</div>
          <div className="text-xs text-blue-500 font-bold flex items-center gap-1">
            <Zap className="w-3 h-3" />
            In Progress
          </div>
        </div>
        <div className="p-8 bg-zinc-900/30 border border-zinc-800/50 rounded-3xl space-y-2">
          <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Predicted ROI</div>
          <div className="text-3xl font-bold">4.2x</div>
          <div className="text-xs text-purple-500 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Optimizing
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-900/30 border border-zinc-800/50 p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Campaign Research Overview</h2>
              <button onClick={() => setActiveTab('strategy')} className="text-sm text-emerald-500 font-bold hover:underline">View Full Strategy</button>
            </div>
            <div className="prose prose-invert max-w-none">
              <p className="text-zinc-400 leading-relaxed">
                {selectedCampaign.research || 'Researching industry trends and competitor patterns...'}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-900/30 border border-zinc-800/50 p-8 rounded-3xl space-y-6">
            <h2 className="text-xl font-bold">Quick Actions</h2>
            <div className="space-y-3">
              <button onClick={() => setActiveTab('strategy')} className="w-full px-6 py-4 bg-zinc-800 text-zinc-300 font-bold rounded-2xl hover:bg-zinc-700 transition-all flex items-center justify-between group">
                Review Strategy
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button onClick={() => setActiveTab('workflow')} className="w-full px-6 py-4 bg-zinc-800 text-zinc-300 font-bold rounded-2xl hover:bg-zinc-700 transition-all flex items-center justify-between group">
                Manage Workflow
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button onClick={() => setActiveTab('creative')} className="w-full px-6 py-4 bg-zinc-800 text-zinc-300 font-bold rounded-2xl hover:bg-zinc-700 transition-all flex items-center justify-between group">
                Creative Lab
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
