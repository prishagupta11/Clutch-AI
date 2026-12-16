import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Check, PlusCircle, Trash2, X } from "lucide-react";
import { Task, TaskCategory } from "../types";
import { buildCalendarDays, formatSlotTime, parseLocalDate, parseTimeToMinutes } from "../utils/date";

interface CalendarScreenProps {
  tasks: Task[];
  selectedCalDate: string;
  setSelectedCalDate: (date: string) => void;
  calendarMonth: number;
  setCalendarMonth: (month: number) => void;
  calendarYear: number;
  setCalendarYear: (year: number) => void;
  onAddTask: (title: string, category: TaskCategory, date: string, time: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  tasks,
  selectedCalDate,
  setSelectedCalDate,
  calendarMonth,
  setCalendarMonth,
  calendarYear,
  setCalendarYear,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState<TaskCategory>("General");
  const [hour24, setHour24] = useState(14);
  const [minute, setMinute] = useState(0);

  const { days, emptySlots } = buildCalendarDays(calendarMonth, calendarYear);

  const dayAgenda = tasks
    .filter((t) => t.dueDate === selectedCalDate)
    .sort((a, b) => parseTimeToMinutes(a.dueTime) - parseTimeToMinutes(b.dueTime));

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear(calendarYear - 1);
    } else {
      setCalendarMonth(calendarMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear(calendarYear + 1);
    } else {
      setCalendarMonth(calendarMonth + 1);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    onAddTask(taskTitle, taskCategory, selectedCalDate, formatSlotTime(hour24, minute));
    setTaskTitle("");
    setIsAddOpen(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-5 custom-scrollbar">
      {/* Month / Year Header */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 px-3 py-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <button
          onClick={handlePrevMonth}
          aria-label="Previous month"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <select
            value={calendarMonth}
            onChange={(e) => setCalendarMonth(Number(e.target.value))}
            aria-label="Select month"
            className="min-h-[44px] bg-transparent text-slate-900 dark:text-white font-semibold text-base focus:outline-none cursor-pointer"
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={idx} className="bg-white dark:bg-slate-900">
                {m}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1900}
            max={2100}
            aria-label="Calendar year"
            value={calendarYear}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              if (!isNaN(val)) setCalendarYear(val);
            }}
            onBlur={() => {
              if (calendarYear < 1900 || calendarYear > 2100) {
                setCalendarYear(new Date().getFullYear());
              }
            }}
            className="min-h-[44px] w-20 bg-transparent text-slate-900 dark:text-white font-semibold text-base focus:outline-none border-b border-slate-300 dark:border-slate-700 text-center"
          />
        </div>

        <button
          onClick={handleNextMonth}
          aria-label="Next month"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center">
          {emptySlots.map((_, idx) => (
            <div key={`empty-${idx}`} className="aspect-square" />
          ))}

          {days.map((d) => {
            const dayTasks = tasks.filter((t) => t.dueDate === d.dateString);
            const isSelected = selectedCalDate === d.dateString;

            return (
              <button
                key={d.dateString}
                onClick={() => setSelectedCalDate(d.dateString)}
                className={`min-h-[44px] aspect-square rounded-xl relative flex flex-col items-center justify-center transition text-sm font-medium ${
                  isSelected
                    ? "bg-blue-600 text-white font-bold shadow-sm"
                    : d.isToday
                    ? "border-2 border-blue-600 text-blue-600 dark:text-blue-400 font-bold"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <span>{d.dayNumber}</span>
                {dayTasks.length > 0 && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                      isSelected ? "bg-white" : "bg-blue-600 dark:bg-blue-400"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day Agenda */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm">
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {parseLocalDate(selectedCalDate).toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </h3>
          <button
            onClick={() => setIsAddOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add task</span>
          </button>
        </div>

        {dayAgenda.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No tasks scheduled for this date.
          </p>
        ) : (
          <div className="space-y-2.5">
            {dayAgenda.map((t) => (
              <div
                key={t.id}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border transition ${
                  t.isCompleted
                    ? "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-70"
                    : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    onClick={() => onToggleTask(t.id)}
                    aria-label="Toggle task completion"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2 shrink-0"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition ${
                        t.isCompleted
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-slate-400 dark:border-slate-500"
                      }`}
                    >
                      {t.isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium truncate ${
                        t.isCompleted
                          ? "line-through text-slate-400"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {t.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-blue-600 dark:text-blue-400">
                        {t.dueTime}
                      </span>
                      <span>•</span>
                      <span>{t.category}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteTask(t.id)}
                  aria-label="Delete task"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-red-500 rounded-xl transition shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Task Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleManualSubmit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Schedule Task
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Close modal"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                Task title
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder="e.g., Physics problem set"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                  Hour
                </label>
                <select
                  value={hour24}
                  onChange={(e) => setHour24(Number(e.target.value))}
                  className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
                >
                  {Array.from({ length: 24 }, (_, h) => {
                    const period = h >= 12 ? "PM" : "AM";
                    const labelHour = h % 12 || 12;
                    return (
                      <option key={h} value={h}>
                        {labelHour} {period}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                  Minute
                </label>
                <select
                  value={minute}
                  onChange={(e) => setMinute(Number(e.target.value))}
                  className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
                >
                  {[0, 15, 30, 45].map((m) => (
                    <option key={m} value={m}>
                      :{m.toString().padStart(2, "0")}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                Category
              </label>
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value as TaskCategory)}
                className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="General">General</option>
                <option value="University">University</option>
                <option value="Coding">Coding</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={!taskTitle.trim()}
              className="w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition"
            >
              Save to Calendar ({selectedCalDate})
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
