import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Circle,
  Compass,
  Map,
  Rocket,
  UserRound,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  NavSection,
  Opportunity,
  StudentWorkspaceState,
} from '../types';
import { computeDashboardMetrics } from '../utils/careerLogic';

interface DashboardViewProps {
  state: StudentWorkspaceState;
  opportunities: Opportunity[];
  onNavigate: (section: NavSection) => void;
  onToggleActionItem: (id: string) => void;
}

export function DashboardView({
  state,
  opportunities,
  onNavigate,
  onToggleActionItem,
}: DashboardViewProps) {
  const metrics = computeDashboardMetrics(state);
  const hasProfile = state.profile.name.trim().length > 0;

  const savedOpportunities = opportunities.filter((o) =>
    state.savedOpportunityIds.includes(o.id),
  );
  const displayedOpportunities = (
    savedOpportunities.length > 0 ? savedOpportunities : opportunities
  ).slice(0, 3);

  const primaryCta = !hasProfile
    ? {
        label: 'Complete Student Profile',
        section: 'profile' as NavSection,
        hint: 'Tell PATHPILOT AI your subjects, interests, and goals to unlock personalized career discovery.',
      }
    : !state.selectedCareer
      ? {
          label: 'Discover Your Career',
          section: 'discovery' as NavSection,
          hint: 'Let Gemini AI analyze your profile and recommend 3 high-fit careers tailored to you.',
        }
      : !state.roadmap
        ? {
            label: 'Generate Career Roadmap',
            section: 'roadmap' as NavSection,
            hint: `Build your step-by-step learning plan, weekly targets, and projects for ${state.selectedCareer.title}.`,
          }
        : {
            label: 'Continue Roadmap',
            section: 'roadmap' as NavSection,
            hint: metrics.nextTarget
              ? `Next target: Week ${metrics.nextTarget.weekNumber} — ${metrics.nextTarget.title}.`
              : 'All current roadmap targets completed. Talk to your AI Agent for next steps.',
          };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0F162B]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <p className="text-xs font-medium text-indigo-300">
                PATHPILOT AI · Your Future. Your Path. Your AI Companion.
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                {hasProfile
                  ? `Welcome back, ${state.profile.name}`
                  : 'Chart your path from student to job-ready'}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {primaryCta.hint}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(primaryCta.section)}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:brightness-110 transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
              >
                <span>{primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('agent')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
              >
                <Bot className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                <span>Ask AI Career Agent</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[180px] lg:min-h-full bg-gradient-to-br from-[#0B1229] via-[#131C3E] to-[#1D1842] overflow-hidden border-t lg:border-t-0 lg:border-l border-slate-800/80">
            <img
              src="/src/assets/images/hero_career_compass_1796291424997.jpg"
              alt="Geometric glowing career navigation pathways converging toward a guiding star"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0F162B] via-transparent to-transparent lg:block hidden"
            />
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section aria-label="Career progress summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800/90 bg-[#10172B] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Selected Career</span>
            <Compass className="h-4 w-4 text-indigo-400" aria-hidden="true" />
          </div>
          <p className="font-display text-lg font-semibold text-white truncate">
            {state.selectedCareer ? state.selectedCareer.title : 'Not selected yet'}
          </p>
          <p className="text-xs text-slate-400 truncate">
            {state.selectedCareer
              ? `${state.selectedCareer.estimatedTimeToJobReady}`
              : 'Run AI Career Discovery'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#10172B] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Learning Progress</span>
            <Map className="h-4 w-4 text-blue-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-bold tabular-nums text-white">
            {metrics.progress.percentage}%
          </p>
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-300"
              style={{ width: `${metrics.progress.percentage}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#10172B] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed Milestones</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-bold tabular-nums text-white">
            {metrics.progress.completedMilestones}
            <span className="text-sm font-normal text-slate-400">
              {' '}
              / {metrics.progress.totalMilestones}
            </span>
          </p>
          <p className="text-xs text-slate-400">
            Skills, weeks & projects
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#10172B] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Saved Opportunities</span>
            <Rocket className="h-4 w-4 text-purple-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-bold tabular-nums text-white">
            {metrics.savedOpportunitiesCount}
          </p>
          <p className="text-xs text-slate-400">
            Hackathons, internships & more
          </p>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Weekly Action Plan */}
          <section className="rounded-xl border border-slate-800/90 bg-[#10172B] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Weekly Action Plan
                </h3>
                <p className="text-xs text-slate-400">
                  {metrics.actionTotal > 0
                    ? `${metrics.actionCompleted} of ${metrics.actionTotal} tasks completed this week`
                    : 'Generate a roadmap or ask your AI Agent for this week’s plan'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(state.roadmap ? 'agent' : 'roadmap')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
              >
                {state.roadmap ? 'Adjust with AI' : 'Build Roadmap'}
              </button>
            </div>

            {state.weeklyActionPlan.length === 0 ? (
              <div className="border-t border-slate-800/70 pt-5 text-sm text-slate-400 space-y-3">
                <p>
                  No weekly tasks scheduled yet. Once you select a career and generate a roadmap—or ask the AI Career Agent—your daily action steps will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('discovery')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition"
                >
                  Start Career Discovery
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-800/70 border-t border-slate-800/70">
                {state.weeklyActionPlan.map((item) => (
                  <li key={item.id} className="py-3.5 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleActionItem(item.id)}
                      aria-label={`Mark "${item.task}" as ${item.completed ? 'incomplete' : 'complete'}`}
                      className="mt-0.5 text-slate-400 hover:text-indigo-300 focus-visible:outline-2 focus-visible:outline-indigo-400 rounded"
                    >
                      {item.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          item.completed
                            ? 'text-slate-400 line-through'
                            : 'text-slate-100'
                        }`}
                      >
                        {item.task}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.dayOrPhase} · {item.focusArea}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Student Profile Snapshot */}
          <section className="rounded-xl border border-slate-800/90 bg-[#10172B] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <UserRound className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-white">
                  Student Profile
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
              >
                Edit Profile
              </button>
            </div>

            {!hasProfile ? (
              <div className="border-t border-slate-800/70 pt-4 space-y-3">
                <p className="text-sm text-slate-400">
                  Add your education level, favourite subjects, interests, and career goals so PATHPILOT AI can personalize every recommendation.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600/20 border border-indigo-500/40 px-3.5 py-2 text-xs font-medium text-indigo-200 hover:bg-indigo-600/30 transition"
                >
                  Set Up Profile
                </button>
              </div>
            ) : (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-800/70 pt-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-400">Name & Level</dt>
                  <dd className="text-slate-100 font-medium mt-0.5">
                    {state.profile.name} · {state.profile.educationLevel}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Favourite Subjects</dt>
                  <dd className="text-slate-200 mt-0.5">
                    {state.profile.favouriteSubjects.join(' · ') || 'None added'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Interests</dt>
                  <dd className="text-slate-200 mt-0.5">
                    {state.profile.interests.join(' · ') || 'None added'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Current Skills</dt>
                  <dd className="text-slate-200 mt-0.5">
                    {state.profile.skills.join(' · ') || 'Beginner / Exploring'}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-slate-400">Career Goals</dt>
                  <dd className="text-slate-200 mt-0.5 leading-relaxed">
                    {state.profile.careerGoals}
                  </dd>
                </div>
              </dl>
            )}
          </section>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Recommendations */}
          <section className="rounded-xl border border-slate-800/90 bg-[#10172B] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Bot className="h-4 w-4 text-purple-300" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-white">
                  AI Recommendations
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('agent')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
              >
                Open Agent
              </button>
            </div>
            <ul className="divide-y divide-slate-800/70 border-t border-slate-800/70">
              {state.aiRecommendations.map((rec, index) => (
                <li key={index} className="py-3 text-sm text-slate-300 leading-relaxed">
                  {rec}
                </li>
              ))}
            </ul>
          </section>

          {/* Upcoming Opportunities */}
          <section className="rounded-xl border border-slate-800/90 bg-[#10172B] p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Upcoming Opportunities
                </h3>
                <p className="text-xs text-slate-400">
                  {savedOpportunities.length > 0
                    ? 'Your bookmarked opportunities'
                    : 'Featured student deadlines'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
              >
                Explore All
              </button>
            </div>

            <div className="divide-y divide-slate-800/70 border-t border-slate-800/70">
              {displayedOpportunities.map((opp) => (
                <div key={opp.id} className="py-3.5 space-y-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-slate-100">
                      {opp.title}
                    </p>
                    <span className="font-mono text-xs tabular-nums text-amber-300 shrink-0">
                      {opp.deadline}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {opp.category} · {opp.mode} · {opp.rewardOrStipend}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
