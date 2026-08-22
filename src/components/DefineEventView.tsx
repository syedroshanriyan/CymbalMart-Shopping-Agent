import React, { useState } from 'react';
import { Sparkles, Users, DollarSign, Clock, MapPin, Heart, AlertCircle, ArrowRight, Check } from 'lucide-react';
import { PARTY_PRESETS } from '../data/presets';
import { PartyPreset } from '../types';

interface DefineEventViewProps {
  onGeneratePlan: (eventData: {
    partyType: string;
    theme: string;
    budget: number;
    guestCount: number;
    eventDate: string;
    durationHours: number;
    ageGroup: string;
    vibe: string;
    dietary: string;
    locationType: string;
    specialRequests: string;
  }) => Promise<void>;
  isLoading: boolean;
}

const POPULAR_THEMES = [
  'Tropical',
  'Superhero',
  'Professional',
  'Garden/Outdoor',
  'Tropical Luau',
  'Boho Chic & Botanicals',
  'Taco & Margarita Fiesta',
  'Retro Neon 80s',
  'Pastel Garden Brunch',
  'Rustic Backyard BBQ',
];

const DIETARY_OPTIONS = [
  'Vegetarian Friendly',
  'Vegan Options',
  'Gluten-Free Safe',
  'Nut-Aware / Nut-Free',
  'Dairy-Free',
  '100% Non-Alcoholic / Mocktails',
  'Halal / Kosher Friendly',
];

const VIBE_OPTIONS = [
  'Lively & High Energy',
  'Intimate & Sophisticated',
  'Casual & Relaxed',
  'Kid-Friendly & Playful',
  'Cozy & Ambient',
];

