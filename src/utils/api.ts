import {
  ActionPlanItem,
  CareerRecommendation,
  CareerRoadmap,
  ChatMessage,
  Opportunity,
  StudentProfile,
  StudentWorkspaceState,
} from '../types';

const PROFILE_ID_STORAGE_KEY = 'pathpilot_profile_id';
const STATE_CACHE_PREFIX = 'pathpilot_state_';

export function getOrCreateProfileId(): string {
  try {
    const existing = window.localStorage.getItem(PROFILE_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{3,48}$/.test(existing)) {
      return existing;
    }
    const created = `student-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(PROFILE_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return 'default-student';
  }
}

export function saveStateCache(state: StudentWorkspaceState): void {
  try {
    window.localStorage.setItem(
      `${STATE_CACHE_PREFIX}${state.profileId}`,
      JSON.stringify(state),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStateCache(profileId: string): StudentWorkspaceState | null {
  try {
    const raw = window.localStorage.getItem(`${STATE_CACHE_PREFIX}${profileId}`);
    if (!raw) return null;
    return JSON.parse(raw) as StudentWorkspaceState;
  } catch {
    return null;
  }
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchWorkspaceState(
  profileId: string,
): Promise<StudentWorkspaceState> {
  const res = await fetch(`/api/state?profileId=${encodeURIComponent(profileId)}`);
  return parseJsonResponse<StudentWorkspaceState>(res);
}

export async function persistWorkspaceState(
  state: StudentWorkspaceState,
): Promise<StudentWorkspaceState> {
  saveStateCache(state);
  const res = await fetch(
    `/api/state?profileId=${encodeURIComponent(state.profileId)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    },
  );
  return parseJsonResponse<StudentWorkspaceState>(res);
}

export async function fetchOpportunities(): Promise<Opportunity[]> {
  const res = await fetch('/api/opportunities');
  const data = await parseJsonResponse<{ opportunities: Opportunity[] }>(res);
  return data.opportunities;
}

export async function requestCareerDiscovery(
  profile: StudentProfile,
): Promise<CareerRecommendation[]> {
  const res = await fetch('/api/ai/discover-careers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile }),
  });
  const data = await parseJsonResponse<{ careers: CareerRecommendation[] }>(res);
  return data.careers;
}

export async function requestRoadmapGeneration(
  profile: StudentProfile,
  career: CareerRecommendation,
): Promise<{
  roadmap: CareerRoadmap;
  weeklyActionPlan: ActionPlanItem[];
  aiRecommendations: string[];
}> {
  const res = await fetch('/api/ai/generate-roadmap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile, career }),
  });
  return parseJsonResponse<{
    roadmap: CareerRoadmap;
    weeklyActionPlan: ActionPlanItem[];
    aiRecommendations: string[];
  }>(res);
}

export async function requestAgentChat(payload: {
  message: string;
  history: ChatMessage[];
  context: StudentWorkspaceState;
}): Promise<{
  reply: string;
  actionSuggestions: string[];
  weeklyPlanItems?: ActionPlanItem[];
  updatedRecommendation?: string;
}> {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{
    reply: string;
    actionSuggestions: string[];
    weeklyPlanItems?: ActionPlanItem[];
    updatedRecommendation?: string;
  }>(res);
}
