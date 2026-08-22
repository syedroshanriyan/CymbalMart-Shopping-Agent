import React, { useState } from 'react';
import { PartyEvent, ShoppingItem } from '../types';
import { Wine, Beer, Sparkles, Utensils, GlassWater, Snowflake, Check, Layers, RefreshCw } from 'lucide-react';

interface DrinkCalculatorViewProps {
  currentEvent: PartyEvent;
  onSyncWithItems: (calculatedItems: Partial<ShoppingItem>[]) => void;
}

export const DrinkCalculatorView: React.FC<DrinkCalculatorViewProps> = ({
  currentEvent,
  onSyncWithItems
}) => {
  const [beerRatio, setBeerRatio] = useState(35);
  const [wineRatio, setWineRatio] = useState(40);
  const [cocktailRatio, setCocktailRatio] = useState(15);
  const [nonAlcRatio, setNonAlcRatio] = useState(10);
  const [synced, setSynced] = useState(false);

  const guests = currentEvent.guestsCount || 20;
  const hours = currentEvent.durationHours || 4;

  // Formula: 2 drinks for 1st hour, 1 for every hour after
  const drinksPerGuest = 2 + Math.max(0, hours - 1);
  const totalDrinks = guests * drinksPerGuest;

  // Wine math: 5 glasses per 750ml bottle
  const wineServings = Math.round((totalDrinks * wineRatio) / 100);
  const wineBottles = Math.ceil(wineServings / 5);

  // Beer math: 1 can per serving
  const beerServings = Math.round((totalDrinks * beerRatio) / 100);
  const beerPacks = Math.ceil(beerServings / 12);

  // Cocktail math: 16 servings per 750ml spirit bottle
  const cocktailServings = Math.round((totalDrinks * cocktailRatio) / 100);
  const spiritBottles = Math.ceil(cocktailServings / 16);
  const mixerBottles = Math.ceil(cocktailServings / 8);

  // Non-Alcoholic
  const nonAlcServings = Math.round((totalDrinks * nonAlcRatio) / 100);
  const nonAlcCases = Math.ceil(nonAlcServings / 12);

  // Ice math: 1.5 lbs per person for standard cooling and drinks
  const totalIceLbs = Math.round(guests * 1.5);
  const iceBags = Math.ceil(totalIceLbs / 10);

  // Tableware essentials
  const cupsNeeded = Math.ceil(guests * 2.5);
  const platesNeeded = Math.ceil(guests * 2);
  const napkinsNeeded = Math.ceil(guests * 3.5);

  // Food bites math
  const bitesPerPerson = hours <= 2 ? 6 : hours <= 4 ? 8 : 12;
  const totalAppetizers = guests * bitesPerPerson;

  const handleApplyToPlan = () => {
    const updatedItems: Partial<ShoppingItem>[] = [
      {
        id: 'calc-wine',
        name: 'Selected Red, White & Sparkling Wines',
        category: 'Drinks & Bar',
        quantity: wineBottles,
        unit: 'bottles',
        estimatedUnitPrice: 14.50,
        totalEstimatedPrice: wineBottles * 14.50,
        notes: `Exact formula: ${wineServings} servings (${wineBottles} bottles @ 5 glasses/bottle)`,
        recommendedStore: "Trader Joe's",
        priority: 'essential',
        imageUrlKey: 'drinks'
      },
      {
        id: 'calc-beer',
        name: 'Craft Beers & Seltzers (12-packs)',
        category: 'Drinks & Bar',
        quantity: beerPacks,
        unit: '12-packs',
        estimatedUnitPrice: 18.00,
        totalEstimatedPrice: beerPacks * 18.00,
        notes: `${beerServings} cold cans for ${guests} guests over ${hours}h`,
        recommendedStore: 'Costco',
        priority: 'essential',
        imageUrlKey: 'cocktail'
      },
      {
        id: 'calc-spirits',
        name: 'Cocktail Spirits & Artisanal Mixers',
        category: 'Drinks & Bar',
        quantity: spiritBottles + mixerBottles,
        unit: 'bottles',
        estimatedUnitPrice: 19.00,
        totalEstimatedPrice: (spiritBottles + mixerBottles) * 19.00,
        notes: `${cocktailServings} craft cocktail pours + mixers`,
        recommendedStore: 'Target',
        priority: 'recommended',
        imageUrlKey: 'cocktail'
      },
      {
        id: 'calc-non-alc',
        name: 'Sparkling Botanicals & Craft Sodas',
        category: 'Drinks & Bar',
        quantity: nonAlcCases,
        unit: '12-packs',
        estimatedUnitPrice: 7.50,
        totalEstimatedPrice: nonAlcCases * 7.50,
        notes: 'Essential hydration and mocktail bases',
        recommendedStore: 'Target',
        priority: 'essential',
        imageUrlKey: 'drinks'
      },
      {
        id: 'calc-ice',
        name: 'Party Ice Bags (10 lb bags)',
        category: 'Ice & Coolers',
        quantity: iceBags,
        unit: 'bags',
        estimatedUnitPrice: 3.50,
        totalEstimatedPrice: iceBags * 3.50,
        notes: `Golden rule: 1.5 lbs/guest (${totalIceLbs} lbs for chilling and glasses)`,
        recommendedStore: 'Grocery Store',
        priority: 'essential',
        imageUrlKey: 'ice'
      }
    ];

    onSyncWithItems(updatedItems);
    setSynced(true);
    setTimeout(() => setSynced(false), 3000);
  };

  return (
    <div className="flex-1 flex flex-col gap-6 overflow-y-auto p-6 bg-slate-50">
      {/* Title & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Hospitality & Beverage Calculator</h2>
          <p className="text-slate-500 text-sm">
            Professional catering algorithms calibrated for <span className="font-semibold text-slate-700">{guests} guests</span> across a <span className="font-semibold text-slate-700">{hours}-hour event</span>.
          </p>
        </div>

        <button
          id="sync-calculator-button"
          onClick={handleApplyToPlan}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-sm shadow-sm shadow-indigo-200 transition-all cursor-pointer shrink-0"
        >
          {synced ? <Check className="w-4 h-4 text-emerald-300" /> : <RefreshCw className="w-4 h-4" />}
          <span>{synced ? 'Synced with Shopping List!' : 'Apply to Shopping Plan'}</span>
        </button>
      </div>

      {/* Hero Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total drinks */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Drinks</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Wine className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900">{totalDrinks}</div>
            <p className="text-xs text-slate-500 mt-0.5">
              ~{drinksPerGuest} drinks per guest (2 first hr + 1/hr after)
            </p>
          </div>
          <div className="text-[11px] text-indigo-700 bg-indigo-50/70 p-2 rounded-lg font-medium">
            Rule of thumb: Never let the ice or wine run out!
          </div>
        </div>

        {/* Ice Requirements */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ice Formula</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center text-sky-600">
              <Snowflake className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900">{totalIceLbs} <span className="text-lg font-bold text-slate-500">lbs</span></div>
            <p className="text-xs text-slate-500 mt-0.5">
              {iceBags} standard 10-lb bags (1.5 lbs per person)
            </p>
          </div>
          <div className="text-[11px] text-sky-700 bg-sky-50/70 p-2 rounded-lg font-medium">
            50% for drink glasses, 50% for beer/white wine cooler buckets
          </div>
        </div>

        {/* Food Portions */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Appetizer Pacing</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900">{totalAppetizers} <span className="text-lg font-bold text-slate-500">bites</span></div>
            <p className="text-xs text-slate-500 mt-0.5">
              {bitesPerPerson} pieces per attendee over {hours} hours
            </p>
          </div>
          <div className="text-[11px] text-amber-800 bg-amber-50/70 p-2 rounded-lg font-medium">
            Includes skewers, sliders, crostinis & charcuterie grazing
          </div>
        </div>
      </div>

      {/* Beverage Matrix & Sliders */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h3 className="font-bold text-base text-slate-900 mb-1">Custom Beverage Distribution</h3>
        <p className="text-xs text-slate-500 mb-5">
          Fine-tune the preference ratio for your crowd to calculate exact shopping quantities.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Wine */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-sm text-slate-800 flex items-center gap-1.5">
                <Wine className="w-4 h-4 text-purple-600" /> Wine (Red, White, Rosé)
              </span>
              <span className="text-sm font-bold text-indigo-600">{wineBottles} Bottles ({wineRatio}%)</span>
            </div>
            <input
              type="range"
              min="0"
              max="70"
              value={wineRatio}
              onChange={(e) => setWineRatio(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <p className="text-[11px] text-slate-500 mt-2">
              Provides ~{wineServings} glasses (standard 5 glasses / 750ml bottle).
            </p>
          </div>

          {/* Beer */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-sm text-slate-800 flex items-center gap-1.5">
                <Beer className="w-4 h-4 text-amber-600" /> Craft Beer & Seltzers
              </span>
              <span className="text-sm font-bold text-indigo-600">{beerPacks} 12-Packs ({beerRatio}%)</span>
            </div>
            <input
              type="range"
              min="0"
              max="70"
              value={beerRatio}
              onChange={(e) => setBeerRatio(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <p className="text-[11px] text-slate-500 mt-2">
              Total {beerPacks * 12} cans (gives ~{beerServings} servings).
            </p>
          </div>

          {/* Spirits & Cocktails */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-sm text-slate-800 flex items-center gap-1.5">
                <GlassWater className="w-4 h-4 text-indigo-600" /> Liquor & Cocktails
              </span>
              <span className="text-sm font-bold text-indigo-600">{spiritBottles} Spirits + {mixerBottles} Mixers ({cocktailRatio}%)</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              value={cocktailRatio}
              onChange={(e) => setCocktailRatio(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <p className="text-[11px] text-slate-500 mt-2">
              Yields {cocktailServings} mixed drinks with tonic, ginger beer, or juices.
            </p>
          </div>

          {/* Non Alcoholic */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-sm text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" /> Mocktails & Sparkling Water
              </span>
              <span className="text-sm font-bold text-indigo-600">{nonAlcCases} Cases ({nonAlcRatio}%)</span>
            </div>
            <input
              type="range"
              min="5"
              max="50"
              value={nonAlcRatio}
              onChange={(e) => setNonAlcRatio(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <p className="text-[11px] text-slate-500 mt-2">
              ~{nonAlcServings} designated driver & refreshing palate cleansers.
            </p>
          </div>
        </div>
      </div>

      {/* Tableware & Loss Math */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h3 className="font-bold text-base text-slate-900 mb-1">The "Lost Glass & Plate" Buffer Multiplier</h3>
        <p className="text-xs text-slate-500 mb-4">
          Guests frequently set drinks down and grab fresh cups. Hospitality standards mandate safety buffers:
        </p>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="text-xs text-slate-400 font-semibold uppercase">Cups / Glassware</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{cupsNeeded}</div>
            <div className="text-[10px] text-slate-500">2.5x per guest</div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="text-xs text-slate-400 font-semibold uppercase">Plates</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{platesNeeded}</div>
            <div className="text-[10px] text-slate-500">2.0x per guest</div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="text-xs text-slate-400 font-semibold uppercase">Cocktail Napkins</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{napkinsNeeded}</div>
            <div className="text-[10px] text-slate-500">3.5x per guest</div>
          </div>
        </div>
      </div>
    </div>
  );
};
