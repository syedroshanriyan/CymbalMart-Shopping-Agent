import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Minimize2,
  Maximize2,
  Bot,
  RefreshCw,
  Plus,
  Trash2,
  ShoppingBag,
  TrendingDown,
  Sparkle,
  CheckCircle2,
  DollarSign,
  AlertCircle,
  Headphones,
} from 'lucide-react';
import { PartyPlan, PartyItem, ChatMessage } from '../types';

interface CymbalMartAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: PartyPlan | null;
  onUpdatePlan: (updatedPlan: PartyPlan) => void;
  onAutoRebalance: () => void;
  onNavigateTab: (tab: 'define' | 'review' | 'refine') => void;
  onQuickGenerateScenario?: (scenario: 'birthday' | 'corporate' | 'wedding' | 'tropical') => void;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isAgentThinking: boolean;
}

export const CymbalMartAssistant: React.FC<CymbalMartAssistantProps> = ({
  isOpen,
  onClose,
  currentPlan,
  onUpdatePlan,
  onAutoRebalance,
  onNavigateTab,
  onQuickGenerateScenario,
  chatMessages,
  onSendMessage,
  isAgentThinking,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(true);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceStatus, setVoiceStatus] = useState<string>('Click mic for hands-free voice control');
  const [activeTab, setActiveTab] = useState<'chat' | 'voice_commands' | 'budget'>('chat');

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isAgentThinking, isOpen]);

  // Speech Synthesis helper
  const speakText = (text: string) => {
    if (!isSpeechEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      // Strip markdown/technical syntax
      const cleanText = text.replace(/[*_#`]/g, '').slice(0, 200);
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  };

  // Speak newest agent response
  useEffect(() => {
    if (chatMessages.length > 0) {
      const lastMsg = chatMessages[chatMessages.length - 1];
      if (lastMsg.sender === 'agent' && isSpeechEnabled && isOpen) {
        speakText(lastMsg.text);
      }
    }
  }, [chatMessages]);

  // Initialize Speech Recognition (Web Speech API)
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceStatus('Listening... Speak any party command hands-free!');
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentSpoken = finalTranscript || interimTranscript;
        setVoiceTranscript(currentSpoken);

        if (finalTranscript) {
          handleVoiceCommand(finalTranscript.trim());
          setVoiceTranscript('');
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setVoiceStatus('Microphone access blocked. Please allow mic permissions.');
        } else {
          setVoiceStatus(`Voice note: ${event.error || 'idle'}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setVoiceStatus('Mic paused. Tap microphone to talk again.');
      };

      recognitionRef.current = recognition;
    } else {
      setVoiceStatus('Speech recognition not supported in this browser.');
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported on this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Failed to start recognition:', err);
      }
    }
  };

  // Process hands-free voice commands
  const handleVoiceCommand = async (command: string) => {
    const cmd = command.toLowerCase();

    // 1. Check for Scenario generation commands
    if (cmd.includes('superhero') || cmd.includes("children's birthday") || cmd.includes('kids birthday')) {
      if (onQuickGenerateScenario) {
        onQuickGenerateScenario('birthday');
        speakText("Planning Children's Birthday Party with superhero theme for 15 guests.");
        return;
      }
    } else if (cmd.includes('corporate') || cmd.includes('team building') || (cmd.includes('50 guests') && cmd.includes('professional'))) {
      if (onQuickGenerateScenario) {
        onQuickGenerateScenario('corporate');
        speakText("Planning Corporate Team Building Event for 50 guests.");
        return;
      }
    } else if (cmd.includes('wedding') || cmd.includes('garden') || (cmd.includes('100 guests') && cmd.includes('outdoor'))) {
      if (onQuickGenerateScenario) {
        onQuickGenerateScenario('wedding');
        speakText("Planning Outdoor Garden Wedding Reception for 100 guests.");
        return;
      }
    } else if (cmd.includes('tropical') || (cmd.includes('20 guests') && cmd.includes('birthday'))) {
      if (onQuickGenerateScenario) {
        onQuickGenerateScenario('tropical');
        speakText("Planning Tropical Birthday Party for 20 guests.");
        return;
      }
    }

    // 2. Navigation commands
    if (cmd.includes('go to review') || cmd.includes('show list') || cmd.includes('review list') || cmd.includes('see cart')) {
      onNavigateTab('review');
      speakText('Navigating to your shopping list review.');
      return;
    }
    if (cmd.includes('go to checkout') || cmd.includes('refine') || cmd.includes('finalize') || cmd.includes('place order')) {
      onNavigateTab('refine');
      speakText('Navigating to Refine & Checkout.');
      return;
    }
    if (cmd.includes('start over') || cmd.includes('define event') || cmd.includes('new party')) {
      onNavigateTab('define');
      speakText('Going back to event definition.');
      return;
    }

    // 3. Auto Rebalance
    if (cmd.includes('rebalance') || cmd.includes('fit budget') || cmd.includes('balance')) {
      onAutoRebalance();
      speakText('Automatically rebalanced your items to fit the target budget.');
      return;
    }

    // 4. Budget check
    if (cmd.includes('what is my total') || cmd.includes('budget check') || cmd.includes('how much')) {
      if (currentPlan) {
        const total = currentPlan.budgetBreakdown.total;
        const target = currentPlan.budgetBreakdown.targetBudget;
        speakText(`Your total is currently $${total} against a target budget of $${target}.`);
      }
      return;
    }

    // Otherwise send as prompt to CymbalMart Assistant
    await onSendMessage(command);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isAgentThinking) return;
    const msg = inputText.trim();
    setInputText('');
    await onSendMessage(msg);
  };

  if (!isOpen) return null;

  const totalCalculated = currentPlan?.budgetBreakdown.total || 0;
  const targetBudget = currentPlan?.budgetBreakdown.targetBudget || currentPlan?.budget || 200;
  const isOverBudget = totalCalculated > targetBudget;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-white shadow-2xl border-l border-slate-200 z-50 flex flex-col transition-all duration-300 animate-in slide-in-from-right">
      
      {/* Top Header */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/30">
              <Bot className="w-6 h-6" />
            </div>
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-900 animate-pulse"></span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">CymbalMart Assistant</h3>
              <span className="text-[10px] uppercase font-bold bg-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded">
                AI Agent
              </span>
            </div>
            <p className="text-xs text-slate-300">Live Budget & Shopping Co-Planner</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* TTS Speech Toggle */}
          <button
            onClick={() => setIsSpeechEnabled(!isSpeechEnabled)}
            title={isSpeechEnabled ? 'Mute Assistant Voice' : 'Enable Assistant Voice'}
            className={`p-2 rounded-lg transition-colors ${
              isSpeechEnabled ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {isSpeechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Voice Control Hands-Free Status Banner */}
      <div className="bg-indigo-950 px-4 py-2.5 border-b border-indigo-900/50 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleListening}
            className={`relative p-2 rounded-xl transition-all shadow-md ${
              isListening
                ? 'bg-rose-600 text-white ring-4 ring-rose-500/30 animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
            title={isListening ? 'Click to pause voice control' : 'Click to activate hands-free voice control'}
          >
            {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            {isListening && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-400 rounded-full animate-ping"></span>
            )}
          </button>
          <div>
            <p className="text-xs font-semibold text-white flex items-center gap-1.5">
              {isListening ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                  <span className="text-rose-200">Voice Control Active (Hands-Free)</span>
                </>
              ) : (
                <span className="text-indigo-200">Hands-Free Voice Control</span>
              )}
            </p>
            <p className="text-[11px] text-slate-300 truncate max-w-[280px]">
              {voiceTranscript ? `"${voiceTranscript}"` : voiceStatus}
            </p>
          </div>
        </div>

        {isListening && (
          <div className="flex items-center gap-1">
            <span className="w-1 h-3 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1 h-5 bg-indigo-300 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1 h-4 bg-indigo-400 rounded-full animate-bounce"></span>
          </div>
        )}
      </div>

      {/* Mini Tabs */}
      <div className="flex border-b border-slate-200 bg-slate-50 px-3 pt-2">
        <button
          onClick={() => setActiveTab('chat')}
          className={`px-3 py-2 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'chat'
              ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Assistant Chat
        </button>
        <button
          onClick={() => setActiveTab('budget')}
          className={`px-3 py-2 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'budget'
              ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          Live Budget (${totalCalculated.toFixed(2)})
        </button>
        <button
          onClick={() => setActiveTab('voice_commands')}
          className={`px-3 py-2 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'voice_commands'
              ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Headphones className="w-3.5 h-3.5" />
          Voice Commands
        </button>
      </div>

      {/* Body: Live Budget Tab */}
      {activeTab === 'budget' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-slate-400">Total Calculated</span>
              <span className={`text-lg font-bold ${isOverBudget ? 'text-rose-600' : 'text-slate-900'}`}>
                ${totalCalculated.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Target Budget</span>
              <span className="font-semibold text-slate-800">${targetBudget.toFixed(2)}</span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  isOverBudget ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, (totalCalculated / (targetBudget || 1)) * 100)}%` }}
              ></div>
            </div>

            {isOverBudget && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-center justify-between">
                <span>Over budget by ${(totalCalculated - targetBudget).toFixed(2)}</span>
                <button
                  onClick={onAutoRebalance}
                  className="px-2.5 py-1 bg-rose-600 text-white rounded font-bold hover:bg-rose-700"
                >
                  Auto Rebalance
                </button>
              </div>
            )}
          </div>

          {currentPlan?.budgetBreakdown && (
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Category Totals</h4>
              <div className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                <span className="text-slate-600">🍕 Food & Refreshments</span>
                <span className="font-bold text-slate-900">${currentPlan.budgetBreakdown.foodDrink.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                <span className="text-slate-600">🎉 Tableware & Decor</span>
                <span className="font-bold text-slate-900">${currentPlan.budgetBreakdown.decorTableware.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-600">🧊 Essentials & Ice</span>
                <span className="font-bold text-slate-900">${currentPlan.budgetBreakdown.essentials.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 space-y-2">
            <h4 className="text-xs font-bold text-indigo-900">⚡ Quick Agent Actions</h4>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => onSendMessage('Swap items to Cymbal Everyday Value store brands')}
                className="w-full text-left px-3 py-2 bg-white hover:bg-indigo-100 border border-indigo-200 rounded-lg text-xs font-medium text-indigo-800 transition-colors shadow-2xs"
              >
                🏷️ Swap all items to Store Brand (Save ~20%)
              </button>
              <button
                onClick={() => onSendMessage('Add 2 extra bags of party ice')}
                className="w-full text-left px-3 py-2 bg-white hover:bg-indigo-100 border border-indigo-200 rounded-lg text-xs font-medium text-indigo-800 transition-colors shadow-2xs"
              >
                🧊 Add 2 Extra Bags of Party Ice
              </button>
              <button
                onClick={() => onSendMessage('Make all party refreshments 100% plant-based and vegan')}
                className="w-full text-left px-3 py-2 bg-white hover:bg-indigo-100 border border-indigo-200 rounded-lg text-xs font-medium text-indigo-800 transition-colors shadow-2xs"
              >
                🌱 Switch Food to Plant-Based & Vegan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Body: Voice Commands Help Tab */}
      {activeTab === 'voice_commands' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 text-xs">
          <div className="bg-indigo-600 text-white p-4 rounded-xl shadow-sm space-y-2">
            <h4 className="font-bold text-sm flex items-center gap-1.5">
              <Mic className="w-4 h-4" /> Hands-Free Voice Control Guide
            </h4>
            <p className="text-indigo-100 text-xs leading-relaxed">
              With the microphone active, you can complete the entire CymbalMart party planning and checkout journey without touching your keyboard.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Event Creation Commands</h4>
            <ul className="space-y-2 text-slate-600">
              <li className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                🗣️ <span className="font-semibold text-slate-900">"Plan a children's birthday party with 15 guests superhero theme"</span>
              </li>
              <li className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                🗣️ <span className="font-semibold text-slate-900">"Plan a corporate team event with 50 guests professional theme"</span>
              </li>
              <li className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                🗣️ <span className="font-semibold text-slate-900">"Plan an outdoor wedding with 100 guests garden outdoor theme"</span>
              </li>
              <li className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                🗣️ <span className="font-semibold text-slate-900">"Plan a tropical birthday party with 20 guests"</span>
              </li>
            </ul>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">List & Budget Commands</h4>
            <ul className="space-y-2 text-slate-600">
              <li className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                🗣️ <span className="font-semibold text-slate-900">"Add 2 bags of ice"</span>
              </li>
              <li className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                🗣️ <span className="font-semibold text-slate-900">"Swap to cheaper store brand"</span>
              </li>
              <li className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                🗣️ <span className="font-semibold text-slate-900">"Auto rebalance my budget"</span>
              </li>
              <li className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                🗣️ <span className="font-semibold text-slate-900">"What is my total budget?"</span>
              </li>
              <li className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                🗣️ <span className="font-semibold text-slate-900">"Go to review list" / "Go to checkout"</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Body: Chat Tab */}
      {activeTab === 'chat' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          
          {/* Quick chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => onSendMessage('Add 2 extra bags of ice and party cooler')}
              className="text-[11px] px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 hover:text-indigo-700 rounded-full whitespace-nowrap shadow-xs transition-colors shrink-0"
            >
              + Add Ice & Cooler
            </button>
            <button
              onClick={() => onSendMessage('Swap to Cymbal Everyday Value store brands')}
              className="text-[11px] px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 hover:text-indigo-700 rounded-full whitespace-nowrap shadow-xs transition-colors shrink-0"
            >
              🏷️ Store Brand Swap
            </button>
            <button
              onClick={() => onSendMessage('Adjust items for vegan and gluten-free guests')}
              className="text-[11px] px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 hover:text-indigo-700 rounded-full whitespace-nowrap shadow-xs transition-colors shrink-0"
            >
              🌱 Vegan / Gluten-Free
            </button>
          </div>

          {/* Messages */}
          {chatMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                    C
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-br-xs shadow-xs'
                      : 'bg-white text-slate-800 rounded-bl-xs border border-slate-200 shadow-2xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  
                  {msg.advice && (
                    <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] text-indigo-900 bg-indigo-50 p-2 rounded-lg">
                      💡 {msg.advice}
                    </div>
                  )}

                  <span
                    className={`block text-[10px] mt-1 ${
                      isUser ? 'text-indigo-200 text-right' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {isAgentThinking && (
            <div className="flex gap-2.5 justify-start items-center">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                C
              </div>
              <div className="bg-white border border-slate-200 text-slate-600 rounded-2xl rounded-bl-xs p-2.5 text-xs flex items-center gap-2 shadow-2xs">
                <div className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Recalculating CymbalMart shopping items & budget...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      )}

      {/* Bottom Input with Voice Mic and Send */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-white shrink-0">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-1.5 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500">
          <button
            type="button"
            onClick={toggleListening}
            className={`p-2 rounded-xl transition-all ${
              isListening
                ? 'bg-rose-600 text-white ring-2 ring-rose-400 animate-pulse'
                : 'text-slate-500 hover:text-indigo-600 hover:bg-slate-200/60'
            }`}
            title="Toggle voice mic"
          >
            {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>

          <input
            id="input-assistant-chat"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? "Listening... or type message..." : "Ask CymbalMart Assistant: 'Add ice', 'Swap to store brand'..."}
            className="flex-1 bg-transparent px-2 text-xs text-slate-900 outline-none"
            disabled={isAgentThinking}
          />

          <button
            id="btn-assistant-send"
            type="submit"
            disabled={!inputText.trim() || isAgentThinking}
            className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
