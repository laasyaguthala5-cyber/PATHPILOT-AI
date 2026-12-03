export type EducationLevel = 'Class 10' | 'Intermediate' | 'Diploma' | 'College';

export type NavSection =
  | 'dashboard'
  | 'profile'
  | 'discovery'
  | 'roadmap'
  | 'opportunities'
  | 'agent';

export interface StudentProfile {
  name: string;
  educationLevel: EducationLevel;
  favouriteSubjects: string[];
  interests: string[];
  skills: string[];
  careerGoals: string;
  updatedAt?: string;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  tagline: string;
  whySuitable: string;
  requiredEducation: string;
  requiredSkills: string[];
  starterRoles: string[];
  estimatedTimeToJobReady: string;
  growthOutlook: string;
}

export interface RoadmapSkill {
  id: string;
  name: string;
  category: 'Core' | 'Technical' | 'Tooling' | 'Soft Skill';
  priority: 'Essential' | 'Recommended';
  description: string;
  completed: boolean;
}

export interface RoadmapCourse {
  id: string;
  title: string;
  provider: string;
  duration: string;
  level: string;
  focusSkill: string;
  url: string;
}

export interface WeeklyTarget {
  id: string;
  weekNumber: number;
  title: string;
  objective: string;
  deliverable: string;
  estimatedHours: number;
  completed: boolean;
}

export interface PracticalProject {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  skillsApplied: string[];
  expectedOutcome: string;
  completed: boolean;
}

export interface CareerRoadmap {
  careerId: string;
  careerTitle: string;
  generatedAt: string;
  overview: string;
  skillsToLearn: RoadmapSkill[];
  coursesToStudy: RoadmapCourse[];
  weeklyTargets: WeeklyTarget[];
  practicalProjects: PracticalProject[];
}

export type OpportunityCategory =
  | 'Hackathons'
  | 'Internships'
  | 'Coding Competitions'
  | 'Scholarships'
  | 'Workshops';

export interface Opportunity {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  deadline: string;
  mode: 'Online' | 'Hybrid' | 'In-Person';
  location: string;
  eligibility: EducationLevel[];
  rewardOrStipend: string;
  description: string;
  skillsFocused: string[];
  applyUrl: string;
}

export interface ActionPlanItem {
  id: string;
  dayOrPhase: string;
  task: string;
  focusArea: string;
  completed: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  actionSuggestions?: string[];
}

export interface StudentWorkspaceState {
  profileId: string;
  profile: StudentProfile;
  discoveredCareers: CareerRecommendation[];
  selectedCareer: CareerRecommendation | null;
  roadmap: CareerRoadmap | null;
  savedOpportunityIds: string[];
  weeklyActionPlan: ActionPlanItem[];
  aiRecommendations: string[];
  chatHistory: ChatMessage[];
}
