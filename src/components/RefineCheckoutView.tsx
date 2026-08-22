import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  ShoppingBag,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Truck,
  Store,
  CreditCard,
  Printer,
  Share2,
  ChevronRight,
  ShieldCheck,
  Check,
  RotateCcw,
  Sparkle,
  ArrowRightLeft,
  DollarSign,
  TrendingDown,
  Info,
  Copy,
  Plus,
  Mic,
  MicOff,
  Bot,
} from 'lucide-react';
import { PartyPlan, PartyItem, ChatMessage } from '../types';
import { QUICK_AGENT_PROMPTS } from '../data/presets';

interface RefineCheckoutViewProps {
  plan: PartyPlan;
  onUpdatePlan: (updatedPlan: PartyPlan) => void;
  chatMessages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  isAgentThinking: boolean;
  onReturnToDefine: () => void;
}

export const RefineCheckoutView: React.FC<RefineCheckoutViewProps> = ({
  plan,
  onUpdatePlan,
  chatMessages,
  onSendMessage,
  isAgentThinking,
  onReturnToDefine,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [prepTasks, setPrepTasks] = useState(plan.prepTimeline || []);
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [deliverySlot, setDeliverySlot] = useState('Tomorrow, 10:00 AM - 12:00 PM (1-hr Window)');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition for in-view chat
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        setInputText(transcript);
        if (event.results[0].isFinal) {
          setIsListening(false);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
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
        console.warn(err);
      }
    }
  };

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAgentThinking]);

  // Sync timeline
  useEffect(() => {
    if (plan.prepTimeline) {
      setPrepTasks(plan.prepTimeline);
    }
  }, [plan.prepTimeline]);

  const totalCalculated = plan.items.reduce((sum, item) => sum + item.estimatedTotal, 0);
  const targetBudget = plan.budgetBreakdown?.targetBudget || plan.budget || 250;
  const deliveryFee = fulfillmentType === 'delivery' ? (totalCalculated > 75 ? 0 : 5.99) : 0;
  const estimatedTax = +(totalCalculated * 0.0825).toFixed(2);
  const finalTotal = +(totalCalculated + deliveryFee + estimatedTax).toFixed(2);

  const toggleTask = (index: number) => {
    const updated = prepTasks.map((t, idx) => {
      if (idx === index) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    setPrepTasks(updated);
    onUpdatePlan({ ...plan, prepTimeline: updated });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isAgentThinking) return;
    const msg = inputText.trim();
    setInputText('');
    await onSendMessage(msg);
  };

  const handleQuickPrompt = async (promptText: string) => {
    if (isAgentThinking) return;
    await onSendMessage(promptText);
  };

  const handleFinalizeOrder = () => {
    setIsCheckingOut(true);
    setTimeout(() => {
      setIsCheckingOut(false);
      setOrderId(`CYM-ORD-${Math.floor(100000 + Math.random() * 900000)}`);
      setOrderPlaced(true);
    }, 1200);
  };

  const handleCopyShoppingList = () => {
    const listText = `🎉 CymbalMart Party Plan: ${plan.theme || plan.partyType}\nGuests: ${plan.guestCount} | Budget: $${targetBudget}\n\nItems:\n` +
      plan.items.map(i => `• ${i.quantity}x ${i.name} ($${i.estimatedTotal.toFixed(2)})`).join('\n') +
      `\n\nTotal: $${finalTotal.toFixed(2)}`;
    
    navigator.clipboard.writeText(listText);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="flex-1 overflow-hidden bg-slate-50 flex flex-col md:flex-row">
      
      {/* Left Column: Interactive AI Refinement Chat */}
      <div className="w-full md:w-1/2 lg:w-7/12 border-r border-slate-200 bg-white flex flex-col h-full overflow-hidden">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shadow-indigo-200">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">CymbalMart Assistant</h3>
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                  Active Co-Planner
                </span>
              </div>
              <p className="text-xs text-slate-500">Ask to adjust budget, swap dietary recipes, or add party essentials hands-free</p>
            </div>
          </div>

          <div className="text-right hidden sm:block">
            <span className="text-xs font-bold text-slate-900">${totalCalculated.toFixed(2)}</span>
            <p className="text-[10px] text-slate-400">Target: ${targetBudget}</p>
          </div>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="p-3 bg-slate-50/50 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <Sparkles className="w-3 h-3 text-indigo-600" />
            <span>Agent Quick Refinements:</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {QUICK_AGENT_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                disabled={isAgentThinking}
                onClick={() => handleQuickPrompt(prompt)}
                className="text-[11px] px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 rounded-lg whitespace-nowrap transition-all shadow-xs shrink-0 disabled:opacity-50 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {chatMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                    P
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-br-xs shadow-xs'
                      : 'bg-slate-100 text-slate-800 rounded-bl-xs border border-slate-200'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  
                  {msg.advice && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/60 text-xs text-indigo-900 bg-indigo-50/70 p-2 rounded-lg flex items-start gap-1.5">
                      <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                      <span>{msg.advice}</span>
                    </div>
                  )}

                  <span
                    className={`block text-[10px] mt-1.5 ${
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
            <div className="flex gap-3 justify-start items-center">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                P
              </div>
              <div className="bg-slate-100 border border-slate-200 text-slate-600 rounded-2xl rounded-bl-xs p-3 text-xs flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Analyzing CymbalMart inventory & optimizing your plan...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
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
              title="Voice control mic"
            >
              {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            <input
              id="input-agent-chat"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isListening ? "Listening... speak hands-free..." : "Ask CymbalMart Assistant: 'Cut $20 off drinks', 'Add vegan snacks', 'Need more ice'..."}
              className="flex-1 bg-transparent px-2 text-xs sm:text-sm text-slate-900 outline-none"
              disabled={isAgentThinking}
            />
            <button
              id="btn-send-agent-chat"
              type="submit"
              disabled={!inputText.trim() || isAgentThinking}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Right Column: Shopping Cart, Prep Timeline & Checkout Confirmation */}
      <div className="w-full md:w-1/2 lg:w-5/12 bg-slate-50 flex flex-col h-full overflow-y-auto p-4 sm:p-6 space-y-6">
        
        {orderPlaced ? (
          /* Order Confirmation Screen */
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-emerald-200 shadow-md space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <span className="text-xs uppercase tracking-wider font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full inline-block">
                Order Confirmed & Scheduled
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Party Ready with CymbalMart!
              </h2>
              <p className="text-xs text-slate-600">
                Confirmation #{orderId} • Sent to your linked account
              </p>
            </div>

            {/* Scheduled Slot Summary */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Fulfillment Type:</span>
                <span className="font-bold text-slate-900 uppercase">
                  {fulfillmentType === 'delivery' ? '🚗 Contactless Delivery' : '🏪 Supercenter Pickup'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Time Window:</span>
                <span className="font-semibold text-indigo-700">{deliverySlot}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Store Location:</span>
                <span className="font-medium text-slate-800">CymbalMart Supercenter #104</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-900">Total Billed:</span>
                <span className="font-extrabold text-indigo-600 text-sm">${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2">
              <button
                onClick={handleCopyShoppingList}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Copied Full Shopping Plan to Clipboard!' : 'Copy Plan & Recipe List'}</span>
              </button>

              <button
                onClick={onReturnToDefine}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Plan Another Event</span>
              </button>
            </div>
          </div>
        ) : (
          /* Pre-Checkout Cart & Timeline View */
          <>
            {/* Live Cart Summary Box */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-6 bg-indigo-600 rounded-full"></span>
                  <h3 className="text-base font-bold text-slate-900">Final Shopping Bag</h3>
                </div>
                <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                  {plan.items.length} Items
                </span>
              </div>

              {/* Items Mini List */}
              <div className="max-h-48 overflow-y-auto space-y-2.5 pr-1">
                {plan.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                    <div className="flex-1 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-800">{item.name}</span>
                        {item.isEssential && (
                          <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1 rounded">Must-Have</span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        Qty: {item.quantity} {item.unit} • ${item.unitPrice.toFixed(2)} ea
                      </span>
                    </div>
                    <span className="font-bold text-slate-900 shrink-0">
                      ${item.estimatedTotal.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Calculations */}
              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">${totalCalculated.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (8.25%)</span>
                  <span>${estimatedTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Fulfillment Fee ({fulfillmentType})</span>
                  <span>{deliveryFee === 0 ? <strong className="text-emerald-600">FREE</strong> : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between font-bold text-base text-slate-900 pt-2 border-t border-slate-100">
                  <span>Estimated Total</span>
                  <span className="text-indigo-600">${finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Fulfillment Method Selector */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Delivery / Pickup Options
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('delivery')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      fulfillmentType === 'delivery'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Store Delivery</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillmentType('pickup')}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      fulfillmentType === 'pickup'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Free Curbside</span>
                  </button>
                </div>

                <select
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Today, 4:00 PM - 6:00 PM (Express 2-hr)">⚡ Today, 4:00 PM - 6:00 PM (Express 2-hr)</option>
                  <option value="Tomorrow, 10:00 AM - 12:00 PM (1-hr Window)">Tomorrow, 10:00 AM - 12:00 PM (Morning)</option>
                  <option value="Tomorrow, 2:00 PM - 4:00 PM (Afternoon)">Tomorrow, 2:00 PM - 4:00 PM (Afternoon)</option>
                  <option value={`${plan.eventDate || 'Saturday'} Party Morning, 9:00 AM - 11:00 AM`}>
                    🎉 {plan.eventDate || 'Saturday Party'} Morning, 9:00 AM - 11:00 AM
                  </option>
                </select>
              </div>

              {/* Checkout Button */}
              <button
                id="btn-checkout-all-items"
                onClick={handleFinalizeOrder}
                disabled={isCheckingOut || plan.items.length === 0}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl font-bold shadow-md shadow-indigo-200 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isCheckingOut ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing CymbalMart Cart...</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Place Order & Checkout (${finalTotal.toFixed(2)})</span>
                  </>
                )}
              </button>

              <p className="text-[10px] text-center text-slate-400 uppercase tracking-widest">
                Secured by CymbalPay • 100% Freshness Guarantee
              </p>
            </div>

            {/* Event Host Prep Timeline & Checklist */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-sm font-bold text-slate-900">Host Event Prep Timeline</h4>
                </div>
                <span className="text-[11px] text-slate-400">
                  {prepTasks.filter(t => t.completed).length}/{prepTasks.length} Done
                </span>
              </div>

              <div className="space-y-2">
                {prepTasks.map((task, idx) => (
                  <div
                    key={idx}
                    onClick={() => toggleTask(idx)}
                    className={`p-3 rounded-xl border text-xs flex items-start gap-3 cursor-pointer transition-all ${
                      task.completed
                        ? 'bg-slate-50 border-slate-200 opacity-60 line-through'
                        : 'bg-white border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!!task.completed}
                      onChange={() => {}}
                      className="accent-indigo-600 mt-0.5 rounded w-4 h-4"
                    />
                    <div className="flex-1">
                      <span className="font-bold text-indigo-700 block text-[11px]">
                        {task.timeWindow} ({task.category})
                      </span>
                      <p className="text-slate-700 leading-snug mt-0.5">{task.task}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pro Hosting Tips */}
            {plan.proTips && plan.proTips.length > 0 && (
              <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-indigo-900">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>CymbalMart AI Host Secrets</span>
                </div>
                <ul className="space-y-1 text-slate-700 list-disc list-inside">
                  {plan.proTips.map((tip, i) => (
                    <li key={i} className="leading-relaxed">{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
};
