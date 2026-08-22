import React, { useState } from 'react';
import { Header } from './components/Header';
import { DefineEventView } from './components/DefineEventView';
import { ReviewListView } from './components/ReviewListView';
import { RefineCheckoutView } from './components/RefineCheckoutView';
import { CymbalMartAssistant } from './components/CymbalMartAssistant';
import { PartyPlan, PartyItem, ChatMessage } from './types';
import { Bot, Mic, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'define' | 'review' | 'refine'>('define');
  const [currentPlan, setCurrentPlan] = useState<PartyPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAgentThinking, setIsAgentThinking] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // Generate Party Plan (Step 1 -> Step 2)
  const handleGeneratePlan = async (eventData: {
    partyType: string;
    theme: string;
    budget: number;
    guestCount: number;
    eventDate?: string;
    durationHours: number;
    ageGroup: string;
    vibe: string;
    dietary: string;
    locationType: string;
    specialRequests: string;
  }) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
      });

      const planData: PartyPlan = await response.json();
      
      // Ensure local metadata matches
      const mergedPlan: PartyPlan = {
        ...eventData,
        ...planData,
      };

      setCurrentPlan(mergedPlan);
      
      // Initialize chat thread for refinement
      const initialGreeting: ChatMessage = {
        id: `msg-${Date.now()}`,
        sender: 'agent',
        text: `Hello! I am your CymbalMart Assistant. I've curated a custom shopping plan for your "${mergedPlan.theme || mergedPlan.partyType}" (${mergedPlan.guestCount} guests, $${mergedPlan.budget} budget target). All quantities and budget balances are live and ready to adjust!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        advice: 'You can ask me to swap to store-brand items, add ice, make food vegan, or speak commands hands-free!',
      };

      setChatMessages([initialGreeting]);
      setActiveTab('review');
    } catch (error) {
      console.error('Failed to generate party plan:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Scenario Generator for Voice & Assistant
  const handleQuickGenerateScenario = (scenario: 'birthday' | 'corporate' | 'wedding' | 'tropical') => {
    if (scenario === 'birthday') {
      handleGeneratePlan({
        partyType: "Children's Birthday Party",
        theme: 'Superhero',
        budget: 200,
        guestCount: 15,
        eventDate: 'Saturday 2:00 PM',
        durationHours: 3,
        ageGroup: 'Kids & Teens (Ages 5-12)',
        vibe: 'High-energy, heroic, action-packed & playful',
        dietary: 'Nut-Free Safe, Kid-Approved',
        locationType: 'Backyard & Living Room Adventure Area',
        specialRequests: 'Include superhero cupcakes, capes/masks favors, juice pouches, pizza bites, and themed balloons.',
      });
    } else if (scenario === 'corporate') {
      handleGeneratePlan({
        partyType: 'Corporate Team Building Event',
        theme: 'Professional',
        budget: 750,
        guestCount: 50,
        eventDate: 'Friday 4:00 PM',
        durationHours: 3,
        ageGroup: 'Adults (Colleagues & Leadership)',
        vibe: 'Sleek, polished, professional & collaborative',
        dietary: 'Vegetarian, Vegan & Gluten-Free options clearly marked',
        locationType: 'Company Event Space & Terrace',
        specialRequests: 'Executive charcuterie platters, cold-brew bar, sparkling artisan water, sustainable bamboo plates, and ice.',
      });
    } else if (scenario === 'wedding') {
      handleGeneratePlan({
        partyType: 'Wedding Reception',
        theme: 'Garden/Outdoor',
        budget: 1800,
        guestCount: 100,
        eventDate: 'Saturday 5:00 PM',
        durationHours: 5,
        ageGroup: 'All Ages (Families & Friends)',
        vibe: 'Romantic, garden-chic, elegant & festive',
        dietary: 'Full dietary accommodation (Gluten-Free, Vegan, Vegetarian)',
        locationType: 'Outdoor Garden & Open-Air Tent Lawn',
        specialRequests: 'Outdoor weather canopy/sunshade, elegant seating accents, champagne flutes, artisan cocktail mixers, ice coolers, and tiered floral cake.',
      });
    } else {
      handleGeneratePlan({
        partyType: 'Birthday',
        theme: 'Tropical',
        budget: 280,
        guestCount: 20,
        eventDate: 'Next Saturday',
        durationHours: 4,
        ageGroup: 'Adults (21+)',
        vibe: 'Lively, tropical & festive',
        dietary: 'Gluten-Free Safe',
        locationType: 'Indoor & Backyard Patio',
        specialRequests: 'Include tropical fruits, festive luau tableware, and refreshing island beverages for 20 guests.',
      });
    }
  };

  // Update Item List (Step 2 updates)
  const handleUpdateItems = (updatedItems: PartyItem[]) => {
    if (!currentPlan) return;

    const total = updatedItems.reduce((sum, item) => sum + item.estimatedTotal, 0);
    const foodDrink = updatedItems
      .filter((i) => i.category.includes('Food') || i.category.includes('Drinks'))
      .reduce((sum, i) => sum + i.estimatedTotal, 0);
    const decorTableware = updatedItems
      .filter((i) => i.category.includes('Tableware') || i.category.includes('Decor') || i.category.includes('Entertainment'))
      .reduce((sum, i) => sum + i.estimatedTotal, 0);
    const essentials = updatedItems
      .filter((i) => !i.category.includes('Food') && !i.category.includes('Drinks') && !i.category.includes('Tableware') && !i.category.includes('Decor') && !i.category.includes('Entertainment'))
      .reduce((sum, i) => sum + i.estimatedTotal, 0);

    const updatedPlan: PartyPlan = {
      ...currentPlan,
      items: updatedItems,
      budgetBreakdown: {
        ...currentPlan.budgetBreakdown,
        total: Number(total.toFixed(2)),
        foodDrink: Number(foodDrink.toFixed(2)),
        decorTableware: Number(decorTableware.toFixed(2)),
        essentials: Number(essentials.toFixed(2)),
      },
      perGuestEstimates: {
        ...currentPlan.perGuestEstimates,
        costPerGuest: +(total / (currentPlan.guestCount || 1)).toFixed(2),
      },
    };

    setCurrentPlan(updatedPlan);
  };

  // Auto-rebalance items to strictly fit target budget
  const handleAutoRebalance = () => {
    if (!currentPlan) return;
    const target = currentPlan.budgetBreakdown.targetBudget || currentPlan.budget || 200;
    const currentTotal = currentPlan.items.reduce((s, i) => s + i.estimatedTotal, 0);

    if (currentTotal <= target) return;

    // Scale non-essential items down or reduce high quantities
    const ratio = target / currentTotal;
    const updated = currentPlan.items.map((item) => {
      if (item.isEssential) {
        return item;
      }
      const newQty = Math.max(1, Math.floor(item.quantity * ratio));
      return {
        ...item,
        quantity: newQty,
        estimatedTotal: +(item.unitPrice * newQty).toFixed(2),
      };
    });

    handleUpdateItems(updated);

    // Add note to chat
    const alertMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      text: `I've automatically rebalanced your non-essential item quantities to align with your $${target} target budget!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, alertMsg]);
  };

  // Send message to AI Agent (Step 3)
  const handleSendMessage = async (text: string) => {
    if (!currentPlan) {
      // If plan not yet defined, treat as event definition prompt
      const lower = text.toLowerCase();
      if (lower.includes('superhero') || lower.includes('15 guests')) {
        handleQuickGenerateScenario('birthday');
        return;
      } else if (lower.includes('corporate') || lower.includes('50 guests')) {
        handleQuickGenerateScenario('corporate');
        return;
      } else if (lower.includes('wedding') || lower.includes('100 guests')) {
        handleQuickGenerateScenario('wedding');
        return;
      } else {
        handleQuickGenerateScenario('tropical');
        return;
      }
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsAgentThinking(true);

    try {
      const response = await fetch('/api/refine-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPlan,
          userPrompt: text,
          chatHistory: chatMessages,
        }),
      });

      const data = await response.json();

      if (data.updatedItems && Array.isArray(data.updatedItems)) {
        handleUpdateItems(data.updatedItems);
      }

      const agentMsg: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        text: data.message || `I've updated your shopping plan according to your instructions.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionTaken: data.actionTaken,
        advice: data.advice,
      };

      setChatMessages((prev) => [...prev, agentMsg]);
    } catch (error) {
      console.error('Error in agent conversation:', error);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'agent',
        text: "I've noted your request. You can also adjust quantities directly in the review tab or ask me another question.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsAgentThinking(false);
    }
  };

  const currentTotal = currentPlan ? currentPlan.items.reduce((s, i) => s + i.estimatedTotal, 0) : 0;
  const currentItemCount = currentPlan ? currentPlan.items.length : 0;

  return (
    <div className="flex flex-col h-screen w-full font-sans text-slate-900 bg-slate-50 antialiased overflow-hidden relative">
      {/* Header with Navigation & Live Event Tracker */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentPlan={currentPlan}
        itemCount={currentItemCount}
        totalCost={currentTotal}
        onToggleAssistant={() => setIsAssistantOpen(!isAssistantOpen)}
        isAssistantOpen={isAssistantOpen}
      />

      {/* Main Flow Stage */}
      <main className="flex-1 flex overflow-hidden">
        {activeTab === 'define' && (
          <DefineEventView
            onGeneratePlan={handleGeneratePlan}
            isLoading={isLoading}
          />
        )}

        {activeTab === 'review' && currentPlan && (
          <ReviewListView
            plan={currentPlan}
            onUpdateItems={handleUpdateItems}
            onProceedToRefine={() => setActiveTab('refine')}
            onAutoRebalance={handleAutoRebalance}
          />
        )}

        {activeTab === 'refine' && currentPlan && (
          <RefineCheckoutView
            plan={currentPlan}
            onUpdatePlan={setCurrentPlan}
            chatMessages={chatMessages}
            onSendMessage={handleSendMessage}
            isAgentThinking={isAgentThinking}
            onReturnToDefine={() => setActiveTab('define')}
          />
        )}
      </main>

      {/* Floating CymbalMart Assistant & Voice Launcher */}
      {!isAssistantOpen && (
        <button
          id="btn-floating-assistant-launcher"
          onClick={() => setIsAssistantOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-xl shadow-indigo-500/25 border border-indigo-400/30 transition-all hover:scale-105 group"
          title="Open CymbalMart Assistant with Hands-Free Voice Control"
        >
          <div className="relative">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full animate-ping"></span>
          </div>
          <span className="text-xs font-bold tracking-wide">CymbalMart Assistant</span>
          <div className="p-1 bg-indigo-700 rounded-lg group-hover:bg-indigo-800">
            <Mic className="w-3.5 h-3.5 text-indigo-200" />
          </div>
        </button>
      )}

      {/* CymbalMart Assistant Panel with Hands-Free Voice Control */}
      <CymbalMartAssistant
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        currentPlan={currentPlan}
        onUpdatePlan={setCurrentPlan}
        onAutoRebalance={handleAutoRebalance}
        onNavigateTab={setActiveTab}
        onQuickGenerateScenario={handleQuickGenerateScenario}
        chatMessages={chatMessages}
        onSendMessage={handleSendMessage}
        isAgentThinking={isAgentThinking}
      />
    </div>
  );
}
