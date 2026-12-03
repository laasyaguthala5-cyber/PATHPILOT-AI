import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderGit2,
  Loader2,
  Map,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  CareerRecommendation,
  CareerRoadmap,
  NavSection,
} from '../types';
import { calculateRoadmapProgress } from '../utils/careerLogic';

interface CareerRoadmapViewProps {
  selectedCareer: CareerRecommendation | null;
  roadmap: CareerRoadmap | null;
  loading: boolean;
  error: string | null;
  onGenerateRoadmap: () => void;
  onToggleSkill: (skillId: string) => void;
  onToggleWeek: (weekId: string) => void;
  onToggleProject: (projectId: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function CareerRoadmapView({
  selectedCareer,
  roadmap,
  loading,
  error,
  onGenerateRoadmap,
  onToggleSkill,
  onToggleWeek,
  onToggleProject,
  onNavigate,
}: CareerRoadmapViewProps) {
  const progress = calculateRoadmapProgress(roadmap);

  if (!selectedCareer) {
    return (
      <section className="rounded-2xl border border-slate-800/90 bg-[#10172B] p-10 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
          <Map className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="max-w-md mx-auto space-y-2">
          <h2 className="font-display text-xl font-bold text-white">
            Choose a career first
          </h2>
          <p className="text-sm text-slate-400">
            Select a recommended career in AI Career Discovery so PATHPILOT AI can build your personalized skills, weekly targets, courses, and project roadmap.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('discovery')}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition"
        >
          Go to Career Discovery
        </button>
      </section>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Header & Overall Progress */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#10172B] p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-indigo-300">
              Personal Career Roadmap
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              {selectedCareer.title}
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              {roadmap ? roadmap.overview : selectedCareer.tagline}
            </p>
          </div>
          <button
            type="button"
            onClick={onGenerateRoadmap}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60 transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-400"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Building Roadmap...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {roadmap ? 'Regenerate AI Roadmap' : 'Generate AI Roadmap'}
                </span>
              </>
            )}
          </button>
        </div>

        {roadmap && (
          <div className="border-t border-slate-800/70 pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="font-mono tabular-nums">
                  Skills: {progress.skillsCompleted}/{progress.skillsTotal}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Weekly Targets: {progress.weeksCompleted}/{progress.weeksTotal}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Projects: {progress.projectsCompleted}/{progress.projectsTotal}
                </span>
              </div>
              <span className="font-mono tabular-nums text-sm font-semibold text-indigo-300">
                {progress.percentage}% Complete
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-300"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 flex items-start justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-rose-200">
                Could not generate roadmap
              </p>
              <p className="text-xs text-rose-300/90 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGenerateRoadmap}
            className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !roadmap && (
        <section className="rounded-2xl border border-slate-800/90 bg-[#10172B] p-10 text-center space-y-4">
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Click &ldquo;Generate AI Roadmap&rdquo; to create a personalized curriculum for{' '}
            <span className="text-white font-semibold">{selectedCareer.title}</span> with skills, curated courses, weekly targets, and hands-on projects.
          </p>
        </section>
      )}

      {roadmap && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Weekly Learning Targets */}
          <section className="lg:col-span-7 rounded-2xl border border-slate-800/90 bg-[#10172B] p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Weekly Learning Targets
              </h3>
              <p className="text-xs text-slate-400">
                Check off each week as you complete the deliverable
              </p>
            </div>

            <div className="divide-y divide-slate-800/70 border-t border-slate-800/70">
              {roadmap.weeklyTargets.map((week) => (
                <div key={week.id} className="py-4 flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleWeek(week.id)}
                    aria-label={`Mark Week ${week.weekNumber}: ${week.title} as ${week.completed ? 'incomplete' : 'complete'}`}
                    className="mt-0.5 text-slate-400 hover:text-indigo-300 focus-visible:outline-2 focus-visible:outline-indigo-400 rounded"
                  >
                    {week.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className={`text-sm font-semibold ${
                          week.completed ? 'text-slate-400 line-through' : 'text-white'
                        }`}
                      >
                        Week {week.weekNumber}: {week.title}
                      </p>
                      <span className="font-mono text-xs tabular-nums text-indigo-300">
                        {week.estimatedHours} hrs
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{week.objective}</p>
                    <p className="text-xs text-slate-400">
                      Deliverable: {week.deliverable}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Skills to Learn */}
          <section className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-[#10172B] p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Skills to Master
              </h3>
              <p className="text-xs text-slate-400">
                Track each competency as you build fluency
              </p>
            </div>
            <div className="divide-y divide-slate-800/70 border-t border-slate-800/70">
              {roadmap.skillsToLearn.map((skill) => (
                <div key={skill.id} className="py-3.5 flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleSkill(skill.id)}
                    aria-label={`Mark skill ${skill.name} as ${skill.completed ? 'incomplete' : 'complete'}`}
                    className="mt-0.5 text-slate-400 hover:text-indigo-300 focus-visible:outline-2 focus-visible:outline-indigo-400 rounded"
                  >
                    {skill.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-sm font-medium ${
                          skill.completed ? 'text-slate-400 line-through' : 'text-slate-100'
                        }`}
                      >
                        {skill.name}
                      </p>
                      <span className="text-xs text-slate-400 shrink-0">
                        {skill.category} · {skill.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      {skill.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Practical Project Ideas */}
          <section className="lg:col-span-7 rounded-2xl border border-slate-800/90 bg-[#10172B] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-purple-300" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Practical Project Ideas
                </h3>
                <p className="text-xs text-slate-400">
                  Build proof-of-work projects to showcase to mentors and recruiters
                </p>
              </div>
            </div>
            <div className="divide-y divide-slate-800/70 border-t border-slate-800/70">
              {roadmap.practicalProjects.map((project) => (
                <div key={project.id} className="py-4 flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleProject(project.id)}
                    aria-label={`Mark project ${project.title} as ${project.completed ? 'incomplete' : 'complete'}`}
                    className="mt-0.5 text-slate-400 hover:text-indigo-300 focus-visible:outline-2 focus-visible:outline-indigo-400 rounded"
                  >
                    {project.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className={`text-sm font-semibold ${
                          project.completed ? 'text-slate-400 line-through' : 'text-white'
                        }`}
                      >
                        {project.title}
                      </p>
                      <span className="text-xs text-indigo-300">
                        {project.difficulty}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{project.summary}</p>
                    <p className="text-xs text-slate-400">
                      Skills: {project.skillsApplied.join(' · ')}
                    </p>
                    <p className="text-xs text-slate-400">
                      Outcome: {project.expectedOutcome}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Courses to Study */}
          <section className="lg:col-span-5 rounded-2xl border border-slate-800/90 bg-[#10172B] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-300" aria-hidden="true" />
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Courses to Study
                </h3>
                <p className="text-xs text-slate-400">
                  Recommended structured learning resources
                </p>
              </div>
            </div>
            <div className="divide-y divide-slate-800/70 border-t border-slate-800/70">
              {roadmap.coursesToStudy.map((course) => {
                const safeHref = course.url.startsWith('https://')
                  ? course.url
                  : 'https://www.coursera.org/';
                return (
                  <div key={course.id} className="py-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-slate-100">
                        {course.title}
                      </p>
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open course ${course.title}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200 shrink-0 whitespace-nowrap"
                      >
                        <span>Open</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                    <p className="text-xs text-slate-400">
                      {course.provider} · {course.duration} · {course.level} · Focus: {course.focusSkill}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </motion.div>
  );
}
