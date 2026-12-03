import { useCallback, useEffect, useState } from 'react';
import { Loader2, Menu, Sparkles } from 'lucide-react';
import { AiAgentView } from './components/AiAgentView';
import { CareerDiscoveryView } from './components/CareerDiscoveryView';
import { CareerRoadmapView } from './components/CareerRoadmapView';
import { DashboardView } from './components/DashboardView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { ProfileView } from './components/ProfileView';
import { Sidebar } from './components/Sidebar';
import { STUDENT_OPPORTUNITIES } from './data/opportunities';
import {
  CareerRecommendation,
  ChatMessage,
  NavSection,
  Opportunity,
  StudentProfile,
  StudentWorkspaceState,
} from './types';
import {
  fetchOpportunities,
  fetchWorkspaceState,
  getOrCreateProfileId,
  loadStateCache,
  persistWorkspaceState,
  requestAgentChat,
  requestCareerDiscovery,
  requestRoadmapGeneration,
  saveStateCache,
} from './utils/api';
import {
  EMPTY_STUDENT_PROFILE,
  calculateRoadmapProgress,
} from './utils/careerLogic';

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  profile: 'Student Profile',
  discovery: 'AI Career Discovery',
  roadmap: 'Personal Career Roadmap',
  opportunities: 'Opportunities',
  agent: 'Personal AI Career Agent',
};

function createInitialClientState(profileId: string): StudentWorkspaceState {
  return {
    profileId,
    profile: EMPTY_STUDENT_PROFILE,
    discoveredCareers: [],
    selectedCareer: null,
    roadmap: null,
    savedOpportunityIds: ['opp-hack-1', 'opp-work-1'],
    weeklyActionPlan: [],
    aiRecommendations: [
      'Complete your Student Profile so PATHPILOT AI can discover 3 tailored career paths.',
      'Explore upcoming Hackathons and Workshops matched to your education level.',
    ],
    chatHistory: [],
  };
}

