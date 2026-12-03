import {
  Bot,
  Compass,
  LayoutDashboard,
  Map,
  Rocket,
  UserRound,
  X,
} from 'lucide-react';
import { CareerRecommendation, NavSection, StudentProfile } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  profile: StudentProfile;
  selectedCareer: CareerRecommendation | null;
  progressPercentage: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'Student Profile', icon: UserRound },
  { id: 'discovery', label: 'Career Discovery', icon: Compass },
  { id: 'roadmap', label: 'Career Roadmap', icon: Map },
  { id: 'opportunities', label: 'Opportunities', icon: Rocket },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  profile,
  selectedCareer,
  progressPercentage,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNav = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0A0F22] border-r border-slate-800/80 text-slate-100">
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800/70">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-sm">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="12 2 15.09 8.91 22 12 15.09 15.09 12 22 8.91 15.09 2 12 8.91 8.91 12 2" />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
              PATHPILOT AI
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              Your Future. Your Path.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-indigo-400"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                active
                  ? 'bg-gradient-to-r from-blue-600/25 via-indigo-600/20 to-purple-600/15 text-white border border-indigo-500/40'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? 'text-indigo-300' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/70 p-4">
        <div className="rounded-xl bg-[#11182E] border border-slate-800/80 p-3.5 space-y-2.5">
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Active Student</p>
            <p className="text-sm font-semibold text-white truncate">
              {profile.name.trim() ? profile.name : 'Setup Required'}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {profile.educationLevel}
              {selectedCareer ? ` · ${selectedCareer.title}` : ''}
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Readiness</span>
              <span className="font-mono tabular-nums text-indigo-300 font-medium">
                {progressPercentage}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
