import React, { useState } from 'react';
import { X, Plus, Sparkles, Tag, ShoppingCart } from 'lucide-react';
import { PartyItem } from '../types';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItem: (item: PartyItem) => void;
}

const COMMON_CYMBALMART_ADDITIONS = [
  { name: 'Cymbal Select Artisanal Guacamole & Chips Duo', category: 'Food & Refreshments', brand: 'Cymbal Fresh', unitPrice: 8.99, unit: 'pack' },
  { name: 'Cymbal Sparkling Seltzer 24-Can Variety Pack', category: 'Drinks & Beverages', brand: 'Cymbal Sparkling', unitPrice: 13.49, unit: 'case (24ct)' },
  { name: 'Cymbal Eco 100% Bamboo Cutlery Set (50-piece)', category: 'Tableware & Decor', brand: 'Cymbal Eco', unitPrice: 9.99, unit: 'box' },
  { name: 'Cymbal Party Premium Solo Ice Cooler Bag', category: 'Essentials & Ice', brand: 'Cymbal Party', unitPrice: 7.49, unit: 'cooler' },
  { name: 'Cymbal Sweet Bakery Assorted Glazed Doughnut Holes', category: 'Food & Refreshments', brand: 'Cymbal Bakery', unitPrice: 6.99, unit: 'tub (36ct)' },
  { name: 'Cymbal Glow Sticks & Photo Booth Props Kit', category: 'Entertainment & Favors', brand: 'Cymbal Celebrations', unitPrice: 12.99, unit: 'kit' },
];

export const AddItemModal: React.FC<AddItemModalProps> = ({
  isOpen,
  onClose,
  onAddItem,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PartyItem['category']>('Food & Refreshments');
  const [brand, setBrand] = useState('Cymbal Select');
  const [unitPrice, setUnitPrice] = useState<number>(9.99);
  const [quantity, setQuantity] = useState<number>(1);
  const [unit, setUnit] = useState('pack');
  const [description, setDescription] = useState('Special addition requested for the party.');
  const [isEssential, setIsEssential] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: PartyItem = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category,
      brand: brand.trim() || 'CymbalMart',
      unitPrice: Number(unitPrice) || 0,
      quantity: Number(quantity) || 1,
      unit: unit.trim() || 'item',
      estimatedTotal: +(Number(unitPrice) * Number(quantity)).toFixed(2),
      description: description.trim() || 'Custom item added by host.',
      tags: ['Custom Addition'],
      isEssential,
      sku: `CYM-CUST-${Math.floor(1000 + Math.random() * 9000)}`,
    };

    onAddItem(newItem);
    onClose();
  };

  const handleQuickAdd = (preset: typeof COMMON_CYMBALMART_ADDITIONS[0]) => {
    setName(preset.name);
    setCategory(preset.category as any);
    setBrand(preset.brand);
    setUnitPrice(preset.unitPrice);
    setUnit(preset.unit);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-5 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Add Item to Shopping List</h3>
              <p className="text-xs text-slate-500">CymbalMart catalog item or custom specialty</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Add Suggestions */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Popular CymbalMart Add-ons
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {COMMON_CYMBALMART_ADDITIONS.map((c, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleQuickAdd(c)}
                className="text-[11px] px-2.5 py-1 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 rounded-lg transition-colors text-left"
              >
                + {c.name.split(' ')[2] || c.name} (${c.unitPrice})
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Item Product Name
            </label>
            <input
              id="input-add-item-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cymbal Fresh Artisanal Salsa Trio"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                id="input-add-item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="Food & Refreshments">Food & Refreshments</option>
                <option value="Drinks & Beverages">Drinks & Beverages</option>
                <option value="Tableware & Decor">Tableware & Decor</option>
                <option value="Essentials & Ice">Essentials & Ice</option>
                <option value="Entertainment & Favors">Entertainment & Favors</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Store Brand / Line
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Cymbal Select"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Unit Price ($)
              </label>
              <input
                id="input-add-item-price"
                type="number"
                step="0.01"
                min="0"
                required
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Quantity
              </label>
              <input
                id="input-add-item-qty"
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Unit Pack
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="pack, box, tray"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="chk-essential"
              checked={isEssential}
              onChange={(e) => setIsEssential(e.target.checked)}
              className="accent-indigo-600 rounded w-4 h-4"
            />
            <label htmlFor="chk-essential" className="text-xs font-medium text-slate-700">
              Mark as essential must-have for this party
            </label>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
            >
              Cancel
            </button>
            <button
              id="btn-confirm-add-item"
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs"
            >
              Add to Shopping List (${(unitPrice * quantity).toFixed(2)})
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
