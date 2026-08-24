import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import StatusBadge from '../../components/common/StatusBadge';
import {
  CalendarDays,
  Clock,
  Plus,
  RefreshCw,
  AlertCircle,
  Edit3,
  Trash2,
  LayoutGrid,
  List,
} from 'lucide-react';
import { TimetableSlot, DayOfWeek } from '../../types/timetable';
import { timetableService } from '../../services/timetable.service';
import { academicService } from '../../services/academic.service';
import { teacherService } from '../../services/teacher.service';
import { ClassEntity } from '../../types/academic';
import { Teacher } from '../../types/teacher';
import CreateTimetableModal from '../../components/admin/timetable/CreateTimetableModal';
import DeleteTimetableDialog from '../../components/admin/timetable/DeleteTimetableDialog';
import WeeklyTimetableGrid from '../../components/common/WeeklyTimetableGrid';

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const TimetablePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'grid' | 'table'>('grid');
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [classes, setClasses] = useState<ClassEntity[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  // Filter states
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [editSlot, setEditSlot] = useState<TimetableSlot | null>(null);
  const [deleteSlot, setDeleteSlot] = useState<TimetableSlot | null>(null);

  // Load filter options
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [classesRes, teachersRes] = await Promise.all([
          academicService.getClasses({ status: 'active', limit: 100 }),
          teacherService.getTeachers({ status: 'active', limit: 100 }),
        ]);
        setClasses(classesRes.classes || []);
        setTeachers(teachersRes.teachers || []);
      } catch (err: any) {
        console.error('Error loading timetable options:', err);
      }
    };
    loadOptions();
  }, []);

  // Fetch timetable slots
  const fetchTimetable = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await timetableService.getTimetable({
        classId: selectedClassId ? Number(selectedClassId) : undefined,
        teacherId: selectedTeacherId ? Number(selectedTeacherId) : undefined,
        day: selectedDay ? (selectedDay as DayOfWeek) : undefined,
        search: searchKeyword.trim() || undefined,
        limit: 200,
      });
      setSlots(res.timetable || []);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to load timetable entries');
    } finally {
      setIsLoading(false);
    }
  }, [selectedClassId, selectedTeacherId, selectedDay, searchKeyword]);

  useEffect(() => {
    fetchTimetable();
  }, [fetchTimetable]);

  const handleEdit = (slot: TimetableSlot) => {
    setEditSlot(slot);
    setIsCreateModalOpen(true);
  };

  const handleDelete = (slot: TimetableSlot) => {
    setDeleteSlot(slot);
  };

  const resetFilters = () => {
    setSelectedClassId('');
    setSelectedTeacherId('');
    setSelectedDay('');
    setSearchKeyword('');
  };

  const activeFilterCount = [selectedClassId, selectedTeacherId, selectedDay, searchKeyword].filter(Boolean).length;

  return (
    <AdminLayout title="Timetable">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="SCHEDULE & LOGISTICS"
          title="Timetable & Class Schedules"
          description="Schedule weekly recurring lecture sessions, configure classroom rooms, and prevent scheduling conflicts."
          icon={CalendarDays}
          actions={
            <div className="flex items-center gap-2">
              <div className="flex items-center p-1 bg-slate-100 border border-slate-200 rounded-xl">
                <button
                  onClick={() => setActiveTab('grid')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    activeTab === 'grid'
                      ? 'bg-white text-teal-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Weekly Matrix</span>
                </button>
                <button
                  onClick={() => setActiveTab('table')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    activeTab === 'table'
                      ? 'bg-white text-teal-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>List Records</span>
                </button>
              </div>

              <button
                onClick={() => {
                  setEditSlot(null);
                  setIsCreateModalOpen(true);
                }}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Schedule Slot</span>
              </button>
            </div>
          }
        />

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchKeyword}
          onSearchChange={setSearchKeyword}
          searchPlaceholder="Search by subject name, room number, or faculty..."
          activeFilterCount={activeFilterCount}
          onClearFilters={resetFilters}
          totalResults={slots.length}
          filters={
            <>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by class"
              >
                <option value="">All Classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Div {c.division})
                  </option>
                ))}
              </select>

              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by faculty"
              >
                <option value="">All Faculty</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name}
                  </option>
                ))}
              </select>

              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by day"
              >
                <option value="">All Days (Mon - Sat)</option>
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </>
          }
        />

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => fetchTimetable()}
              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 font-bold rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* Main Content Area */}
        {isLoading ? (
          <div className="p-16 text-center text-xs text-slate-500 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-2 shadow-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
            <span>Loading academic timetable schedule...</span>
          </div>
        ) : activeTab === 'grid' ? (
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
                Weekly Class Matrix
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                Total {slots.length} scheduled session(s)
              </span>
            </div>
            <WeeklyTimetableGrid
              slots={slots}
              onEdit={handleEdit}
              onDelete={handleDelete}
              viewMode="admin"
            />
          </div>
        ) : (
          /* Table List View */
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Day & Time Window</th>
                    <th className="py-3 px-4">Class & Division</th>
                    <th className="py-3 px-4">Subject Module</th>
                    <th className="py-3 px-4">Faculty Member</th>
                    <th className="py-3 px-3 text-center">Room</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {slots.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No timetable slots match the selected criteria.
                      </td>
                    </tr>
                  ) : (
                    slots.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-bold text-slate-900 text-xs">{s.day_of_week}</div>
                          <div className="font-mono text-teal-700 text-[11px] font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {s.start_time} - {s.end_time}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-semibold text-slate-800 text-xs">{s.class?.name}</div>
                          <div className="text-[10px] text-slate-400">Division {s.class?.division}</div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-semibold text-slate-900 text-xs">{s.subject?.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{s.subject?.code}</div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-medium text-slate-800 text-xs">{s.teacher?.fullName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{s.teacher?.employeeNumber}</div>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px] font-medium border border-slate-200">
                            {s.room}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <StatusBadge status={s.status} size="sm" />
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleEdit(s)}
                              className="btn-ghost"
                              title="Edit Slot"
                              aria-label="Edit Slot"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-slate-500 hover:text-amber-600" />
                            </button>
                            <button
                              onClick={() => handleDelete(s)}
                              className="btn-ghost"
                              title="Delete Slot"
                              aria-label="Delete Slot"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-slate-500 hover:text-rose-600" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      <CreateTimetableModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={async (input) => {
          if (editSlot) {
            await timetableService.updateTimetableSlot(editSlot.id, input);
          } else {
            await timetableService.createTimetableSlot(input);
          }
          fetchTimetable();
        }}
        editSlot={editSlot}
      />

      <DeleteTimetableDialog
        isOpen={Boolean(deleteSlot)}
        onClose={() => setDeleteSlot(null)}
        onSuccess={fetchTimetable}
        slot={deleteSlot}
      />
    </AdminLayout>
  );
};

export default TimetablePage;
