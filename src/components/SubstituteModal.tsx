import React, { useState, useEffect } from 'react';
import { X, ArrowRightLeft, Sparkles, Check, DollarSign, Leaf, Tag } from 'lucide-react';
import { PartyItem } from '../types';

interface SubstituteModalProps {
  item: PartyItem | null;
  isOpen: boolean;
  onClose: () => void;
  onApplySwap: (originalItem: PartyItem, substitute: {
    name: string;
    brand: string;
    unitPrice: number;
    unit: string;
    savingsOrBenefit: string;
    sku?: string;
  }) => void;
}

export const SubstituteModal: React.FC<SubstituteModalProps> = ({
  item,
  isOpen,
  onClose,
  onApplySwap,
}) => {
  const [substitutes, setSubstitutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedReason, setSelectedReason] = useState<'cheaper' | 'eco_friendly' | 'dietary'>('cheaper');

  useEffect(() => {
    if (!isOpen || !item) return;

    const fetchSubstitutes = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/suggest-substitutes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ item, reason: selectedReason }),
        });
        const data = await res.json();
        if (data.substitutes && data.substitutes.length > 0) {
          setSubstitutes(data.substitutes);
        } else {
          // Default fallbacks
          setSubstitutes([
            {
              name: `Cymbal Everyday Value ${item.name.replace(/Cymbal [A-Za-z]+ /, '')}`,
              brand: 'Cymbal Value',
              unitPrice: +(item.unitPrice * 0.78).toFixed(2),
              unit: item.unit,
              savingsOrBenefit: `Saves $${(item.unitPrice * 0.22 * item.quantity).toFixed(2)} with store-brand value`,
              sku: 'CYM-VAL-09',
            },
            {
              name: `Cymbal Eco Organic ${item.name.replace(/Cymbal [A-Za-z]+ /, '')}`,
              brand: 'Cymbal Eco',
              unitPrice: +(item.unitPrice * 1.1).toFixed(2),
              unit: item.unit,
              savingsOrBenefit: '100% Certified Organic & Biodegradable',
              sku: 'CYM-ECO-12',
            },
          ]);
        }
      } catch (err) {
        console.error('Error fetching substitutes:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubstitutes();
  }, [isOpen, item, selectedReason]);

  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Find Store Substitutes</h3>
              <p className="text-xs text-slate-500">CymbalMart catalog alternatives</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Item Card */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Current Item</span>
            <h4 className="text-sm font-semibold text-slate-900">{item.name}</h4>
            <p className="text-xs text-slate-500">{item.brand} • Qty: {item.quantity} {item.unit}</p>
          </div>
          <div className="text-right">
            <span className="text-sm font-bold text-slate-900">${(item.unitPrice * item.quantity).toFixed(2)}</span>
            <p className="text-[11px] text-slate-500">${item.unitPrice.toFixed(2)} / {item.unit}</p>
          </div>
        </div>

        {/* Reason Filter Buttons */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Optimization Goal
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setSelectedReason('cheaper')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                selectedReason === 'cheaper'
                  ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              Budget Saver
            </button>
            <button
              onClick={() => setSelectedReason('eco_friendly')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                selectedReason === 'eco_friendly'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Leaf className="w-3.5 h-3.5" />
              Eco-Friendly
            </button>
            <button
              onClick={() => setSelectedReason('dietary')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                selectedReason === 'dietary'
                  ? 'bg-amber-50 border-amber-500 text-amber-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              Dietary Safe
            </button>
          </div>
        </div>

        {/* Alternatives List */}
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
              <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Searching CymbalMart product inventory...</span>
            </div>
          ) : substitutes.length === 0 ? (
            <p className="text-center py-6 text-xs text-slate-500">No direct substitutes found for this category.</p>
          ) : (
            substitutes.map((sub, idx) => {
              const newTotal = (sub.unitPrice * item.quantity).toFixed(2);
              const priceDiff = (sub.unitPrice * item.quantity) - (item.unitPrice * item.quantity);
              return (
                <div
                  key={idx}
                  className="p-3 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{sub.name}</span>
                    </div>
                    <p className="text-xs text-indigo-600 font-medium">{sub.savingsOrBenefit || `${sub.brand}`}</p>
                    <span className="text-[11px] text-slate-400">
                      ${sub.unitPrice.toFixed(2)} / {sub.unit || item.unit}
                    </span>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900">${newTotal}</span>
                      {priceDiff < 0 && (
                        <p className="text-[11px] text-emerald-600 font-bold">
                          -${Math.abs(priceDiff).toFixed(2)}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        onApplySwap(item, sub);
                        onClose();
                      }}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" />
                      Swap Item
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