export const DefineEventView: React.FC<DefineEventViewProps> = ({
  onGeneratePlan,
  isLoading,
}) => {
  const [partyType, setPartyType] = useState('Birthday');
  const [theme, setTheme] = useState('Tropical');
  const [budget, setBudget] = useState<number>(280);
  const [guestCount, setGuestCount] = useState<number>(20);
  const [eventDate, setEventDate] = useState('Next Saturday');
  const [durationHours, setDurationHours] = useState<number>(4);
  const [ageGroup, setAgeGroup] = useState('Adults (21+)');
  const [vibe, setVibe] = useState('Lively, tropical & festive');
  const [selectedDietary, setSelectedDietary] = useState<string[]>(['Gluten-Free Safe']);
  const [locationType, setLocationType] = useState('Indoor & Backyard Patio');
  const [specialRequests, setSpecialRequests] = useState('Include tropical fruits, festive luau tableware, and refreshing island beverages for 20 guests.');

  // Handle Preset selection
  const handleSelectPreset = (preset: PartyPreset) => {
    setPartyType(preset.partyType);
    setTheme(preset.theme);
    setBudget(preset.budget);
    setGuestCount(preset.guestCount);
    if (preset.eventDate) {
      setEventDate(preset.eventDate);
    }
    setDurationHours(preset.durationHours);
    setVibe(preset.vibe);
    setSpecialRequests(preset.description);
    if (preset.dietary) {
      setSelectedDietary([preset.dietary]);
    }
  };

  const toggleDietary = (item: string) => {
    setSelectedDietary((prev) =>
      prev.includes(item) ? prev.filter((d) => d !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGeneratePlan({
      partyType,
      theme,
      budget: Number(budget) || 200,
      guestCount: Number(guestCount) || 20,
      eventDate,
      durationHours: Number(durationHours) || 4,
      ageGroup,
      vibe,
      dietary: selectedDietary.join(', '),
      locationType,
      specialRequests,
    });
  };

  const costPerPerson = (budget / (guestCount || 1)).toFixed(2);

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Intro banner */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Step 1 of 3: Define Event</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Plan Your Party in Minutes with CymbalMart
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tell the shopping agent about your guest count, budget, and party vision. We will calculate exact food portions, beverage counts, decor, and essentials tailored to your store.
            </p>
          </div>

          <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto bg-slate-900 text-white p-4 rounded-xl shadow-xs">
            <p className="text-xs text-slate-400 font-medium">Portion & Budget Formula</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-indigo-400">${costPerPerson}</span>
              <span className="text-xs text-slate-300">target per guest</span>
            </div>
            <p className="text-[11px] text-slate-400">Based on {guestCount} guests & ${budget} budget</p>
          </div>
        </div>

        {/* Quick-Start Presets */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Quick-Start Event Templates
            </h3>
            <span className="text-xs text-indigo-600 font-medium">Click any template to pre-fill</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PARTY_PRESETS.map((preset) => {
              const isSelected = theme === preset.theme;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`text-left p-4 rounded-xl border transition-all relative ${
                    isSelected
                      ? 'bg-indigo-50/70 border-indigo-500 shadow-xs ring-1 ring-indigo-500'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{preset.icon}</span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 leading-tight">{preset.name}</h4>
                        <span className="text-[11px] text-slate-500">{preset.partyType}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full">
                      {preset.badge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                    {preset.description}
                  </p>

                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-slate-400" /> {preset.guestCount} Guests
                    </span>
                    <span className="text-indigo-600 font-bold">
                      ${preset.budget} Target
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Customized Planning Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-bold text-slate-900">Custom Event Parameters</h3>
            <p className="text-xs text-slate-500">Fine-tune the exact specifics for the shopping agent</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Event Type & Theme */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Party Type / Occasion
                </label>
                <select
                  id="input-party-type"
                  value={partyType}
                  onChange={(e) => setPartyType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="Birthday">🎂 Birthday Party</option>
                  <option value="Children's Birthday Party">🎈 Children's Birthday Party</option>
                  <option value="Corporate Team Building Event">💼 Corporate Team Building Event</option>
                  <option value="Wedding Reception">💍 Wedding Reception (Outdoor/Garden)</option>
                  <option value="Cocktail Evening / Mixer">🍸 Cocktail Evening / Mixer</option>
                  <option value="Casual Dinner / Fiesta">🌮 Casual Dinner / Fiesta</option>
                  <option value="Game Day Tailgate / BBQ">🍔 Game Day Tailgate / BBQ</option>
                  <option value="Brunch Gathering">🥐 Sunday Brunch Gathering</option>
                  <option value="Holiday Feast">🎉 Holiday Celebration</option>
                  <option value="Baby Shower / Bridal Shower">🌸 Baby Shower / Bridal Shower</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Party Theme or Styling
                </label>
                <input
                  id="input-theme"
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="e.g. Boho Chic, Retro Neon, Superhero, Tropical"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
                
                {/* Popular Theme Chips */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {POPULAR_THEMES.slice(0, 5).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTheme(t)}
                      className={`text-[11px] px-2 py-0.5 rounded-md font-medium transition-colors ${
                        theme === t
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Age Group
                  </label>
                  <select
                    id="input-age-group"
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="Adults (21+)">Adults (21+)</option>
                    <option value="Mixed All-Ages (Family)">Mixed All-Ages (Family)</option>
                    <option value="Kids & Teens">Kids & Teens</option>
                    <option value="Toddlers & Parents">Toddlers & Parents</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Duration (Hours)
                  </label>
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setDurationHours(Math.max(1, durationHours - 1))}
                      className="px-3 py-2 text-slate-600 hover:bg-slate-100 font-bold"
                    >
                      -
                    </button>
                    <input
                      id="input-duration"
                      type="number"
                      min="1"
                      max="12"
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value))}
                      className="w-full text-center text-sm font-semibold outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setDurationHours(durationHours + 1)}
                      className="px-3 py-2 text-slate-600 hover:bg-slate-100 font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Guest Count & Budget */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Total Guest Count
                  </label>
                  <span className="text-xs text-indigo-600 font-semibold">{guestCount} Expected Guests</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="input-guest-count-range"
                    type="range"
                    min="4"
                    max="60"
                    step="1"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="flex-1 accent-indigo-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                  />
                  <input
                    id="input-guest-count"
                    type="number"
                    min="1"
                    max="200"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-20 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-center text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Target Budget ($ USD)
                  </label>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    ${budget} Total (${costPerPerson}/guest)
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold">$</span>
                  <input
                    id="input-budget"
                    type="number"
                    min="25"
                    max="5000"
                    step="5"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-base font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>

                {/* Quick Budget Presets */}
                <div className="flex gap-2 mt-2">
                  {[100, 180, 250, 350, 500].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                        budget === b
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      ${b}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Event Date / Timing
                  </label>
                  <input
                    id="input-event-date"
                    type="text"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    placeholder="e.g. Next Saturday, This Weekend, August 28"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  <div className="flex gap-1.5 mt-1.5">
                    {['Next Saturday', 'This Friday', 'In 2 Weeks'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setEventDate(d)}
                        className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                          eventDate === d
                            ? 'bg-indigo-100 text-indigo-700 font-bold'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Location & Setting
                  </label>
                  <input
                    id="input-location"
                    type="text"
                    value={locationType}
                    onChange={(e) => setLocationType(e.target.value)}
                    placeholder="e.g. Living room, Backyard patio, Rented pavilion"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Dietary Restrictions & Preferences */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Dietary Requirements & Accommodations
            </label>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map((opt) => {
                const checked = selectedDietary.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleDietary(opt)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      checked
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Special Requests & Notes */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Special Requests or Custom Host Notes
            </label>
            <textarea
              id="input-special-requests"
              rows={2}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="e.g. Prioritize pre-made finger food to minimize kitchen prep, require ice cooler bags, make drinks colorful..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-4 flex items-center justify-between gap-4 border-t border-slate-100">
            <div className="text-xs text-slate-500 hidden sm:block">
              Calculates food, drink, tableware, and ice quantities automatically.
            </div>

            <button
              id="btn-generate-plan"
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-200 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Curating CymbalMart Items...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Curated Shopping Plan</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
