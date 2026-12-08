"use client";

import { useEffect, useMemo, useState } from "react";
import { getDaysInMonth } from "@/lib/dateUtils";
import type { Item } from "@/hooks/useGroupData";



type Props = {
  items: Item[];
  selectedMonth: string;
};

export default function CalendarView({ items, selectedMonth }: Props) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    setSelectedDate(null);
  }, [selectedMonth]);

  const [year, month] = selectedMonth.split("-").map(Number);
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = getDaysInMonth(year, month);
  const days: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

  const dailyTotals = useMemo(() => {
    const totals = new Map<string, { income: number; expense: number }>();

    for (const item of items) {
      const current = totals.get(item.date) ?? { income: 0, expense: 0 };
      if (item.type === "income") {
        current.income += Number(item.amount);
      } else {
        current.expense += Number(item.amount);
      }
      totals.set(item.date, current);
    }

    return totals;
  }, [items]);

  const activeItems = useMemo(
    () =>
      selectedDate
        ? items.filter((item) => item.date === `${selectedMonth}-${selectedDate}`)
        : [],
    [items, selectedDate, selectedMonth]
  );

  return (
    <>
      <div className="rounded-2xl border border-gray-100 bg-white p-2.5 shadow-sm sm:p-4">
        <div className="mb-2 grid grid-cols-7 gap-1 text-center">
          {weekDays.map((day, index) => (
            <div
              key={day}
              className={`py-1 text-xs font-bold ${
                index === 0
                  ? "text-red-500"
                  : index === 6
                    ? "text-[#9145c9]"
                    : "text-gray-500"
              }`}
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="p-2" />;
            }

            const dayString = String(day).padStart(2, "0");
            const fullDate = `${selectedMonth}-${dayString}`;
            const totals = dailyTotals.get(fullDate);
            const isSelected = selectedDate === dayString;

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDate(isSelected ? null : dayString)}
                aria-pressed={isSelected}
                className={`flex min-h-[60px] flex-col items-start justify-between rounded-xl border p-1 text-left transition-all sm:min-h-[76px] sm:p-1.5 ${
                  isSelected
                    ? "border-[#9145c9] bg-[#9145c9]/10"
                    : "border-gray-50 hover:bg-gray-50"
                }`}
              >
                <span
                  className={`text-xs font-bold ${
                    index % 7 === 0
                      ? "text-red-500"
                      : index % 7 === 6
                        ? "text-[#9145c9]"
                        : "text-gray-700"
                  }`}
                >
                  {day}
                </span>

                <div className="w-full space-y-0.5 overflow-hidden text-right text-[9px] font-semibold sm:text-[10px]">
                  {totals?.income ? (
                    <p className="truncate text-[#9145c9]">
                      +{totals.income.toLocaleString()}
                    </p>
                  ) : null}
                  {totals?.expense ? (
                    <p className="truncate text-red-500">
                      -{totals.expense.toLocaleString()}
                    </p>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div className="mt-3 rounded-2xl border border-gray-100 bg-white p-3 text-gray-900 shadow-sm sm:mt-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
            <h4 className="text-sm font-extrabold">
              📅 {selectedMonth}-{selectedDate} 상세 내역
            </h4>
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="min-h-9 shrink-0 rounded-lg px-2 text-xs font-medium text-gray-400 hover:bg-gray-50 hover:text-gray-500"
            >
              닫기
            </button>
          </div>

          <div className="space-y-3">
            {activeItems.map((item) => (
              <div
                key={item.id}
                className="flex min-w-0 items-start justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50/50 p-3"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="break-words text-sm font-bold">{item.name}</p>
                  {item.memo && (
                    <p className="break-words text-xs text-gray-500">📝 {item.memo}</p>
                  )}
                  <p className="text-[11px] text-gray-500">{item.category}</p>
                </div>
                <div
                  className={`shrink-0 whitespace-nowrap text-xs font-extrabold sm:text-sm ${
                    item.type === "income" ? "text-[#9145c9]" : "text-red-500"
                  }`}
                >
                  {item.type === "income" ? "+" : "-"} ₩
                  {Number(item.amount).toLocaleString()}
                </div>
              </div>
            ))}

            {activeItems.length === 0 && (
              <p className="py-6 text-center text-xs font-medium text-gray-400">
                선택한 날짜에 등록된 내역이 없습니다.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
