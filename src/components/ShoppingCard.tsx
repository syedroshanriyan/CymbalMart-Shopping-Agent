import React from 'react';
import { ShoppingItem } from '../types';
import { IMAGE_MAP } from '../data/presets';
import { Plus, Minus, Check, ShoppingBag, ExternalLink, Sparkles, Store } from 'lucide-react';

interface ShoppingCardProps {
  item: ShoppingItem;
  onAddToCart: (item: ShoppingItem) => void;
  onRemoveFromCart: (itemId: string) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  isInCart: boolean;
}

export const ShoppingCard: React.FC<ShoppingCardProps> = ({
  item,
  onAddToCart,
  onRemoveFromCart,
  onUpdateQuantity,
  isInCart,
}) => {
  const imageUrl = item.customImage || (item.imageUrlKey && IMAGE_MAP[item.imageUrlKey]) || IMAGE_MAP['default'];

  // Generate a quick store search query url
  const getStoreSearchUrl = (itemName: string, store: string) => {
    const encoded = encodeURIComponent(itemName);
    if (store.toLowerCase().includes('amazon')) {
      return `https://www.amazon.com/s?k=${encoded}`;
    }
    if (store.toLowerCase().includes('target')) {
      return `https://www.target.com/s?searchTerm=${encoded}`;
    }
    if (store.toLowerCase().includes('costco')) {
      return `https://www.costco.com/CatalogSearch?dept=All&keyword=${encoded}`;
    }
    return `https://www.google.com/search?q=${encodeURIComponent(itemName + ' ' + store)}`;
  };

  const isRentalOrService = item.category === 'Decor & Ambiance' && item.name.toLowerCase().includes('table');

  return (
    <div 
      id={`shopping-item-card-${item.id}`}
      className={`bg-white p-4 rounded-xl shadow-xs border transition-all duration-200 flex flex-col gap-3 hover:shadow-md ${
        isInCart ? 'border-indigo-300 ring-1 ring-indigo-200' : 'border-slate-100 hover:border-slate-200'
      }`}
    >
      {/* Product Image with Category Pill Overlay */}
      <div className="aspect-video bg-slate-100 rounded-lg relative overflow-hidden group">
        <img
          src={imageUrl}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-2 left-2 flex gap-1">
          <span className="bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-medium px-2 py-0.5 rounded-md shadow-xs">
            {item.category}
          </span>
          {item.priority === 'essential' && (
            <span className="bg-indigo-600/90 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-md shadow-xs">
              Essential
            </span>
          )}
        </div>
        
        {/* Recommended store tag */}
        <a
          href={getStoreSearchUrl(item.name, item.recommendedStore)}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2 right-2 flex items-center gap-1 bg-white/90 backdrop-blur-xs hover:bg-white text-slate-700 text-[10px] font-medium px-2 py-0.5 rounded-md shadow-xs transition-colors"
          title={`Find on ${item.recommendedStore}`}
        >
          <Store className="w-2.5 h-2.5 text-indigo-600" />
          <span>{item.recommendedStore}</span>
          <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
        </a>
      </div>

      {/* Product Information */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2">
            <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-1">{item.name}</h3>
            <span className="text-indigo-600 font-bold text-sm shrink-0">
              ${(item.estimatedUnitPrice * (item.quantity || 1)).toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {item.notes || `Calculated quantity: ${item.quantity} ${item.unit}.`}
          </p>
        </div>

        {/* Quantity Controls & Details */}
        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
          <span className="text-[11px] text-slate-400">
            ${item.estimatedUnitPrice.toFixed(2)} / {item.unit}
          </span>
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg p-0.5">
            <button
              onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
              className="w-5 h-5 flex items-center justify-center rounded text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
              title="Decrease quantity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="text-xs font-bold text-slate-800 px-1 min-w-[20px] text-center">
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              className="w-5 h-5 flex items-center justify-center rounded text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
              title="Increase quantity"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Card Action Button */}
      {isRentalOrService ? (
        <button
          onClick={() => (isInCart ? onRemoveFromCart(item.id) : onAddToCart(item))}
          className="w-full py-2 border border-indigo-600 text-indigo-600 hover:bg-indigo-50 rounded-lg text-sm font-medium transition-colors cursor-pointer"
        >
          {isInCart ? 'View Rental Terms (In Bag)' : 'View Rental Terms'}
        </button>
      ) : isInCart ? (
        <button
          onClick={() => onRemoveFromCart(item.id)}
          className="w-full py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Check className="w-4 h-4 text-indigo-600" />
          <span>Added to Bag</span>
        </button>
      ) : (
        <button
          onClick={() => onAddToCart(item)}
          className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Add to List</span>
        </button>
      )}
    </div>
  );
};
