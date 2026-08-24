import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserCheck,
  Building2,
  BookOpen,
  School,
  FileText,
  BookmarkCheck,
  UserPlus,
  CalendarCheck,
  Award,
  CalendarDays,
  Bell,
  BarChart2,
  Settings,
  X,
  Shield,
} from 'lucide-react';
import { cn } from '../../utils';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
}

interface NavGroup {
  groupTitle?: string;
  items: NavItem[];
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  isOpen,
  onClose,
}) => {
  const location = useLocation();

  const navigationGroups: NavGroup[] = [
    {
      items: [
        {
          label: 'Dashboard',
          path: '/admin',
          icon: LayoutDashboard,
        },
      ],
    },
    {
      groupTitle: 'People Management',
      items: [
        {
          label: 'Students',
          path: '/admin/students',
          icon: Users,
        },
        {
          label: 'Faculty & Teachers',
          path: '/admin/teachers',
          icon: UserCheck,
        },
      ],
    },
    {
      groupTitle: 'Academic Structure',
      items: [
        {
          label: 'Departments',
          path: '/admin/departments',
          icon: Building2,
        },
        {
          label: 'Courses',
          path: '/admin/courses',
          icon: BookOpen,
        },
        {
          label: 'Classes & Batches',
          path: '/admin/classes',
          icon: School,
        },
        {
          label: 'Subjects',
          path: '/admin/subjects',
          icon: FileText,
        },
        {
          label: 'Teacher Assignments',
          path: '/admin/teacher-assignments',
          icon: BookmarkCheck,
        },
        {
          label: 'Class Enrollment',
          path: '/admin/enrollments',
          icon: UserPlus,
        },
      ],
    },
    {
      groupTitle: 'Academic Operations',
      items: [
        {
          label: 'Attendance',
          path: '/admin/attendance',
          icon: CalendarCheck,
        },
        {
          label: 'Examinations',
          path: '/admin/exams',
          icon: BookOpen,
        },
        {
          label: 'Marks & Results',
          path: '/admin/marks',
          icon: Award,
        },
        {
          label: 'Timetable Schedule',
          path: '/admin/timetable',
          icon: CalendarDays,
        },
      ],
    },
    {
      groupTitle: 'Communication',
      items: [
        {
          label: 'Notice Board',
          path: '/admin/notices',
          icon: Bell,
        },
      ],
    },
    {
      groupTitle: 'Analytics & Administration',
      items: [
        {
          label: 'Reports & Export',
          path: '/admin/reports',
          icon: BarChart2,
        },
        {
          label: 'System Settings',
          path: '/admin/settings',
          icon: Settings,
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Shell: Midnight Academic Deep Navy */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0B1324] text-[#CBD5E1] flex flex-col transition-transform duration-300 ease-in-out border-r border-[#1E293B] shadow-xl lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#1E293B] shrink-0 bg-[#0B1324]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm border border-teal-500/30">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-sm tracking-tight block">
                Apex Institute
              </span>
              <span className="text-[10px] text-teal-400 font-semibold uppercase tracking-wider block font-mono">
                SMS Portal &bull; Admin
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#71809A] hover:text-white hover:bg-[#111C32] lg:hidden"
            title="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          {navigationGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="space-y-1">
              {group.groupTitle && (
                <div className="px-3 pb-1.5 text-[10px] font-bold tracking-wider text-[#71809A] uppercase font-mono">
                  {group.groupTitle}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === '/admin'
                    ? location.pathname === '/admin'
                    : location.pathname.startsWith(item.path);

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => {
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 relative group',
                      isActive
                        ? 'bg-[#111C32] text-white font-semibold border-l-3 border-[#14B8A6] shadow-sm'
                        : 'text-[#CBD5E1] hover:text-white hover:bg-[#111C32]/70'
                    )}
                  >
                    <Icon
                      className={cn(
                        'w-4 h-4 transition-colors shrink-0',
                        isActive
                          ? 'text-[#14B8A6]'
                          : 'text-[#71809A] group-hover:text-slate-200'
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        {/* Sidebar Footer Info */}
        <div className="p-3.5 border-t border-[#1E293B] shrink-0 bg-[#070D18] flex items-center justify-between text-[11px] text-[#71809A]">
          <div className="flex items-center gap-1.5 font-medium">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Authenticated</span>
          </div>
          <span className="font-mono text-[10px] text-[#71809A] bg-[#111C32] px-2 py-0.5 rounded border border-[#1E293B]">
            v10.0
          </span>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
