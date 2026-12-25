"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader, Button } from "@/components";
import { DEMO_EVENTS } from "@/lib/demo/data";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export default function CalendarPage() {
  // Sample events are in December 2026, so open on that month
  const [cursor, setCursor] = useState({ year: 2026, month: 11 });
  const todayIso = new Date().toISOString().slice(0, 10);

  const firstDay = new Date(cursor.year, cursor.month, 1).getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const move = (delta: number) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div>
      <PageHeader
        title="Calendar"
        description="Delivery reviews, client meetings and key dates."
        action={
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft className="w-4 h-4" /></Button>
            <span className="text-sm font-medium text-gray-800 w-36 text-center">{monthLabel}</span>
            <Button variant="secondary" onClick={() => move(1)} aria-label="Next month"><ChevronRight className="w-4 h-4" /></Button>
          </div>
        }
      />
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-2 py-2 text-xs font-semibold text-gray-500 text-center">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((day, i) => {
            const date = day ? iso(cursor.year, cursor.month, day) : "";
            const events = day ? DEMO_EVENTS.filter((e) => e.date === date) : [];
            return (
              <div key={i} className={cn("min-h-24 border-b border-r border-gray-100 p-1.5", !day && "bg-gray-50/50")}>
                {day && (
                  <>
                    <span className={cn("inline-flex w-6 h-6 items-center justify-center rounded-full text-xs", date === todayIso ? "bg-blue-600 text-white" : "text-gray-700")}>
                      {day}
                    </span>
                    <div className="mt-1 space-y-1">
                      {events.map((e) => (
                        <div key={e.title} className={cn("text-[11px] px-1.5 py-0.5 rounded truncate", e.color)}>{e.title}</div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
