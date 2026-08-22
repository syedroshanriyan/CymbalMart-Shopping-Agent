import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  ArrowRightLeft,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Filter,
  Search,
  ArrowRight,
  TrendingDown,
  Info,
  ShieldCheck,
  Star,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { PartyPlan, PartyItem } from '../types';
import { SubstituteModal } from './SubstituteModal';
import { AddItemModal } from './AddItemModal';

interface ReviewListViewProps {
  plan: PartyPlan;
  onUpdateItems: (items: PartyItem[]) => void;
  onProceedToRefine: () => void;
  onAutoRebalance: () => void;
}

const CATEGORIES = [
  'All Items',
  'Food & Refreshments',
  'Drinks & Beverages',
  'Tableware & Decor',
  'Essentials & Ice',
  'Entertainment & Favors',
] as const;

export const ReviewListView: React.FC<ReviewListViewProps> = ({
  plan,
  onUpdateItems,
  onProceedToRefine,
  onAutoRebalance,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Items');
  const [searchQuery, setSearchQuery] = useState('');
  const [substituteTargetItem, setSubstituteTargetItem] = useState<PartyItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const totalCalculated = plan.items.reduce((sum, item) => sum + item.estimatedTotal, 0);
  const targetBudget = plan.budgetBreakdown.targetBudget || plan.budget || 250;
  const budgetDiff = totalCalculated - targetBudget;
  const budgetPercent = Math.min(100, Math.round((totalCalculated / targetBudget) * 100));
  const isOverBudget = totalCalculated > targetBudget * 1.02;

  // Change quantity
  const handleQuantityChange = (id: string, newQty: number) => {
    if (newQty <= 0) {
      handleDeleteItem(id);
      return;
    }
    const updated = plan.items.map((item) => {
      if (item.id === id) {
        const est = +(item.unitPrice * newQty).toFixed(2);
        return { ...item, quantity: newQty, estimatedTotal: est };
      }
      return item;
    });
    onUpdateItems(updated);
  };

  // Delete item
  const handleDeleteItem = (id: string) => {
    const updated = plan.items.filter((item) => item.id !== id);
    onUpdateItems(updated);
  };

  // Toggle essential
  const handleToggleEssential = (id: string) => {
    const updated = plan.items.map((item) => {
      if (item.id === id) {
        return { ...item, isEssential: !item.isEssential };
      }
      return item;
    });
    onUpdateItems(updated);
  };

  // Handle substitute apply
  const handleApplySubstitute = (
    originalItem: PartyItem,
    substitute: { name: string; brand: string; unitPrice: number; unit: string; sku?: string }
  ) => {
    const updated = plan.items.map((item) => {
      if (item.id === originalItem.id) {
        const est = +(substitute.unitPrice * item.quantity).toFixed(2);
        return {
          ...item,
          name: substitute.name,
          brand: substitute.brand,
          unitPrice: substitute.unitPrice,
          unit: substitute.unit || item.unit,
          estimatedTotal: est,
          sku: substitute.sku || item.sku,
          tags: [...item.tags, 'Substituted'],
        };
      }
      return item;
    });
    onUpdateItems(updated);
  };

  // Handle add item
  const handleAddItem = (newItem: PartyItem) => {
    onUpdateItems([...plan.items, newItem]);
  };

  // Filter items
  const filteredItems = plan.items.filter((item) => {
    const matchesCat = selectedCategory === 'All Items' || item.category === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold tracking-wide uppercase mb-1">
              <span>Step 2 of 3: Review List & Align Budget</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Curated CymbalMart Shopping List
            </h2>
            <p className="text-xs text-slate-500">
              {plan.theme || plan.partyType} • {plan.guestCount} Guests{plan.eventDate ? ` • ${plan.eventDate}` : ''} • {plan.items.length} Curated Items
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-add-item-modal"
              onClick={() => setIsAddModalOpen(true)}
              className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Item</span>
            </button>
            <button
              id="btn-proceed-refine-top"
              onClick={onProceedToRefine}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <span>Refine with AI & Checkout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Budget Utilization & Analysis Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          {/* Main Budget Card */}
          <div className="lg:col-span-2 bg-slate-900 text-white rounded-2xl p-6 shadow-md relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Budget Utilization Tracker
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-white">
                    ${totalCalculated.toFixed(2)}
                  </span>
                  <span className="text-sm text-slate-400 font-medium">
                    of ${targetBudget.toFixed(2)} target
                  </span>
                </div>
              </div>

              {/* Status Badge */}
              <div>
                {isOverBudget ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-full text-xs font-bold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    +${budgetDiff.toFixed(2)} Over Budget
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-xs font-bold">
                    <CheckCircle className="w-3.5 h-3.5" />
                    On Track ({budgetPercent}%)
                  </span>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5 my-4">
              <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isOverBudget
                      ? 'bg-rose-500'
                      : budgetPercent > 90
                      ? 'bg-amber-400'
                      : 'bg-indigo-500'
                  }`}
                  style={{ width: `${Math.min(100, (totalCalculated / targetBudget) * 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                <span>$0</span>
                <span>Target: ${targetBudget}</span>
                <span>{budgetPercent}% Utilized</span>
              </div>
            </div>

            {/* Sub-breakdowns & Auto-Rebalance */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs">
              <div className="flex items-center gap-4 text-slate-300">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase block">Per Guest</span>
                  <span className="font-bold text-white">${(totalCalculated / (plan.guestCount || 1)).toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase block">Food & Drinks</span>
                  <span className="font-bold text-white">
                    ${plan.items.filter(i => i.category.includes('Food') || i.category.includes('Drinks')).reduce((s, i) => s + i.estimatedTotal, 0).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase block">Decor & Essentials</span>
                  <span className="font-bold text-white">
                    ${plan.items.filter(i => !i.category.includes('Food') && !i.category.includes('Drinks')).reduce((s, i) => s + i.estimatedTotal, 0).toFixed(2)}
                  </span>
                </div>
              </div>

              {isOverBudget && (
                <button
                  id="btn-auto-rebalance"
                  onClick={onAutoRebalance}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Auto-Align to Budget
                </button>
              )}
            </div>
          </div>

          {/* Quick Host Insights */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  CymbalMart Portion Estimates
                </h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Portions are matched to <strong>{plan.guestCount} guests</strong> over <strong>{plan.durationHours} hours</strong>.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-slate-400 text-[10px] uppercase block font-semibold">Drink Ratio</span>
                <span className="font-bold text-slate-800">~3.5 cans / person</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="text-slate-400 text-[10px] uppercase block font-semibold">Tableware</span>
                <span className="font-bold text-slate-800">1.5x buffer count</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                In Stock at Store #104
              </span>
              <span className="font-semibold text-indigo-600">Free Next-Hour Pickup</span>
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const count = cat === 'All Items'
                ? plan.items.length
                : plan.items.filter((i) => i.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    selectedCategory === cat ? 'bg-indigo-800 text-white' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative shrink-0 md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items or brand..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        {/* Item Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-2xl p-5 border transition-all shadow-xs flex flex-col justify-between gap-4 ${
                item.isEssential
                  ? 'border-indigo-200 ring-1 ring-indigo-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="space-y-2">
                {/* Brand & Category badges */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                      {item.brand}
                    </span>
                    <span className="text-[10px] font-medium text-slate-500">
                      {item.category}
                    </span>
                    {item.sku && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        {item.sku}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleToggleEssential(item.id)}
                    title={item.isEssential ? 'Essential must-have item' : 'Mark as essential'}
                    className={`p-1 rounded-lg transition-colors cursor-pointer ${
                      item.isEssential ? 'text-amber-500 bg-amber-50' : 'text-slate-300 hover:text-slate-500'
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                </div>

                {/* Title & Description */}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 leading-snug">
                    {item.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {item.description}
                  </p>
                </div>

                {/* Dietary & Tag Pills */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.dietaryFlags?.map((flag, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-semibold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md"
                    >
                      {flag}
                    </span>
                  ))}
                  {item.tags?.map((tag, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-1.5 py-0.5 bg-slate-50 text-slate-600 rounded-md border border-slate-100"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Price & Action Row */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                {/* Stepper Quantity */}
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <button
                    onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                    className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 text-xs font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-2.5 py-1 text-xs font-bold text-slate-900 bg-white">
                    {item.quantity} {item.unit}
                  </span>
                  <button
                    onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                    className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {/* Price Calculation */}
                <div className="text-right">
                  <span className="text-base font-extrabold text-slate-900">
                    ${item.estimatedTotal.toFixed(2)}
                  </span>
                  <p className="text-[10px] text-slate-400">
                    ${item.unitPrice.toFixed(2)} / {item.unit}
                  </p>
                </div>

                {/* Swap / Delete Actions */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSubstituteTargetItem(item)}
                    title="Find cheaper or eco substitute"
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl border border-indigo-100 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline text-[11px]">Swap</span>
                  </button>
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    title="Remove item"
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA Bar */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h4 className="text-sm font-bold text-slate-900">Ready to adjust constraints and finalize?</h4>
            <p className="text-xs text-slate-500">
              Ask the shopping agent to cut budget, add mocktails, or swap dietary options, then place your delivery order.
            </p>
          </div>

          <button
            id="btn-proceed-refine-bottom"
            onClick={onProceedToRefine}
            className="w-full sm:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-200 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Proceed to Step 3: Refine & Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Substitute Modal */}
      <SubstituteModal
        item={substituteTargetItem}
        isOpen={!!substituteTargetItem}
        onClose={() => setSubstituteTargetItem(null)}
        onApplySwap={handleApplySubstitute}
      />

      {/* Add Item Modal */}
      <AddItemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddItem={handleAddItem}
      />
    </div>
  );
};
