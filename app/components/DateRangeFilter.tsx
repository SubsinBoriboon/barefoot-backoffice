'use client';

import { CalendarIcon } from './icons';

interface DateRangeFilterProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  className?: string;
}

export default function DateRangeFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  className = '',
}: DateRangeFilterProps) {
  return (
    <div className={`flex items-center gap-2 bg-white p-1 rounded-xl border border-[#e5e5e5] shadow-sm ${className}`}>
      <div className="relative flex-1 min-w-[140px]">
        <input
          type="date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="w-full h-[38px] pl-9 pr-3 rounded-lg border border-transparent hover:border-[#d0d5dd] focus:border-[#ffc627] focus:ring-1 focus:ring-[#ffc627]/20 outline-none text-sm transition-all"
        />
        <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#667085]" />
      </div>
      <span className="text-gray-400 text-sm">ถึง</span>
      <div className="relative flex-1 min-w-[140px]">
        <input
          type="date"
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="w-full h-[38px] pl-9 pr-3 rounded-lg border border-transparent hover:border-[#d0d5dd] focus:border-[#ffc627] focus:ring-1 focus:ring-[#ffc627]/20 outline-none text-sm transition-all"
        />
        <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#667085]" />
      </div>
    </div>
  );
}
