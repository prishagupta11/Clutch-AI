export const formatLocalDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const parseLocalDate = (dateStr: string): Date => {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
};

export const isValidDateString = (dateStr: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = parseLocalDate(dateStr);
  return !isNaN(parsed.getTime()) && formatLocalDate(parsed) === dateStr;
};

export const formatCurrentTimeLabel = (date = new Date()): string => {
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutes} ${period}`;
};

export const formatSlotTime = (hour24: number, minute = 0): string => {
  const period = hour24 >= 12 ? "PM" : "AM";
  const displayHour = hour24 % 12 || 12;
  return `${displayHour.toString().padStart(2, "0")}:${minute
    .toString()
    .padStart(2, "0")} ${period}`;
};

export const parseTimeToMinutes = (timeStr?: string): number => {
  if (!timeStr) return 0;
  const clean = timeStr.trim().toUpperCase();
  const isPM = clean.includes("PM");
  const isAM = clean.includes("AM");
  const [hStr, mStr] = clean.replace("AM", "").replace("PM", "").trim().split(":");
  let h = parseInt(hStr, 10) || 0;
  const m = parseInt(mStr, 10) || 0;
  if (isPM && h < 12) h += 12;
  if (isAM && h === 12) h = 0;
  return h * 60 + m;
};

export const parseDateTimeToISO = (dateStr: string, timeStr: string): string => {
  try {
    const minutesTotal = parseTimeToMinutes(timeStr);
    const hours = Math.floor(minutesTotal / 60);
    const minutes = minutesTotal % 60;
    const dateObj = new Date(
      `${dateStr}T${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:00`
    );
    if (isNaN(dateObj.getTime())) {
      const fallback = new Date();
      fallback.setHours(fallback.getHours() + 1);
      return fallback.toISOString();
    }
    return dateObj.toISOString();
  } catch {
    return new Date().toISOString();
  }
};

export const buildCalendarDays = (month: number, year: number) => {
  const days: { dayNumber: number; dateString: string; isToday: boolean }[] = [];
  const safeYear = year >= 1900 && year <= 2100 ? year : new Date().getFullYear();
  const daysInMonth = new Date(safeYear, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(safeYear, month, 1).getDay();
  const localTodayStr = formatLocalDate(new Date());

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${safeYear}-${(month + 1).toString().padStart(2, "0")}-${d
      .toString()
      .padStart(2, "0")}`;
    days.push({
      dayNumber: d,
      dateString: dateStr,
      isToday: dateStr === localTodayStr,
    });
  }

  const emptySlots = Array.from({ length: firstDayOfMonth }, (_, i) => i);
  return { days, emptySlots };
};
