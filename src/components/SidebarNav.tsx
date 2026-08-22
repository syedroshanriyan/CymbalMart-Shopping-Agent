import React from 'react';
import { PartyEvent } from '../types';
import { 
  ShoppingBag, 
  Calculator, 
  CheckSquare, 
  MessageSquareSparkles, 
  SlidersHorizontal, 
  Wine, 
  Layers,
  Sparkles,
  TrendingDown,
  AlertTriangle
} from 'lucide-react';

export type ActiveTab = 'shopping' | 'calculator' | 'timeline' | 'chat' | 'presets';

interface SidebarNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentEvent: PartyEvent;
  onUpdateEvent: (updated: Partial<PartyEvent>) => void;
  cartTotal: number;
  itemsCount: number;
  cartItemsCount: number;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  setActiveTab,
  currentEvent,
  onUpdateEvent,
  cartTotal,
  itemsCount,
  cartItemsCount
}) => {
  const budget = currentEvent.budget || 1000;
  const budgetRatio = Math.min(Math.round((cartTotal / budget) * 100), 100);
  const isOverBudget = cartTotal > budget;

  return (
    <aside className="w-64 border-r border-slate-200 bg-white p-5 flex flex-col gap-6 shrink-0 h-full overflow-y-auto">
      {/* Navigation section */}
      <nav className="flex flex-col gap-1.5">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-2">
          Planning Phases
        </p>
        
        <button
          id="nav-tab-shopping"
          onClick={() => setActiveTab('shopping')}
          className={`flex items-center justify-between p-2.5 rounded-lg text-sm font-medium transition-all text-left w-full cursor-pointer ${
            activeTab === 'shopping'
              ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${activeTab === 'shopping' ? 'bg-indigo-600 ring-2 ring-indigo-200' : 'bg-slate-300'}`} />
            <span className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-slate-400" />
              Shopping Lists
            </span>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-md bg-white/80 text-slate-500 border border-slate-200">
            {itemsCount}
          </span>
        </button>

        <button
          id="nav-tab-calculator"
          onClick={() => setActiveTab('calculator')}
          className={`flex items-center justify-between p-2.5 rounded-lg text-sm font-medium transition-all text-left w-full cursor-pointer ${
            activeTab === 'calculator'
              ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${activeTab === 'calculator' ? 'bg-indigo-600 ring-2 ring-indigo-200' : 'bg-slate-300'}`} />
            <span className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-slate-400" />
              Party Calculator
            </span>
          </div>
        </button>

        <button
          id="nav-tab-timeline"
          onClick={() => setActiveTab('timeline')}
          className={`flex items-center justify-between p-2.5 rounded-lg text-sm font-medium transition-all text-left w-full cursor-pointer ${
            activeTab === 'timeline'
              ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${activeTab === 'timeline' ? 'bg-indigo-600 ring-2 ring-indigo-200' : 'bg-slate-300'}`} />
            <span className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-slate-400" />
              Prep Timeline
            </span>
          </div>
        </button>

        <button
          id="nav-tab-chat"
          onClick={() => setActiveTab('chat')}
          className={`flex items-center justify-between p-2.5 rounded-lg text-sm font-medium transition-all text-left w-full cursor-pointer ${
            activeTab === 'chat'
              ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${activeTab === 'chat' ? 'bg-indigo-600 ring-2 ring-indigo-200' : 'bg-slate-300'}`} />
            <span className="flex items-center gap-2">
              <MessageSquareSparkles className="w-4 h-4 text-indigo-500" />
              Agent Assistant
            </span>
          </div>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
            AI
          </span>
        </button>
      </nav>

      {/* Quick Party Parameters adjustment */}
      <div className="border border-slate-200/80 rounded-xl p-3.5 bg-slate-50/70 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Quick Parameters
          </p>
          <span className="text-[10px] text-slate-400 font-medium">{currentEvent.eventType}</span>
        </div>

        {/* Guests slider */}
        <div>
          <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
            <span>Guests</span>
            <span className="font-bold text-indigo-600">{currentEvent.guestsCount} ppl</span>
          </div>
          <input
            id="quick-guests-slider"
            type="range"
            min="4"
            max="100"
            step="2"
            value={currentEvent.guestsCount}
            onChange={(e) => onUpdateEvent({ guestsCount: Number(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        {/* Duration slider */}
        <div>
          <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
            <span>Duration</span>
            <span className="font-bold text-indigo-600">{currentEvent.durationHours} hrs</span>
          </div>
          <input
            id="quick-duration-slider"
            type="range"
            min="1"
            max="8"
            step="0.5"
            value={currentEvent.durationHours}
            onChange={(e) => onUpdateEvent({ durationHours: Number(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        <div className="pt-1 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-200/60">
          <span>Theme:</span>
          <span className="font-medium text-slate-800 truncate max-w-[120px]">{currentEvent.theme}</span>
        </div>
      </div>

      {/* Sleek Budget Card (Matching exact HTML theme specification) */}
      <div className="mt-auto p-4 bg-slate-900 rounded-xl text-white shadow-md relative overflow-hidden">
        {isOverBudget && (
          <div className="absolute top-2 right-2 text-amber-400">
            <AlertTriangle className="w-4 h-4" />
          </div>
        )}
        <p className="text-xs text-slate-400 mb-1 font-medium">Budget Utilization</p>
        <div className="flex justify-between items-end mb-2">
          <span className="text-xl font-bold tracking-tight">${Math.round(cartTotal).toLocaleString()}</span>
          <span className="text-xs text-slate-400">of ${budget.toLocaleString()}</span>
        </div>
        <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-300 ${isOverBudget ? 'bg-amber-400' : 'bg-indigo-500'}`}
            style={{ width: `${budgetRatio}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
          <span>{cartItemsCount} items in bag</span>
          <span>{budgetRatio}% used</span>
        </div>
      </div>
    </aside>
  );
};
