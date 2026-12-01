import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { Badge } from '../ui';

export const TaskCalendarView = ({
  tasks = [],
  onTaskClick,
  onDayClick,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // First day of current month (0-6)
  const firstDayIndex = new Date(year, month, 1).getDay();
  // Total days in current month
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  // Total days in previous month
  const totalDaysInPrevMonth = new Date(year, month, 0).getDate();

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Map tasks to dates string YYYY-MM-DD
  const tasksByDate = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      if (t.dueDate) {
        const d = new Date(t.dueDate);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
          2,
          '0'
        )}-${String(d.getDate()).padStart(2, '0')}`;
        if (!map[key]) map[key] = [];
        map[key].push(t);
      }
    });
    return map;
  }, [tasks]);

  // Generate calendar days matrix
  const days = [];

  // Previous month padding days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    days.push({
      day: totalDaysInPrevMonth - i,
      month: month - 1,
      year: month === 0 ? year - 1 : year,
      isCurrentMonth: false,
    });
  }

  // Current month days
  for (let i = 1; i <= totalDaysInMonth; i++) {
    days.push({
      day: i,
      month,
      year,
      isCurrentMonth: true,
    });
  }

  // Next month padding days to complete 35 or 42 cells
  const remainingCells = (7 - (days.length % 7)) % 7;
  for (let i = 1; i <= remainingCells; i++) {
    days.push({
      day: i,
      month: month + 1,
      year: month === 11 ? year + 1 : year,
      isCurrentMonth: false,
    });
  }

  const today = new Date();
  const isToday = (d, m, y) =>
    d === today.getDate() &&
    m === today.getMonth() &&
    y === today.getFullYear();

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs space-y-4 dark:bg-slate-900 dark:border-slate-800/80">
      {/* Month Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl dark:bg-indigo-950/40 dark:text-indigo-400">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-800 tracking-tight dark:text-slate-100">
              {monthNames[month]} {year}
            </h3>
            <p className="text-xs text-slate-400">
              Tasks visualized by scheduled deliverable due dates
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToday}
            className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors dark:text-slate-300 dark:hover:text-indigo-400 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:border-slate-800"
          >
            Today
          </button>
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-0.5 dark:bg-slate-800/60 dark:border-slate-800">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white transition-colors cursor-pointer dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-900"
              title="Previous Month"
              aria-label="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white transition-colors cursor-pointer dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-900"
              title="Next Month"
              aria-label="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Weekday Names Header */}
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-black uppercase tracking-wider text-slate-400 pb-1">
        <span>Sun</span>
        <span>Mon</span>
        <span>Tue</span>
        <span>Wed</span>
        <span>Thu</span>
        <span>Fri</span>
        <span>Sat</span>
      </div>

      {/* Monthly Days Grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((item, index) => {
          const dateKey = `${item.year}-${String(item.month + 1).padStart(
            2,
            '0'
          )}-${String(item.day).padStart(2, '0')}`;
          const dayTasks = tasksByDate[dateKey] || [];
          const currentDay = isToday(item.day, item.month, item.year);

          return (
            <div
              key={index}
              onClick={() => onDayClick && onDayClick(dateKey)}
              className={`min-h-[110px] sm:min-h-[125px] rounded-2xl border p-2 flex flex-col justify-between transition-all group cursor-pointer ${
                item.isCurrentMonth
                  ? 'bg-slate-50/60 border-slate-200/80 hover:bg-indigo-50/20 dark:hover:bg-indigo-950/30 hover:border-indigo-200 dark:bg-slate-800/60 dark:border-slate-800/80 dark:hover:border-indigo-800'
                  : 'bg-slate-50/20 border-slate-100 text-slate-300 dark:bg-slate-800/60 dark:border-slate-800'
              } ${currentDay ? 'ring-2 ring-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-950/30 border-indigo-300 dark:border-indigo-700' : ''}`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-black w-6 h-6 flex items-center justify-center rounded-full ${
                    currentDay
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : item.isCurrentMonth
                      ? 'text-slate-700 dark:text-slate-300'
                      : 'text-slate-300'
                  }`}
                >
                  {item.day}
                </span>

                {onDayClick && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDayClick(dateKey);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-indigo-600 p-0.5 rounded transition-opacity dark:hover:text-indigo-400"
                    title="Add task on this date"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Day Tasks List */}
              <div className="space-y-1 my-1 overflow-y-auto max-h-20">
                {dayTasks.slice(0, 3).map((t) => (
                  <div
                    key={t._id}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onTaskClick) onTaskClick(t);
                    }}
                    className="p-1 rounded-md bg-white border border-slate-200 shadow-2xs hover:border-indigo-300 hover:text-indigo-600 transition-all text-[10px] font-semibold text-slate-700 truncate flex items-center gap-1 dark:bg-slate-900 dark:border-slate-800 dark:hover:border-indigo-700 dark:hover:text-indigo-400 dark:text-slate-300"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          t.projectId?.color ||
                          (t.priority === 'urgent' ? '#f43f5e' : '#6366f1'),
                      }}
                    />
                    <span className="truncate">{t.title}</span>
                  </div>
                ))}
                {dayTasks.length > 3 && (
                  <span className="text-[10px] font-bold text-indigo-600 pl-1 block dark:text-indigo-400">
                    +{dayTasks.length - 3} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
