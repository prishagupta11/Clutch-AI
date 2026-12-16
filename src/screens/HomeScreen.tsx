import React, { useState } from "react";
import { Check, Clock, ListTodo, Plus, Trash2, X } from "lucide-react";
import { Task, TaskCategory } from "../types";
import { parseTimeToMinutes } from "../utils/date";

interface HomeScreenProps {
  todayStr: string;
  tasks: Task[];
  onAddTask: (title: string, category: TaskCategory, date: string, time: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const TIME_OPTIONS = [
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  todayStr,
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("General");
  const [time, setTime] = useState("02:00 PM");

  const todayTasks = tasks
    .filter((t) => t.dueDate === todayStr)
    .sort((a, b) => parseTimeToMinutes(a.dueTime) - parseTimeToMinutes(b.dueTime));
  const completedCount = todayTasks.filter((t) => t.isCompleted).length;
  const completionRate =
    todayTasks.length > 0 ? Math.round((completedCount / todayTasks.length) * 100) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(title, category, todayStr, time);
    setTitle("");
    setIsAddOpen(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6 custom-scrollbar relative">
      <div>
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
          {new Date().toLocaleDateString("en-US", { weekday: "long" })}
        </p>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
          {new Date().toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </h2>
      </div>

      {/* Today's Progress */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex justify-between items-center text-sm font-medium">
          <span className="text-slate-600 dark:text-slate-300">Today&apos;s Progress</span>
          <span className="text-blue-600 dark:text-blue-400 font-bold">{completionRate}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {completedCount} of {todayTasks.length} {todayTasks.length === 1 ? "task" : "tasks"} completed
        </p>
      </div>

      {/* Today's Tasks */}
      <div className="space-y-3 pb-24">
        <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          Today&apos;s Tasks
        </h3>

        {todayTasks.length === 0 ? (
          <div className="py-12 px-4 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl bg-white/50 dark:bg-slate-900/50">
            <ListTodo className="w-10 h-10 mx-auto mb-3 text-slate-400" />
            <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
              No tasks for today
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Tap the + button below to add your first task.
            </p>
          </div>
        ) : (
          todayTasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition ${
                task.isCompleted
                  ? "bg-slate-100/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-70"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  onClick={() => onToggleTask(task.id)}
                  aria-label={task.isCompleted ? "Mark task incomplete" : "Mark task complete"}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2 shrink-0"
                >
                  <span
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition ${
                      task.isCompleted
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "border-slate-300 dark:border-slate-600 hover:border-blue-600"
                    }`}
                  >
                    {task.isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
                  </span>
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-base font-medium truncate ${
                      task.isCompleted
                        ? "line-through text-slate-400 dark:text-slate-500"
                        : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2.5 mt-1 text-sm text-slate-500 dark:text-slate-400">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-medium">
                      {task.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs">
                      <Clock className="w-3.5 h-3.5" />
                      {task.dueTime}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onDeleteTask(task.id)}
                aria-label="Delete task"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition shrink-0"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Single Add Button */}
      <button
        onClick={() => setIsAddOpen(true)}
        aria-label="Add task"
        className="fixed md:absolute bottom-24 md:bottom-6 right-5 md:right-6 bg-blue-600 hover:bg-blue-700 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition hover:scale-105 z-30"
      >
        <Plus className="w-7 h-7" />
      </button>

      {isAddOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSubmit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl relative space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Add Today&apos;s Task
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
                placeholder="e.g., Finish lab report"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["University", "Coding", "General"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[44px] rounded-xl text-sm font-medium border transition ${
                      category === cat
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                Time
              </label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={!title.trim()}
              className="w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition"
            >
              Add Task
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
