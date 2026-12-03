import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  GraduationCap,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CareerRecommendation, NavSection, StudentProfile } from '../types';
import { validateStudentProfile } from '../utils/careerLogic';

interface CareerDiscoveryViewProps {
  profile: StudentProfile;
  careers: CareerRecommendation[];
  selectedCareer: CareerRecommendation | null;
  loading: boolean;
  error: string | null;
  onDiscover: () => void;
  onSelectCareer: (career: CareerRecommendation) => void;
  onNavigate: (section: NavSection) => void;
}

export function CareerDiscoveryView({
  profile,
  careers,
  selectedCareer,
  loading,
  error,
  onDiscover,
  onSelectCareer,
  onNavigate,
}: CareerDiscoveryViewProps) {
  const profileValid = validateStudentProfile(profile).valid;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Discovery Header */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#10172B] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            AI Career Discovery
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Gemini AI evaluates your education stage ({profile.educationLevel}), favourite subjects, interests, and skills to recommend three high-fit career paths with clear entry requirements.
          </p>
          {profileValid ? (
            <p className="text-xs text-slate-400">
              Analyzing for <span className="text-slate-200 font-medium">{profile.name}</span> ·{' '}
              {profile.favouriteSubjects.join(', ')} · {profile.interests.join(', ')}
            </p>
          ) : (
            <p className="text-xs text-amber-300">
              Complete your Student Profile first so AI can tailor recommendations to your interests.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {!profileValid ? (
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition whitespace-nowrap"
            >
              <span>Complete Profile First</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onDiscover}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60 transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing Profile...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {careers.length > 0
                      ? 'Refresh 3 Career Matches'
                      : 'Discover 3 Suitable Careers'}
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      </section>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 flex items-start justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-rose-200">
                Could not generate career recommendations
              </p>
              <p className="text-xs text-rose-300/90">{error}</p>
            </div>
          </div>
          {profileValid && (
            <button
              type="button"
              onClick={onDiscover}
              className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition shrink-0"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5" aria-busy="true">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-800 bg-[#10172B] p-6 space-y-4 animate-pulse"
            >
              <div className="h-5 w-2/3 rounded bg-slate-800" />
              <div className="h-4 w-full rounded bg-slate-800/80" />
              <div className="h-20 w-full rounded bg-slate-800/60" />
              <div className="h-10 w-full rounded bg-slate-800" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && careers.length === 0 && (
        <section className="rounded-2xl border border-slate-800/90 bg-[#10172B] p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-white">
              Ready to discover your best-fit careers
            </h3>
            <p className="text-sm text-slate-400">
              Click &ldquo;Discover 3 Suitable Careers&rdquo; above to receive tailored career paths explaining why each matches your profile, required education, and starter skills.
            </p>
          </div>
        </section>
      )}

      {/* 3 Career Cards */}
      {!loading && careers.length > 0 && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {careers.map((career) => {
            const isSelected = selectedCareer?.id === career.id || selectedCareer?.title === career.title;
            return (
              <article
                key={career.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition ${
                  isSelected
                    ? 'border-indigo-500 bg-[#131C36]'
                    : 'border-slate-800/90 bg-[#10172B] hover:border-slate-700'
                }`}
              >
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-lg font-bold text-white">
                        {career.title}
                      </h3>
                      {isSelected && (
                        <CheckCircle2
                          className="h-5 w-5 text-indigo-400 shrink-0"
                          aria-label="Selected career"
                        />
                      )}
                    </div>
                    <p className="text-xs text-indigo-300 font-medium">
                      {career.tagline}
                    </p>
                  </div>

                  <div className="border-t border-slate-800/70 pt-3.5 space-y-1.5">
                    <p className="text-xs font-medium text-slate-400">
                      Why this suits you
                    </p>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {career.whySuitable}
                    </p>
                  </div>

                  <div className="border-t border-slate-800/70 pt-3.5 space-y-1.5">
                    <p className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                      <GraduationCap className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>Required Education</span>
                    </p>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {career.requiredEducation}
                    </p>
                  </div>

                  <div className="border-t border-slate-800/70 pt-3.5 space-y-2">
                    <p className="text-xs font-medium text-slate-400">
                      Key Skills Required
                    </p>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {career.requiredSkills.join(' · ')}
                    </p>
                  </div>

                  <div className="border-t border-slate-800/70 pt-3.5 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-slate-400">Job-Ready Timeline</p>
                      <p className="text-slate-100 font-medium mt-0.5">
                        {career.estimatedTimeToJobReady}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Starter Roles</p>
                      <p className="text-slate-100 font-medium mt-0.5 truncate">
                        {career.starterRoles.join(', ')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-800/70 mt-5 pt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectCareer(career)}
                    className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                      isSelected
                        ? 'bg-indigo-600/25 border border-indigo-400/60 text-indigo-100'
                        : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white hover:brightness-110'
                    }`}
                  >
                    {isSelected ? `Selected: ${career.title}` : `Select ${career.title}`}
                  </button>
                  {isSelected && (
                    <button
                      type="button"
                      onClick={() => onNavigate('roadmap')}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-slate-100 hover:bg-slate-800 transition whitespace-nowrap"
                    >
                      Roadmap
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
