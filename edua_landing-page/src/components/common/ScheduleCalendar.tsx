import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

interface ScheduleCalendarProps {
  dates: string[];
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
  totalCount: number;
}

export function ScheduleCalendar({
  dates,
  selectedDate,
  onSelectDate,
  totalCount,
}: ScheduleCalendarProps) {
  const [calMonth, setCalMonth] = useState(() => {
    const first = dates.find(Boolean);
    return first ? first.slice(0, 7) : new Date().toISOString().slice(0, 7);
  });

  const countByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const raw of dates) {
      const d = String(raw || '').slice(0, 10);
      if (d) map[d] = (map[d] || 0) + 1;
    }
    return map;
  }, [dates]);

  const calendarDays = useMemo(() => {
    const [yStr, mStr] = calMonth.split('-');
    const year = Number(yStr);
    const monthIdx = Number(mStr) - 1;
    const firstDay = new Date(year, monthIdx, 1);
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;
    const cells: Array<{ date: string | null; day: number | null }> = [];
    for (let i = 0; i < startOffset; i++) cells.push({ date: null, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(monthIdx + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push({ date: `${year}-${mm}-${dd}`, day: d });
    }
    return cells;
  }, [calMonth]);

  const shiftMonth = (delta: number) => {
    const [yStr, mStr] = calMonth.split('-');
    const dt = new Date(Number(yStr), Number(mStr) - 1 + delta, 1);
    setCalMonth(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`);
  };

  return (
    <div className="rounded-2xl border border-slate-200/85 bg-white p-4 sm:p-5 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-[#142d88]" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Kalender Jadwal
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[130px] text-center text-xs sm:text-sm font-extrabold text-slate-900">
              {new Date(`${calMonth}-01T00:00:00`).toLocaleDateString('id-ID', {
                month: 'long',
                year: 'numeric',
              })}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              const today = new Date().toISOString().slice(0, 10);
              setCalMonth(today.slice(0, 7));
              onSelectDate(today);
            }}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
          >
            Hari Ini
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(null)}
            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
              selectedDate === null
                ? 'bg-[#142d88] text-white'
                : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Semua ({totalCount})
          </button>
        </div>
      </div>

      <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-400">
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((h) => (
          <div key={h} className="py-1">
            {h}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {calendarDays.map((cell, idx) => {
          if (!cell.date || !cell.day) {
            return <div key={`empty-${idx}`} className="h-11 rounded-lg bg-slate-50/50" />;
          }
          const cnt = countByDate[cell.date] || 0;
          const isSelected = selectedDate === cell.date;
          return (
            <button
              key={cell.date}
              type="button"
              onClick={() => onSelectDate(isSelected ? null : cell.date!)}
              className={`flex h-11 flex-col items-center justify-center rounded-lg border text-xs transition ${
                isSelected
                  ? 'border-[#142d88] bg-[#142d88] text-white shadow-xs'
                  : 'border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <span className="font-bold leading-none">{cell.day}</span>
              {cnt > 0 && (
                <span
                  className={`mt-1 rounded-full px-1.5 text-[9px] font-extrabold leading-tight ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-blue-50 text-[#142d88]'
                  }`}
                >
                  {cnt} kelas
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
