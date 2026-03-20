import React from 'react';
import { motion } from 'motion/react';
import { Check, Zap, Shield, Crown, Star, ArrowRight } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { apiFetch } from '../services/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PricingTierProps {
  key?: any;
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  icon: any;
  highlight?: boolean;
  cta: string;
  onSelect: () => void;
  priceValue: number;
}

const PricingTier = ({ name, price, period, description, features, icon: Icon, highlight, cta, onSelect, priceValue }: PricingTierProps) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className={cn(
      "relative p-8 rounded-[40px] border transition-all duration-500 flex flex-col h-full",
      highlight 
        ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_50px_-12px_rgba(16,185,129,0.2)]" 
        : "bg-zinc-900/30 border-zinc-800/50 hover:border-zinc-700"
    )}
  >
    {highlight && (
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-500 text-black text-[10px] font-black uppercase tracking-widest rounded-full">
        Most Popular
      </div>
    )}
    
    <div className="space-y-6 flex-1">
      <div className="flex items-center gap-4">
        <div className={cn(
          "p-3 rounded-2xl",
          highlight ? "bg-emerald-500 text-black" : "bg-zinc-800 text-zinc-400"
        )}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold tracking-tight">{name}</h3>
          <p className="text-xs text-zinc-500 font-medium">{description}</p>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-black tracking-tighter">{price}</span>
          {period && <span className="text-zinc-500 text-sm font-medium">/{period}</span>}
        </div>
      </div>

      <ul className="space-y-4">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-zinc-400">
            <Check className="w-4 h-4 mt-0.5 text-emerald-500 shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
    </div>

    <button 
      onClick={onSelect}
      className={cn(
        "mt-8 w-full py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 group",
        highlight 
          ? "bg-emerald-500 text-black hover:bg-emerald-400" 
          : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
      )}
    >
      {cta}
      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
    </button>
  </motion.div>
);

export const Pricing = ({ onBack }: { onBack: () => void }) => {
  const handlePayment = async (tier: any) => {
    if (tier.price === "Free") {
      alert("You are already on the basic/trial tier.");
      return;
    }

    const paypalUrl = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=okubuotu1@gmail.com&item_name=AMMS%20${tier.name}%20Subscription&amount=${tier.priceValue}&currency_code=USD`;
    
    // Open PayPal in new tab
    window.open(paypalUrl, '_blank');

    // For demo purposes, we'll offer a "Confirm Payment" button after they return
    const confirmed = window.confirm(`[DEMO MODE] Did you complete the payment of ${tier.price} via PayPal to okubuotu1@gmail.com? Clicking OK will activate your premium features.`);
    
    if (confirmed) {
      try {
        await apiFetch('/api/user/premium', {
          method: 'POST',
          body: JSON.stringify({
            isPremium: true,
            plan: tier.name
          }),
        });
        alert("Success! Your premium features are now active. Please refresh the page.");
        onBack();
      } catch (error) {
        console.error("Error updating subscription:", error);
        alert("Failed to update subscription. Please contact support.");
      }
    }
  };

  const tiers = [
    {
      name: "Basic",
      price: "Free",
      priceValue: 0,
      description: "For individual marketers starting out.",
      icon: Shield,
      features: [
        "1 Active Campaign Goal",
        "Basic Industry Research",
        "Standard Ad Copy Generation",
        "Single-Channel Scheduling",
        "Community Support"
      ],
      cta: "Get Started Free"
    },
    {
      name: "Trial",
      price: "Free",
      priceValue: 0,
      period: "14 Days",
      description: "Experience the full power of AMMS.",
      icon: Zap,
      features: [
        "Unlimited Active Campaigns",
        "Full Multimodal Asset Lab",
        "Veo Video Generation (3/mo)",
        "Optimization Lab Access",
        "Priority Agent Orchestration"
      ],
      cta: "Start 14-Day Trial"
    },
    {
      name: "Premium",
      price: "$79.99",
      priceValue: 79.99,
      period: "month",
      description: "For high-growth marketing teams.",
      icon: Crown,
      highlight: true,
      features: [
        "Everything in Trial",
        "Unlimited Veo Generations",
        "Advanced ROI Automations",
        "White-Label Funnel Architect",
        "24/7 Dedicated Agent Support",
        "Custom Brand DNA Vaults"
      ],
      cta: "Pay with PayPal"
    },
    {
      name: "Pro",
      price: "$799",
      priceValue: 799,
      period: "year",
      description: "Enterprise-grade agentic marketing.",
      icon: Star,
      features: [
        "Everything in Premium",
        "Save 15% Annually",
        "Custom Agent Personas",
        "API Access for Integrations",
        "Multi-User Collaboration",
        "Quarterly Strategic Audits"
      ],
      cta: "Pay with PayPal"
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white p-8 md:p-20 space-y-16">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="space-y-4 max-w-2xl">
            <button 
              onClick={onBack}
              className="text-emerald-500 text-xs font-bold uppercase tracking-widest hover:text-emerald-400 transition-colors flex items-center gap-2 mb-4"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              Back to Dashboard
            </button>
            <h1 className="text-6xl font-black tracking-tighter leading-none">
              Invest in <span className="text-emerald-500">Agentic</span> Growth.
            </h1>
            <p className="text-xl text-zinc-500">
              Choose the tier that fuels your marketing engine. Scale your goals with the world's most advanced agentic management system.
            </p>
          </div>
          
          <div className="flex items-center gap-8 p-6 bg-zinc-900/30 border border-zinc-800 rounded-3xl">
            <div className="text-center">
              <div className="text-2xl font-bold">99.9%</div>
              <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Uptime</div>
            </div>
            <div className="w-px h-8 bg-zinc-800" />
            <div className="text-center">
              <div className="text-2xl font-bold">24/7</div>
              <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Agent Support</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {tiers.map((tier, i) => (
            <PricingTier 
              key={i} 
              name={tier.name}
              price={tier.price}
              period={tier.period}
              description={tier.description}
              features={tier.features}
              icon={tier.icon}
              highlight={tier.highlight}
              cta={tier.cta}
              priceValue={tier.priceValue}
              onSelect={() => handlePayment(tier)} 
            />
          ))}
        </div>

        <div className="mt-20 p-12 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Need a custom enterprise solution?</h2>
            <p className="text-zinc-400">We offer tailored agentic workflows for global organizations.</p>
          </div>
          <button className="px-8 py-4 bg-white text-black font-bold rounded-2xl hover:bg-zinc-200 transition-colors whitespace-nowrap">
            Contact Sales
          </button>
        </div>
      </div>
    </div>
  );
};
