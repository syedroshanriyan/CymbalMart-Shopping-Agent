import React from 'react';
import { Sparkles, Calendar, Users, DollarSign, ShoppingBag, Store, CheckCircle2, Bot, Mic } from 'lucide-react';
import { PartyPlan } from '../types';

interface HeaderProps {
  activeTab: 'define' | 'review' | 'refine';
  setActiveTab: (tab: 'define' | 'review' | 'refine') => void;
  currentPlan: PartyPlan | null;
  itemCount: number;
  totalCost: number;
  onToggleAssistant?: () => void;
  isAssistantOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currentPlan,
  itemCount,
  totalCost,
  onToggleAssistant,
  isAssistantOpen,
}) => {
  return (
    <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-4 sm:px-8 shrink-0 z-20 shadow-xs">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-xs shadow-indigo-200">
          P
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold leading-none text-slate-900">PartyPlanner AI</h1>
            <span className="text-[10px] uppercase tracking-wider font-semibold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">CymbalMart</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Curated Event & Shopping Assistant</p>
        </div>
      </div>

      {/* Navigation Pills (CUJ Flow) */}
      <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
        <button
          id="nav-tab-define"
          onClick={() => setActiveTab('define')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'define'
              ? 'bg-white text-indigo-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold">1</span>
          Define Event
        </button>

        <button
          id="nav-tab-review"
          onClick={() => setActiveTab('review')}
          disabled={!currentPlan}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            !currentPlan
              ? 'opacity-40 cursor-not-allowed text-slate-400'
              : activeTab === 'review'
              ? 'bg-white text-indigo-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold">2</span>
          Review List
          {currentPlan && (
            <span className="ml-1 px-1.5 py-0.2 bg-indigo-100 text-indigo-700 rounded-full text-[10px]">
              {itemCount}
            </span>
          )}
        </button>

        <button
          id="nav-tab-refine"
          onClick={() => setActiveTab('refine')}
          disabled={!currentPlan}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            !currentPlan
              ? 'opacity-40 cursor-not-allowed text-slate-400'
              : activeTab === 'refine'
              ? 'bg-white text-indigo-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold">3</span>
          Refine & Checkout
        </button>
      </nav>

      {/* Right Controls: CymbalMart Assistant Button + Quick Cart */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* CymbalMart Assistant Button */}
        {onToggleAssistant && (
          <button
            id="btn-cymbalmart-assistant-header"
            onClick={onToggleAssistant}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
              isAssistantOpen
                ? 'bg-indigo-600 text-white ring-2 ring-indigo-400'
                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span className="hidden sm:inline">CymbalMart Assistant</span>
            <Mic className="w-3.5 h-3.5 text-indigo-500" />
          </button>
        )}

        {currentPlan ? (
          <div className="text-right hidden lg:block">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Current Event</p>
            <div className="flex items-center gap-2 justify-end">
              <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate max-w-[140px]">
                {currentPlan.theme || currentPlan.partyType || 'My Celebration'}
              </p>
              <span className="text-[11px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                {currentPlan.guestCount} guests
              </span>
            </div>
          </div>
        ) : (
          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500">
            <Store className="w-4 h-4 text-indigo-600" />
            <span>CymbalMart #104</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          </div>
        )}

        {/* Quick Cart Pill */}
        <button
          id="btn-header-cart"
          onClick={() => currentPlan && setActiveTab('review')}
          className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>${totalCost.toFixed(2)}</span>
          <span className="bg-slate-700 px-1.5 py-0.5 rounded-full text-[10px] text-slate-200">
            {itemCount}
          </span>
        </button>
      </div>
    </header>
  );
};
