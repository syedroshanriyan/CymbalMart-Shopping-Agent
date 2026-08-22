import React from 'react';
import { TimelineMilestone } from '../types';
import { CheckCircle2, Clock, Sparkles, Lightbulb, CheckSquare } from 'lucide-react';

interface TimelineViewProps {
  timeline: TimelineMilestone[];
  onToggleTask: (phaseIndex: number, taskId: string) => void;
  proTips?: string[];
  eventTitle: string;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  timeline,
  onToggleTask,
  proTips = [],
  eventTitle
}) => {
  const totalTasks = timeline.reduce((sum, phase) => sum + phase.tasks.length, 0);
  const completedTasks = timeline.reduce(
    (sum, phase) => sum + phase.tasks.filter((t) => t.completed).length,
    0
  );
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="flex-1 flex flex-col gap-6 overflow-y-auto p-6 bg-slate-50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Party Countdown & Prep Timeline</h2>
          <p className="text-slate-500 text-sm">
            Step-by-step stress-free milestone schedule for <span className="font-semibold text-slate-700">{eventTitle}</span>.
          </p>
        </div>

        {/* Progress pill */}
        <div className="flex items-center gap-3 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-xs shrink-0">
          <div className="flex flex-col text-right">
            <span className="text-xs font-bold text-slate-700">{completedTasks} of {totalTasks} Tasks</span>
            <span className="text-[10px] text-slate-400">{progressPercent}% Ready</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center relative">
            <svg className="w-9 h-9 transform -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="14"
                stroke="currentColor"
                strokeWidth="3"
                className="text-slate-200"
                fill="transparent"
              />
              <circle
                cx="18"
                cy="18"
                r="14"
                stroke="currentColor"
                strokeWidth="3"
                className="text-indigo-600 transition-all duration-500"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 14}
                strokeDashoffset={2 * Math.PI * 14 * (1 - progressPercent / 100)}
              />
            </svg>
            <span className="text-[10px] font-bold text-indigo-700 absolute">
              {progressPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* Timeline Phases */}
      <div className="grid grid-cols-1 gap-4">
        {timeline.map((milestone, pIdx) => {
          const isAllDone = milestone.tasks.length > 0 && milestone.tasks.every(t => t.completed);
          return (
            <div
              key={milestone.phase}
              className={`p-5 rounded-2xl border transition-all ${
                isAllDone
                  ? 'bg-slate-50/70 border-emerald-200 shadow-2xs'
                  : 'bg-white border-slate-200/80 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    isAllDone ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-50 text-indigo-600'
                  }`}>
                    <Clock className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-base text-slate-900">{milestone.phase}</h3>
                </div>
                <span className="text-xs font-semibold text-slate-400">
                  {milestone.tasks.filter(t => t.completed).length} / {milestone.tasks.length} Done
                </span>
              </div>

              <div className="space-y-2.5">
                {milestone.tasks.map((task) => (
                  <label
                    key={task.id}
                    className={`flex items-start gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${
                      task.completed ? 'bg-emerald-50/40 text-slate-400' : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(pIdx, task.id)}
                      className="mt-0.5 w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 accent-indigo-600 cursor-pointer"
                    />
                    <span className={`text-sm ${task.completed ? 'line-through text-slate-400' : 'font-medium'}`}>
                      {task.text}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pro Hosting Tips */}
      {proTips.length > 0 && (
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-base">Host Concierge Pro-Tips</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {proTips.map((tip, idx) => (
              <div key={idx} className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60 text-xs text-slate-300 leading-relaxed flex items-start gap-2">
                <span className="text-indigo-400 font-bold">#{idx + 1}</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
