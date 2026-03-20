import { useState, useEffect, FormEvent } from 'react';
import { 
  Campaign, AgentLog, CampaignStatus 
} from './types';
import { 
  generateStrategy, executeStep, generateAdImage, generateVideoAd, generateAdSchema,
  deployConversionAutomations, simulateWarRoomData, generateWorkflowNodes,
  generateLandingPage, generatePostMortem, tinkerCampaign
} from './services/geminiService';
import { 
  LayoutDashboard, Plus, LogOut, Loader2, CheckCircle2, AlertCircle, Play, Send, History, ShieldCheck, User as UserIcon, Beaker, Image as ImageIcon, Video, Calendar, Share2, DollarSign, Search,
  Globe, Users, BarChart3, Zap, Mail, Target, TrendingUp, ArrowUpRight, Newspaper, Info, Fingerprint, Cpu, Network, Mic, Activity, Settings, Save, FlaskConical, Lightbulb, RotateCcw, Crown,
  Brain, Palette, Rocket, LineChart, Layout, ChevronRight, ChevronDown, Menu, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import { Pricing } from './components/Pricing';
import { Auth } from './components/Auth';
import { apiFetch, getSocket, removeToken } from './services/api';
import { WorkflowTab } from './components/tabs/WorkflowTab';
import { WarRoomTab } from './components/tabs/WarRoomTab';
import { DashboardTab } from './components/tabs/DashboardTab';
import { StrategyTab } from './components/tabs/StrategyTab';
import { CreativeTab } from './components/tabs/CreativeTab';
import { VideoTab } from './components/tabs/VideoTab';
import { Onboarding } from './components/Onboarding';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

const NAVIGATION = [
  {
    category: 'Strategy & DNA',
    icon: Brain,
    items: [
      { id: 'dashboard', icon: Layout, label: 'Dashboard' },
      { id: 'strategy', icon: Target, label: 'Strategy' },
      { id: 'workflow', icon: Network, label: 'Workflow' }
    ]
  },
  {
    category: 'Creative Studio',
    icon: Palette,
    items: [
      { id: 'creative', icon: Beaker, label: 'Creative Lab' },
      { id: 'video', icon: Video, label: 'Video Gen' }
    ]
  },
  {
    category: 'Intelligence',
    icon: LineChart,
    items: [
      { id: 'warroom', icon: Activity, label: 'War Room' }
    ]
  }
];

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [isTrialExpired, setIsTrialExpired] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [newGoal, setNewGoal] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'strategy' | 'creative' | 'video' | 'warroom' | 'workflow'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [adSchema, setAdSchema] = useState<any>(null);
  const [budget, setBudget] = useState(2500);
  
  const [conversionData, setConversionData] = useState<any[]>([]);
  const [persona, setPersona] = useState<string>('data_analyst');
  const [workflow, setWorkflow] = useState<any[]>([]);
  const [warRoomData, setWarRoomData] = useState<any[]>([]);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [hasVeoKey, setHasVeoKey] = useState(false);
  const [postMortem, setPostMortem] = useState<any>(null);

  useEffect(() => {
    const checkVeoKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasVeoKey(hasKey);
      }
    };
    checkVeoKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasVeoKey(true);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (loading) setLoadingTimeout(true);
    }, 15000); // 15s timeout
    
    const checkAuth = async () => {
      try {
        const data = await apiFetch('/api/auth/me');
        setUser(data);
        setUserData(data);
        
        // Check trial expiration (14 days)
        if (data.email !== 'businesslyfe21@gmail.com' && !data.is_premium) {
          const signupDate = new Date(data.signup_date);
          const now = new Date();
          const diffTime = Math.abs(now.getTime() - signupDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays > 14) {
            setIsTrialExpired(true);
          }
        }
      } catch (error) {
        setUser(null);
        setUserData(null);
      } finally {
        setLoading(false);
        clearTimeout(timer);
      }
    };
    checkAuth();
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!user) return;

    const fetchCampaigns = async () => {
      try {
        const data = await apiFetch('/api/campaigns');
        setCampaigns(data);
      } catch (error) {
        console.error("Error fetching campaigns:", error);
      }
    };

    fetchCampaigns();

    const socket = getSocket();
    socket.on('campaign:created', (campaign: Campaign) => {
      setCampaigns(prev => [campaign, ...prev]);
    });

    socket.on('campaign:updated', (updated: Campaign) => {
      setCampaigns(prev => prev.map(c => c.id === updated.id ? updated : c));
      if (selectedCampaign?.id === updated.id) {
        setSelectedCampaign(updated);
      }
    });

    return () => {
      socket.off('campaign:created');
      socket.off('campaign:updated');
    };
  }, [user, selectedCampaign?.id]);

  useEffect(() => {
    if (!selectedCampaign) {
      setLogs([]);
      setGeneratedImage(null);
      setGeneratedVideo(null);
      setAdSchema(null);
      setConversionData([]);
      return;
    }
    
    // Load existing data from campaign object
    if (selectedCampaign.agentPersona) setPersona(selectedCampaign.agentPersona);
    if (selectedCampaign.workflowNodes) setWorkflow(JSON.parse(selectedCampaign.workflowNodes));

    const fetchLogs = async () => {
      try {
        const data = await apiFetch(`/api/campaigns/${selectedCampaign.id}/logs`);
        setLogs(data);
      } catch (error) {
        console.error("Error fetching logs:", error);
      }
    };

    fetchLogs();

    const socket = getSocket();
    socket.emit('join:campaign', selectedCampaign.id);
    
    socket.on('log:created', (log: AgentLog) => {
      if (log.campaignId === selectedCampaign.id) {
        setLogs(prev => [log, ...prev]);
      }
    });

    // Load post mortem if exists
    if (selectedCampaign.postMortem) {
      setPostMortem(JSON.parse(selectedCampaign.postMortem));
    } else {
      setPostMortem(null);
    }

    return () => {
      socket.off('log:created');
    };
  }, [selectedCampaign]);

  const handleLogin = async () => {
    alert("Google Login is temporarily disabled during backend migration. Please use email/password.");
  };

  const handleLogout = () => {
    removeToken();
    setUser(null);
    setUserData(null);
  };

  useEffect(() => {
    const checkOnboarding = () => {
      const hasOnboarded = localStorage.getItem('amms_onboarded');
      if (!hasOnboarded && user) {
        setIsOnboarding(true);
      }
    };
    checkOnboarding();
  }, [user]);

  const handleOnboardingComplete = async (goal: string) => {
    setIsOnboarding(false);
    localStorage.setItem('amms_onboarded', 'true');
    setNewGoal(goal);
    // Trigger campaign creation directly
    await createCampaign(goal);
  };

  const createCampaign = async (goalToUse?: string | FormEvent) => {
    let goal = newGoal;
    if (typeof goalToUse === 'string') {
      goal = goalToUse;
    } else if (goalToUse && 'preventDefault' in goalToUse) {
      goalToUse.preventDefault();
    }

    if (!user || !goal.trim()) return;

    setIsProcessing(true);
    try {
      const campaign = await apiFetch('/api/campaigns', {
        method: 'POST',
        body: JSON.stringify({ goal }),
      });

      const { plan, research, variants } = await generateStrategy(goal, campaign.id);
      
      await apiFetch(`/api/campaigns/${campaign.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'awaiting_approval',
          plan: JSON.stringify(plan),
          research,
          variants: JSON.stringify(variants)
        }),
      });

      setNewGoal('');
      setIsCreating(false);
      // Refresh campaigns to show the new one
      const updatedCampaigns = await apiFetch('/api/campaigns');
      setCampaigns(updatedCampaigns);
    } catch (error) {
      console.error("Error creating campaign:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const tinker = async (feedback?: string) => {
    if (!selectedCampaign) return;
    setIsProcessing(true);
    try {
      const iterations = await tinkerCampaign(selectedCampaign, feedback);
      // Update campaign with new iterations or just show them
      console.log("Tinkers:", iterations);
    } catch (error) {
      console.error("Error tinkering:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const runPostMortem = async () => {
    if (!selectedCampaign) return;
    setIsProcessing(true);
    try {
      const data = await generatePostMortem(selectedCampaign);
      setPostMortem(data);
      await apiFetch(`/api/campaigns/${selectedCampaign.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ postMortem: JSON.stringify(data) }),
      });
    } catch (error) {
      console.error("Error running post-mortem:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const approvePlan = async (campaign: Campaign) => {
    setIsProcessing(true);
    try {
      await apiFetch(`/api/campaigns/${campaign.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'executing' }),
      });

      const campaignDoc = campaigns.find(c => c.id === campaign.id) as any;
      const plan = JSON.parse(campaignDoc.plan || "[]");

      for (const step of plan) {
        await executeStep(step, campaign.id);
      }

      await apiFetch(`/api/campaigns/${campaign.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      });
    } catch (error) {
      console.error("Error executing plan:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const generateImage = async () => {
    if (!selectedCampaign) return;
    setIsProcessing(true);
    try {
      const url = await generateAdImage(selectedCampaign.goal, selectedCampaign.id);
      setGeneratedImage(url);
    } catch (error) {
      console.error("Error generating image:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const generateVideo = async () => {
    if (!selectedCampaign) return;
    setIsProcessing(true);
    try {
      const url = await generateVideoAd(selectedCampaign.goal, selectedCampaign.id);
      setGeneratedVideo(url);
    } catch (error) {
      console.error("Error generating video:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const exportSchema = async () => {
    if (!selectedCampaign) return;
    setIsProcessing(true);
    try {
      const variants = JSON.parse((selectedCampaign as any).variants || "{}");
      const schema = await generateAdSchema(selectedCampaign.goal, variants, selectedCampaign.id);
      setAdSchema(schema);
    } catch (error) {
      console.error("Error exporting schema:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const initializeWorkflow = async () => {
    if (!selectedCampaign) return;
    setIsProcessing(true);
    try {
      const nodes = await generateWorkflowNodes(selectedCampaign.goal, selectedCampaign.id);
      setWorkflow(nodes);
      await apiFetch(`/api/campaigns/${selectedCampaign.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ workflow_nodes: JSON.stringify(nodes) }),
      });
    } catch (error) {
      console.error("Error initializing workflow:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    let interval: any;
    if (selectedCampaign && activeTab === 'warroom') {
      interval = setInterval(async () => {
        const data = await simulateWarRoomData(selectedCampaign.id);
        setWarRoomData(prev => [...prev.slice(-19), data]);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [selectedCampaign, activeTab]);

  const updatePersona = async (newPersona: string) => {
    if (!selectedCampaign) return;
    setPersona(newPersona);
    try {
      await apiFetch(`/api/campaigns/${selectedCampaign.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ agent_persona: newPersona }),
      });
    } catch (error) {
      console.error("Error updating persona:", error);
    }
  };

  const schedulePost = async (platform: string) => {
    if (!selectedCampaign) return;
    setIsProcessing(true);
    try {
      await apiFetch('/api/schedules', {
        method: 'POST',
        body: JSON.stringify({
          campaignId: selectedCampaign.id,
          platform,
          status: 'pending',
        }),
      });
      alert(`Post scheduled for ${platform}!`);
    } catch (error) {
      console.error("Error scheduling post:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        {loadingTimeout && (
          <div className="text-zinc-500 text-sm animate-in fade-in slide-in-from-top-2">
            The server is taking longer than usual to respond. Please wait or check your connection.
          </div>
        )}
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  if (showPricing) {
    return <Pricing onBack={() => setShowPricing(false)} />;
  }

  if (isTrialExpired && !userData?.isPremium) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 text-center space-y-8">
        <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-3xl flex items-center justify-center">
          <AlertCircle className="w-10 h-10 text-red-500" />
        </div>
        <div className="space-y-2 max-w-md">
          <h1 className="text-4xl font-black tracking-tighter">Trial Expired</h1>
          <p className="text-zinc-500">Your 14-day trial of AMMS has concluded. To continue using premium agentic services, please upgrade your account.</p>
        </div>
        <div className="flex flex-col gap-4 w-full max-w-xs">
          <button 
            onClick={() => setShowPricing(true)}
            className="w-full py-4 bg-emerald-500 text-black font-bold rounded-2xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-2"
          >
            <Crown className="w-5 h-5" />
            Upgrade Now
          </button>
          <button 
            onClick={handleLogout}
            className="w-full py-4 bg-zinc-900 text-zinc-400 font-bold rounded-2xl hover:bg-zinc-800 transition-all"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-emerald-500/30 overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="h-full bg-black border-r border-zinc-800/50 flex flex-col z-50 relative"
      >
        {/* Sidebar Header */}
        <div className="p-6 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {isSidebarOpen ? (
              <motion.div 
                key="logo-full"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-3"
              >
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-black" />
                </div>
                <span className="font-bold tracking-tight text-xl">AMMS</span>
              </motion.div>
            ) : (
              <motion.div 
                key="logo-icon"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center mx-auto"
              >
                <ShieldCheck className="w-5 h-5 text-black" />
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-zinc-900 rounded-lg text-zinc-500 transition-colors"
          >
            {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Campaign Selector */}
        <div className="px-4 mb-6">
          <div className={cn(
            "bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden transition-all",
            !isSidebarOpen && "px-0"
          )}>
            {isSidebarOpen ? (
              <div className="p-3 space-y-3">
                <div className="flex items-center justify-between text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">
                  <span>Campaign</span>
                  <button onClick={() => setIsCreating(true)} className="text-emerald-500 hover:text-emerald-400">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <select 
                  value={selectedCampaign?.id || ''} 
                  onChange={(e) => setSelectedCampaign(campaigns.find(c => c.id === e.target.value) || null)}
                  className="w-full bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 transition-all text-zinc-300"
                >
                  <option value="" disabled>Select Campaign...</option>
                  {campaigns.map(c => (
                    <option key={c.id} value={c.id}>{c.goal}</option>
                  ))}
                </select>
              </div>
            ) : (
              <button 
                onClick={() => setIsCreating(true)}
                className="w-full p-4 flex justify-center text-emerald-500 hover:bg-zinc-900 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-4 space-y-8 py-4 scrollbar-hide">
          {NAVIGATION.map((group) => (
            <div key={group.category} className="space-y-2">
              {isSidebarOpen && (
                <div className="flex items-center gap-2 px-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                  <group.icon className="w-3 h-3" />
                  {group.category}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative",
                      activeTab === item.id 
                        ? "bg-emerald-500 text-black font-bold shadow-lg shadow-emerald-500/10" 
                        : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900"
                    )}
                  >
                    <item.icon className={cn("w-5 h-5 shrink-0", activeTab === item.id ? "text-black" : "group-hover:text-emerald-500 transition-colors")} />
                    {isSidebarOpen && <span className="text-sm truncate">{item.label}</span>}
                    {!isSidebarOpen && activeTab === item.id && (
                      <div className="absolute left-0 w-1 h-6 bg-emerald-500 rounded-r-full" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-zinc-800/50 space-y-2">
          {isSidebarOpen && (
            <button 
              onClick={() => setShowPricing(true)}
              className="w-full py-3 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Crown className="w-3 h-3" />
              Upgrade
            </button>
          )}
          <button 
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/5 transition-all",
              !isSidebarOpen && "justify-center"
            )}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {isSidebarOpen && <span className="text-sm font-bold">Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 border-b border-zinc-800/50 bg-black/50 backdrop-blur-md flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            {selectedCampaign ? (
              <div className="flex items-center gap-3">
                <StatusBadge status={selectedCampaign.status} />
                <h1 className="text-sm font-bold truncate max-w-[300px] text-zinc-300">{selectedCampaign.goal}</h1>
              </div>
            ) : (
              <div className="text-sm font-medium text-zinc-500">No campaign selected</div>
            )}
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-zinc-900 rounded-full border border-zinc-800">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">System Active</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5">
                <Cpu className="w-4 h-4 text-emerald-500" />
                <select 
                  value={persona} 
                  onChange={(e) => updatePersona(e.target.value)}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-wider outline-none text-zinc-400 cursor-pointer"
                >
                  <option value="growth_hacker">Growth Hacker</option>
                  <option value="brand_guardian">Brand Guardian</option>
                  <option value="data_analyst">Data Analyst</option>
                </select>
              </div>

              <button 
                onClick={() => setIsLiveActive(true)}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-black rounded-xl hover:bg-emerald-400 transition-all font-bold text-xs"
              >
                <Mic className="w-4 h-4" />
                Live Meeting
              </button>

              <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden">
                <UserIcon className="w-4 h-4 text-zinc-500" />
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
          <AnimatePresence mode="wait">
            {selectedCampaign ? (
              <motion.div 
                key={`${selectedCampaign.id}-${activeTab}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-6xl mx-auto"
              >
                {activeTab === 'dashboard' && (
                  <DashboardTab 
                    selectedCampaign={selectedCampaign} 
                    logs={logs} 
                    setIsCreating={setIsCreating}
                    setActiveTab={setActiveTab} 
                  />
                )}

                {activeTab === 'strategy' && (
                  <StrategyTab 
                    selectedCampaign={selectedCampaign} 
                    isProcessing={isProcessing} 
                    executeStep={(step) => approvePlan(selectedCampaign)} 
                    logs={logs} 
                  />
                )}

                {activeTab === 'workflow' && (
                  <WorkflowTab 
                    workflow={workflow} 
                    initializeWorkflow={initializeWorkflow} 
                    isProcessing={isProcessing} 
                  />
                )}

                {activeTab === 'warroom' && (
                  <WarRoomTab 
                    selectedCampaign={selectedCampaign} 
                    warRoomData={warRoomData} 
                    isLiveActive={isLiveActive} 
                    setIsLiveActive={setIsLiveActive} 
                    generatePostMortem={runPostMortem}
                    postMortem={postMortem}
                  />
                )}

                {activeTab === 'creative' && (
                  <CreativeTab 
                    selectedCampaign={selectedCampaign} 
                    isProcessing={isProcessing}
                    setIsProcessing={setIsProcessing}
                  />
                )}

                {activeTab === 'video' && (
                  <VideoTab 
                    selectedCampaign={selectedCampaign} 
                    isProcessing={isProcessing}
                    setIsProcessing={setIsProcessing}
                  />
                )}
              </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-center space-y-6"
            >
              <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center border border-zinc-800">
                <LayoutDashboard className="w-10 h-10 text-zinc-700" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold tracking-tight">Welcome to AMMS</h3>
                <p className="text-zinc-500 max-w-sm mx-auto">Select an existing campaign from the sidebar or initialize a new goal to begin your agentic marketing journey.</p>
              </div>
              <button 
                onClick={() => setIsCreating(true)}
                className="px-8 py-4 bg-emerald-500 text-black rounded-2xl font-bold hover:bg-emerald-400 transition-all flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Start New Campaign
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>

      {/* New Campaign Modal */}
      <AnimatePresence>
        {isLiveActive && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsLiveActive(false)} className="absolute inset-0 bg-black/90 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 p-12 rounded-[3rem] shadow-2xl text-center space-y-8">
              <div className="flex justify-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full animate-pulse" />
                  <div className="relative w-32 h-32 bg-black border-2 border-emerald-500/50 rounded-full flex items-center justify-center">
                    <Mic className="w-12 h-12 text-emerald-500 animate-bounce" />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter">Team Meeting in Progress</h2>
                <p className="text-zinc-500">You are speaking with your Lead Strategist and Creative Director.</p>
              </div>
              <div className="flex flex-col items-center gap-4">
                <div className="flex gap-1 h-8 items-center">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="w-1 bg-emerald-500 rounded-full animate-pulse" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
                <p className="text-xs font-mono text-emerald-500/60 uppercase tracking-widest">Live Audio Stream Active</p>
              </div>
              <button 
                onClick={() => setIsLiveActive(false)}
                className="px-8 py-4 bg-zinc-800 text-zinc-300 font-bold rounded-2xl hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/50 border border-transparent transition-all"
              >
                End Meeting
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isOnboarding && (
          <Onboarding 
            onComplete={handleOnboardingComplete} 
            onClose={() => setIsOnboarding(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isProcessing && !isCreating && !isLiveActive && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-4 max-w-sm text-center">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full animate-pulse" />
                <Brain className="w-12 h-12 text-emerald-500 relative animate-bounce" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold tracking-tight">AI Concierge at Work</h3>
                <p className="text-zinc-500 text-sm">Orchestrating agents, generating strategy, and initializing your marketing offensive...</p>
              </div>
              <div className="flex gap-1 h-4 items-end">
                {[...Array(3)].map((_, i) => (
                  <motion.div 
                    key={i} 
                    className="w-1.5 bg-emerald-500 rounded-full"
                    animate={{ height: [6, 16, 6] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCreating && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsCreating(false)} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-xl bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-2xl">
              <h2 className="text-2xl font-bold mb-6">Define Marketing Goal</h2>
              <form onSubmit={(e) => createCampaign(e)} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">High-Level Objective</label>
                  <textarea autoFocus value={newGoal} onChange={(e) => setNewGoal(e.target.value)} placeholder="e.g., Increase conversion for our SaaS by 15% this month through targeted email campaigns and LinkedIn ads." className="w-full h-32 bg-black border border-zinc-800 rounded-2xl p-4 text-zinc-100 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all resize-none" required />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setIsCreating(false)} className="flex-1 py-3 bg-zinc-800 text-zinc-300 font-bold rounded-xl hover:bg-zinc-700 transition-colors">Cancel</button>
                  <button id="create-campaign-btn" type="submit" disabled={isProcessing} className="flex-1 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                    {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : "Initialize Agents"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusBadge({ status }: { status: CampaignStatus }) {
  const styles = {
    planning: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    awaiting_approval: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    executing: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    completed: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  };

  const icons = {
    planning: <Loader2 className="w-3 h-3 animate-spin" />,
    awaiting_approval: <AlertCircle className="w-3 h-3" />,
    executing: <Play className="w-3 h-3 animate-pulse" />,
    completed: <CheckCircle2 className="w-3 h-3" />,
  };

  return (
    <div className={cn("px-2 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5", styles[status])}>
      {icons[status]}
      {status.replace('_', ' ')}
    </div>
  );
}
