import React from 'react';
import { TimetableSlot, DayOfWeek } from '../../types/timetable';
import { Clock, User, School, Trash2, Edit3 } from 'lucide-react';

interface WeeklyTimetableGridProps {
  slots: TimetableSlot[];
  onEdit?: (slot: TimetableSlot) => void;
  onDelete?: (slot: TimetableSlot) => void;
  viewMode?: 'admin' | 'teacher' | 'student';
}

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const WeeklyTimetableGrid: React.FC<WeeklyTimetableGridProps> = ({
  slots,
  onEdit,
  onDelete,
  viewMode = 'admin',
}) => {
  // Group slots by day of week
  const slotsByDay = DAYS.reduce((acc, day) => {
    acc[day] = slots
      .filter((s) => s.day_of_week === day && s.status === 'active')
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
    return acc;
  }, {} as Record<DayOfWeek, TimetableSlot[]>);

  const totalActiveSlots = slots.filter((s) => s.status === 'active').length;

  if (totalActiveSlots === 0) {
    return (
      <div className="p-12 text-center text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-2xl space-y-2">
        <Clock className="w-8 h-8 mx-auto text-slate-300" />
        <p className="font-semibold text-slate-700">No scheduled lectures found for this schedule.</p>
        <p className="text-[11px] text-slate-400">Timetable slots will appear here once scheduled.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-200">
      <div className="min-w-[900px] grid grid-cols-6 gap-3.5">
        {DAYS.map((day) => {
          const daySlots = slotsByDay[day] || [];
          const isToday =
            new Date().toLocaleDateString('en-US', { weekday: 'long' }) === day;

          return (
            <div
              key={day}
              className={`flex flex-col rounded-2xl border transition-all ${
                isToday
                  ? 'bg-teal-50/40 border-teal-300 shadow-sm ring-1 ring-teal-400/40'
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              {/* Day Header */}
              <div
                className={`px-3.5 py-3 border-b flex items-center justify-between rounded-t-2xl ${
                  isToday
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-slate-50/90 text-slate-800 border-slate-200'
                }`}
              >
                <div className="font-bold text-xs tracking-tight">{day}</div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isToday
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {daySlots.length} {daySlots.length === 1 ? 'class' : 'classes'}
                </span>
              </div>

              {/* Day Slots List */}
              <div className="p-2.5 space-y-2.5 flex-1 min-h-[220px]">
                {daySlots.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center p-4">
                    <span className="text-[11px] text-slate-400 italic">No classes</span>
                  </div>
                ) : (
                  daySlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-all space-y-2 group relative border-l-4 border-l-teal-600"
                    >
                      {/* Time Bar */}
                      <div className="flex items-center justify-between text-[11px] font-mono font-bold text-teal-700">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-teal-600" />
                          {slot.start_time} - {slot.end_time}
                        </span>
                        <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
                          {slot.room}
                        </span>
                      </div>

                      {/* Subject Name */}
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-900 text-xs leading-snug line-clamp-2">
                          {slot.subject?.name}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {slot.subject?.code} &bull; {slot.subject?.credits} Credits
                        </div>
                      </div>

                      {/* Class or Teacher Meta */}
                      <div className="pt-1.5 border-t border-slate-100 space-y-1 text-[11px] text-slate-600">
                        {viewMode !== 'student' && (
                          <div className="flex items-center gap-1 font-medium">
                            <School className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">
                              {slot.class?.name} (Div {slot.class?.division})
                            </span>
                          </div>
                        )}

                        {viewMode !== 'teacher' && (
                          <div className="flex items-center gap-1 text-slate-500">
                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{slot.teacher?.fullName}</span>
                          </div>
                        )}
                      </div>

                      {/* Action buttons (Admin view only) */}
                      {viewMode === 'admin' && (onEdit || onDelete) && (
                        <div className="pt-1 flex items-center justify-end gap-1 border-t border-slate-100">
                          {onEdit && (
                            <button
                              onClick={() => onEdit(slot)}
                              className="p-1 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors"
                              title="Edit Slot"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              onClick={() => onDelete(slot)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                              title="Delete Slot"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklyTimetableGrid;