export default function App() {
  const [profileId] = useState<string>(() => getOrCreateProfileId());
  const [state, setState] = useState<StudentWorkspaceState>(() => {
    return loadStateCache(profileId) ?? createInitialClientState(profileId);
  });
  const [opportunities, setOpportunities] = useState<Opportunity[]>(
    STUDENT_OPPORTUNITIES,
  );
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [initialLoading, setInitialLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [remoteState, remoteOpps] = await Promise.all([
          fetchWorkspaceState(profileId),
          fetchOpportunities(),
        ]);
        if (!active) return;

        setOpportunities(remoteOpps);
        const cached = loadStateCache(profileId);

        // Prefer whichever state has richer profile/roadmap data if remote is blank
        const remoteHasProfile = remoteState.profile?.name?.trim().length > 0;
        const cachedHasProfile = Boolean(cached?.profile?.name?.trim().length);
        if (!remoteHasProfile && cachedHasProfile && cached) {
          setState(cached);
          persistWorkspaceState(cached).catch(() => undefined);
        } else {
          setState(remoteState);
          saveStateCache(remoteState);
        }
      } catch {
        // Keep local cache / default opportunities if backend hydration is temporarily unavailable
      } finally {
        if (active) setInitialLoading(false);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, [profileId]);

  const updateAndPersist = useCallback(
    (updater: (prev: StudentWorkspaceState) => StudentWorkspaceState) => {
      setState((prev) => {
        const next = updater(prev);
        saveStateCache(next);
        persistWorkspaceState(next).catch(() => undefined);
        return next;
      });
    },
    [],
  );

  const handleSaveProfile = async (
    nextProfile: StudentProfile,
    goToDiscovery = false,
  ) => {
    setSavingProfile(true);
    try {
      const nextState: StudentWorkspaceState = {
        ...state,
        profile: {
          ...nextProfile,
          updatedAt: new Date().toISOString(),
        },
      };
      setState(nextState);
      saveStateCache(nextState);
      await persistWorkspaceState(nextState);
      if (goToDiscovery) {
        setActiveSection('discovery');
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDiscoverCareers = async () => {
    setDiscovering(true);
    setDiscoveryError(null);
    try {
      const careers = await requestCareerDiscovery(state.profile);
      updateAndPersist((prev) => ({
        ...prev,
        discoveredCareers: careers,
        aiRecommendations: [
          `Reviewed your ${prev.profile.educationLevel} profile and found 3 matching careers: ${careers.map((c) => c.title).join(', ')}.`,
          'Select one career to generate your personalized weekly learning roadmap.',
        ],
      }));
    } catch (err) {
      setDiscoveryError(
        err instanceof Error ? err.message : 'Unable to discover careers.',
      );
    } finally {
      setDiscovering(false);
    }
  };

  const handleSelectCareer = (career: CareerRecommendation) => {
    updateAndPersist((prev) => {
      const changed = prev.selectedCareer?.title !== career.title;
      return {
        ...prev,
        selectedCareer: career,
        roadmap: changed ? null : prev.roadmap,
        aiRecommendations: [
          `Selected target career: ${career.title}.`,
          `Generate your personalized roadmap to start tracking skills, courses, and weekly targets.`,
        ],
      };
    });
  };

  const handleGenerateRoadmap = async () => {
    if (!state.selectedCareer) return;
    setGeneratingRoadmap(true);
    setRoadmapError(null);
    try {
      const result = await requestRoadmapGeneration(
        state.profile,
        state.selectedCareer,
      );
      updateAndPersist((prev) => ({
        ...prev,
        roadmap: result.roadmap,
        weeklyActionPlan: result.weeklyActionPlan,
        aiRecommendations:
          result.aiRecommendations.length > 0
            ? result.aiRecommendations
            : prev.aiRecommendations,
      }));
    } catch (err) {
      setRoadmapError(
        err instanceof Error ? err.message : 'Unable to generate roadmap.',
      );
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  const handleToggleSkill = (skillId: string) => {
    updateAndPersist((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          skillsToLearn: prev.roadmap.skillsToLearn.map((s) =>
            s.id === skillId ? { ...s, completed: !s.completed } : s,
          ),
        },
      };
    });
  };

  const handleToggleWeek = (weekId: string) => {
    updateAndPersist((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          weeklyTargets: prev.roadmap.weeklyTargets.map((w) =>
            w.id === weekId ? { ...w, completed: !w.completed } : w,
          ),
        },
      };
    });
  };

  const handleToggleProject = (projectId: string) => {
    updateAndPersist((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          practicalProjects: prev.roadmap.practicalProjects.map((p) =>
            p.id === projectId ? { ...p, completed: !p.completed } : p,
          ),
        },
      };
    });
  };

  const handleToggleActionItem = (actionId: string) => {
    updateAndPersist((prev) => ({
      ...prev,
      weeklyActionPlan: prev.weeklyActionPlan.map((item) =>
        item.id === actionId ? { ...item, completed: !item.completed } : item,
      ),
    }));
  };

  const handleToggleSaveOpportunity = (oppId: string) => {
    updateAndPersist((prev) => {
      const exists = prev.savedOpportunityIds.includes(oppId);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((id) => id !== oppId)
          : [...prev.savedOpportunityIds, oppId],
      };
    });
  };

  const handleSendChatMessage = async (message: string) => {
    setChatLoading(true);
    setChatError(null);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };

    const optimisticHistory = [...state.chatHistory, userMessage];
    updateAndPersist((prev) => ({
      ...prev,
      chatHistory: [...prev.chatHistory, userMessage],
    }));

    try {
      const response = await requestAgentChat({
        message,
        history: optimisticHistory,
        context: state,
      });

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        timestamp: new Date().toISOString(),
        actionSuggestions: response.actionSuggestions,
      };

      updateAndPersist((prev) => ({
        ...prev,
        chatHistory: [...prev.chatHistory, assistantMessage],
        weeklyActionPlan:
          response.weeklyPlanItems && response.weeklyPlanItems.length > 0
            ? response.weeklyPlanItems
            : prev.weeklyActionPlan,
        aiRecommendations: response.updatedRecommendation
          ? [
              response.updatedRecommendation,
              ...prev.aiRecommendations.slice(0, 3),
            ]
          : prev.aiRecommendations,
      }));
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : 'Unable to reach AI Career Agent.',
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleClearChat = () => {
    updateAndPersist((prev) => ({
      ...prev,
      chatHistory: [],
    }));
  };

  const progress = calculateRoadmapProgress(state.roadmap);

  const headerPrimaryAction = (() => {
    if (activeSection === 'agent') {
      return state.selectedCareer
        ? { label: 'View Roadmap', section: 'roadmap' as NavSection }
        : { label: 'Dashboard', section: 'dashboard' as NavSection };
    }
    if (activeSection === 'discovery') {
      return { label: 'Ask AI Agent', section: 'agent' as NavSection };
    }
    if (activeSection === 'profile') {
      return { label: 'Dashboard', section: 'dashboard' as NavSection };
    }
    if (!state.profile.name.trim()) {
      return { label: 'Setup Profile', section: 'profile' as NavSection };
    }
    if (!state.selectedCareer) {
      return { label: 'Discover Careers', section: 'discovery' as NavSection };
    }
    return { label: 'Ask AI Agent', section: 'agent' as NavSection };
  })();

  return (
    <div className="min-h-screen bg-[#070B19] text-slate-100 flex">
      {/* Subtle top ambient indigo/navy wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-radial-[ellipse_at_top] from-indigo-900/20 via-blue-950/10 to-transparent"
      />

      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        profile={state.profile}
        selectedCareer={state.selectedCareer}
        progressPercentage={progress.percentage}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-800/80 bg-[#070B19]/90 backdrop-blur-md px-4 sm:px-8 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg border border-slate-800 bg-[#10172B] p-2 text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-indigo-400"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                {SECTION_TITLES[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {initialLoading && (
              <Loader2
                className="h-4 w-4 animate-spin text-indigo-400"
                aria-label="Loading workspace"
              />
            )}
            <button
              type="button"
              onClick={() => setActiveSection(headerPrimaryAction.section)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110 transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{headerPrimaryAction.label}</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              opportunities={opportunities}
              onNavigate={setActiveSection}
              onToggleActionItem={handleToggleActionItem}
            />
          )}

          {activeSection === 'profile' && (
            <ProfileView
              profile={state.profile}
              onSaveProfile={handleSaveProfile}
              saving={savingProfile}
            />
          )}

          {activeSection === 'discovery' && (
            <CareerDiscoveryView
              profile={state.profile}
              careers={state.discoveredCareers}
              selectedCareer={state.selectedCareer}
              loading={discovering}
              error={discoveryError}
              onDiscover={handleDiscoverCareers}
              onSelectCareer={handleSelectCareer}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'roadmap' && (
            <CareerRoadmapView
              selectedCareer={state.selectedCareer}
              roadmap={state.roadmap}
              loading={generatingRoadmap}
              error={roadmapError}
              onGenerateRoadmap={handleGenerateRoadmap}
              onToggleSkill={handleToggleSkill}
              onToggleWeek={handleToggleWeek}
              onToggleProject={handleToggleProject}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'opportunities' && (
            <OpportunitiesView
              opportunities={opportunities}
              savedOpportunityIds={state.savedOpportunityIds}
              studentLevel={state.profile.educationLevel}
              onToggleSave={handleToggleSaveOpportunity}
            />
          )}

          {activeSection === 'agent' && (
            <AiAgentView
              state={state}
              loading={chatLoading}
              error={chatError}
              onSendMessage={handleSendChatMessage}
              onClearChat={handleClearChat}
            />
          )}
        </main>
      </div>
    </div>
  );
}
