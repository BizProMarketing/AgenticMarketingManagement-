import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Target, Fingerprint, Rocket, ChevronRight, 
  ChevronLeft, X, Brain, Zap, ShieldCheck 
} from 'lucide-react';

interface OnboardingProps {
  onComplete: (goal: string) => void;
  onClose: () => void;
}

const STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to AMMS',
    description: 'Your Agentic Marketing Management System. I am your AI Concierge, here to help you orchestrate your marketing growth.',
    icon: Brain,
    color: 'emerald'
  },
  {
    id: 'goal',
    title: 'Define Your North Star',
    description: 'What is the primary objective for your next marketing offensive? Be as specific as possible.',
    icon: Target,
    color: 'blue'
  },
  {
    id: 'dna',
    title: 'Brand DNA Alignment',
    description: 'How should your AI agents represent your brand? Professional, edgy, or perhaps data-driven?',
    icon: Fingerprint,
    color: 'purple'
  },
  {
    id: 'launch',
    title: 'Ready for Ignition',
    description: 'Your agents are standing by. We will now initialize the strategy, creative, and distribution engines.',
    icon: Rocket,
    color: 'emerald'
  }
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [goal, setGoal] = useState('');
  const [dna, setDna] = useState('Professional & Authoritative');

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete(goal);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const step = STEPS[currentStep];
  const Icon = step.icon;

  const colorClasses = {
    emerald: 'bg-emerald-500/10 text-emerald-500',
    blue: 'bg-blue-500/10 text-blue-500',
    purple: 'bg-purple-500/10 text-purple-500'
  }[step.color as 'emerald' | 'blue' | 'purple'] || 'bg-zinc-500/10 text-zinc-500';

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }} 
        onClick={onClose}
        className="absolute inset-0 bg-black/90 backdrop-blur-2xl cursor-pointer" 
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }} 
        animate={{ opacity: 1, scale: 1, y: 0 }} 
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-[3rem] shadow-2xl overflow-hidden z-10"
      >
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-zinc-800">
          <motion.div 
            className="h-full bg-emerald-500"
            initial={{ width: '0%' }}
            animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        </div>

        <div className="p-12 space-y-8">
          <div className="flex justify-between items-start">
            <div className={`p-4 rounded-3xl ${colorClasses} relative group`}>
              <Icon className="w-8 h-8" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-zinc-900 animate-pulse" />
            </div>
            <div className="flex flex-col items-end gap-1">
              <button onClick={onClose} className="p-2 text-zinc-500 hover:text-zinc-300 transition-colors">
                <X className="w-6 h-6" />
              </button>
              <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Step {currentStep + 1} of {STEPS.length}</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 text-emerald-500">
                <Brain className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">AI Concierge Active</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight">{step.title}</h2>
              <p className="text-lg text-zinc-400 leading-relaxed min-h-[4rem]">{step.description}</p>

              {step.id === 'goal' && (
                <div className="pt-4">
                  <textarea 
                    autoFocus
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g., Launch a high-ticket coaching funnel for SaaS founders..."
                    className="w-full h-32 bg-black border border-zinc-800 rounded-2xl p-4 text-zinc-100 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all outline-none resize-none"
                  />
                </div>
              )}

              {step.id === 'dna' && (
                <div className="grid grid-cols-2 gap-4 pt-4">
                  {['Professional', 'Disruptive', 'Data-Driven', 'Empathetic'].map((style) => (
                    <button
                      key={style}
                      onClick={() => setDna(style)}
                      className={`p-4 rounded-2xl border transition-all text-left space-y-1 ${
                        dna === style ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500' : 'bg-black border-zinc-800 text-zinc-500 hover:border-zinc-700'
                      }`}
                    >
                      <div className="font-bold">{style}</div>
                      <div className="text-[10px] opacity-60 uppercase tracking-widest">Brand Voice</div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between pt-8">
            <button 
              onClick={handleBack}
              disabled={currentStep === 0}
              className="flex items-center gap-2 text-zinc-500 hover:text-zinc-300 disabled:opacity-0 transition-all font-bold"
            >
              <ChevronLeft className="w-5 h-5" />
              Back
            </button>
            
            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              disabled={step.id === 'goal' && !goal}
              className="px-8 py-4 bg-emerald-500 text-black rounded-2xl font-bold hover:bg-emerald-400 active:scale-95 transition-all flex items-center gap-2 shadow-xl shadow-emerald-500/20 disabled:opacity-50"
            >
              {currentStep === STEPS.length - 1 ? 'Initialize System' : 'Continue'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Decorative background */}
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full" />
      </motion.div>
    </div>
  );
};
