import { useState } from 'react';
import { Bookmark, ExternalLink, Search } from 'lucide-react';
import { motion } from 'motion/react';
import {
  EducationLevel,
  Opportunity,
  OpportunityCategory,
} from '../types';
import {
  EDUCATION_LEVELS,
  OPPORTUNITY_CATEGORIES,
  filterOpportunities,
} from '../utils/careerLogic';

interface OpportunitiesViewProps {
  opportunities: Opportunity[];
  savedOpportunityIds: string[];
  studentLevel: EducationLevel;
  onToggleSave: (id: string) => void;
}

export function OpportunitiesView({
  opportunities,
  savedOpportunityIds,
  studentLevel,
  onToggleSave,
}: OpportunitiesViewProps) {
  const [category, setCategory] = useState<'All' | OpportunityCategory>('All');
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<EducationLevel | 'All'>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = filterOpportunities(opportunities, {
    category,
    query,
    educationLevel: levelFilter,
    savedOnly,
    savedIds: savedOpportunityIds,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Header & Controls */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#10172B] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Student Opportunities
            </h2>
            <p className="text-sm text-slate-400">
              Hackathons, internships, coding competitions, scholarships, and hands-on workshops curated for your stage.
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-slate-300 shrink-0">
            {filtered.length} matching · {savedOpportunityIds.length} saved
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#0A0F22] p-1.5 border border-slate-800/80"
          role="group"
          aria-label="Filter opportunities by category"
        >
          {OPPORTUNITY_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search & Secondary Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <label htmlFor="opportunity-search" className="sr-only">
              Search opportunities
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="opportunity-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, organizer, or skill..."
              className="w-full rounded-lg border border-slate-700/80 bg-[#0A0F22] pl-10 pr-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="level-filter" className="sr-only">
              Filter by education level
            </label>
            <select
              id="level-filter"
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(e.target.value as EducationLevel | 'All')
              }
              className="w-full rounded-lg border border-slate-700/80 bg-[#0A0F22] px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Education Levels</option>
              <option value={studentLevel}>My Level ({studentLevel})</option>
              {EDUCATION_LEVELS.filter((l) => l !== studentLevel).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center">
            <button
              type="button"
              onClick={() => setSavedOnly((prev) => !prev)}
              aria-pressed={savedOnly}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition whitespace-nowrap ${
                savedOnly
                  ? 'border-indigo-500 bg-indigo-600/20 text-indigo-100'
                  : 'border-slate-700/80 bg-[#0A0F22] text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              <span>Saved Only ({savedOpportunityIds.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Opportunity Grid */}
      {filtered.length === 0 ? (
        <section className="rounded-2xl border border-slate-800/90 bg-[#10172B] p-10 text-center space-y-3">
          <p className="text-base font-medium text-white">
            No opportunities match your filters
          </p>
          <p className="text-sm text-slate-400">
            Try clearing your search query or switching back to &ldquo;All&rdquo; categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
              setLevelFilter('All');
              setSavedOnly(false);
            }}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const isSaved = savedOpportunityIds.includes(opp.id);
            const safeUrl = opp.applyUrl.startsWith('https://')
              ? opp.applyUrl
              : 'https://devpost.com/';

            return (
              <article
                key={opp.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#10172B] p-6 space-y-4 hover:border-slate-700 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-indigo-300 font-medium">
                        {opp.category} · {opp.mode} · {opp.location}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-white">
                        {opp.title}
                      </h3>
                      <p className="text-xs text-slate-400">{opp.organizer}</p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-amber-300 shrink-0">
                      Due {opp.deadline}
                    </span>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {opp.description}
                  </p>

                  <div className="border-t border-slate-800/70 pt-3 space-y-1.5 text-xs">
                    <p className="text-slate-200">
                      <span className="text-slate-400">Reward / Stipend:</span>{' '}
                      {opp.rewardOrStipend}
                    </p>
                    <p className="text-slate-200">
                      <span className="text-slate-400">Eligible:</span>{' '}
                      {opp.eligibility.join(' · ')}
                    </p>
                    <p className="text-slate-300">
                      <span className="text-slate-400">Skills:</span>{' '}
                      {opp.skillsFocused.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-800/70 pt-4">
                  <button
                    type="button"
                    onClick={() => onToggleSave(opp.id)}
                    aria-pressed={isSaved}
                    aria-label={`${isSaved ? 'Remove bookmark for' : 'Save'} ${opp.title}`}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                      isSaved
                        ? 'border-indigo-500/60 bg-indigo-500/20 text-indigo-100'
                        : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isSaved ? 'Saved' : 'Save Opportunity'}</span>
                  </button>

                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110 transition whitespace-nowrap"
                  >
                    <span>Apply / Details</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
