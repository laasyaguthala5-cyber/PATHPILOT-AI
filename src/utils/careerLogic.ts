import {
  CareerRoadmap,
  EducationLevel,
  Opportunity,
  OpportunityCategory,
  StudentProfile,
  StudentWorkspaceState,
} from '../types';

export const EDUCATION_LEVELS: EducationLevel[] = [
  'Class 10',
  'Intermediate',
  'Diploma',
  'College',
];

export const OPPORTUNITY_CATEGORIES: Array<'All' | OpportunityCategory> = [
  'All',
  'Hackathons',
  'Internships',
  'Coding Competitions',
  'Scholarships',
  'Workshops',
];

export const SAMPLE_STUDENT_PROFILE: StudentProfile = {
  name: 'Ananya Verma',
  educationLevel: 'College',
  favouriteSubjects: ['Computer Science', 'Mathematics', 'Design Thinking'],
  interests: ['Artificial Intelligence', 'Building Web Apps', 'Problem Solving'],
  skills: ['Python Basics', 'HTML & CSS', 'Git'],
  careerGoals:
    'Land a summer software or AI engineering internship and build 3 standout portfolio projects.',
};

export const EMPTY_STUDENT_PROFILE: StudentProfile = {
  name: '',
  educationLevel: 'College',
  favouriteSubjects: [],
  interests: [],
  skills: [],
  careerGoals: '',
};

export interface ProfileValidationErrors {
  name?: string;
  educationLevel?: string;
  favouriteSubjects?: string;
  interests?: string;
  careerGoals?: string;
}

export function validateStudentProfile(profile: StudentProfile): {
  valid: boolean;
  errors: ProfileValidationErrors;
} {
  const errors: ProfileValidationErrors = {};

  if (!profile.name || profile.name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  if (!EDUCATION_LEVELS.includes(profile.educationLevel)) {
    errors.educationLevel = 'Please select your current education level.';
  }

  if (!profile.favouriteSubjects || profile.favouriteSubjects.length === 0) {
    errors.favouriteSubjects = 'Add at least one favourite subject.';
  }

  if (!profile.interests || profile.interests.length === 0) {
    errors.interests = 'Add at least one interest so AI can tailor your path.';
  }

  if (!profile.careerGoals || profile.careerGoals.trim().length < 8) {
    errors.careerGoals =
      'Describe your career goal in a short sentence (at least 8 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface RoadmapProgressSummary {
  skillsCompleted: number;
  skillsTotal: number;
  weeksCompleted: number;
  weeksTotal: number;
  projectsCompleted: number;
  projectsTotal: number;
  completedMilestones: number;
  totalMilestones: number;
  percentage: number;
}

export function calculateRoadmapProgress(
  roadmap: CareerRoadmap | null | undefined,
): RoadmapProgressSummary {
  if (!roadmap) {
    return {
      skillsCompleted: 0,
      skillsTotal: 0,
      weeksCompleted: 0,
      weeksTotal: 0,
      projectsCompleted: 0,
      projectsTotal: 0,
      completedMilestones: 0,
      totalMilestones: 0,
      percentage: 0,
    };
  }

  const skillsCompleted = roadmap.skillsToLearn.filter((s) => s.completed).length;
  const skillsTotal = roadmap.skillsToLearn.length;
  const weeksCompleted = roadmap.weeklyTargets.filter((w) => w.completed).length;
  const weeksTotal = roadmap.weeklyTargets.length;
  const projectsCompleted = roadmap.practicalProjects.filter((p) => p.completed).length;
  const projectsTotal = roadmap.practicalProjects.length;

  const completedMilestones = skillsCompleted + weeksCompleted + projectsCompleted;
  const totalMilestones = skillsTotal + weeksTotal + projectsTotal;
  const percentage =
    totalMilestones === 0
      ? 0
      : Math.round((completedMilestones / totalMilestones) * 100);

  return {
    skillsCompleted,
    skillsTotal,
    weeksCompleted,
    weeksTotal,
    projectsCompleted,
    projectsTotal,
    completedMilestones,
    totalMilestones,
    percentage,
  };
}

export interface OpportunityFilterOptions {
  category: 'All' | OpportunityCategory;
  query: string;
  educationLevel?: EducationLevel | 'All';
  savedOnly?: boolean;
  savedIds?: string[];
}

export function filterOpportunities(
  opportunities: Opportunity[],
  options: OpportunityFilterOptions,
): Opportunity[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  const savedSet = new Set(options.savedIds ?? []);

  return opportunities.filter((opp) => {
    if (options.category !== 'All' && opp.category !== options.category) {
      return false;
    }

    if (
      options.educationLevel &&
      options.educationLevel !== 'All' &&
      !opp.eligibility.includes(options.educationLevel)
    ) {
      return false;
    }

    if (options.savedOnly && !savedSet.has(opp.id)) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const searchable = [
        opp.title,
        opp.organizer,
        opp.category,
        opp.description,
        ...opp.skillsFocused,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function computeDashboardMetrics(state: StudentWorkspaceState) {
  const progress = calculateRoadmapProgress(state.roadmap);
  const actionCompleted = state.weeklyActionPlan.filter((a) => a.completed).length;
  const actionTotal = state.weeklyActionPlan.length;
  const nextTarget =
    state.roadmap?.weeklyTargets.find((target) => !target.completed) ?? null;
  const nextSkill =
    state.roadmap?.skillsToLearn.find((skill) => !skill.completed) ?? null;

  return {
    progress,
    actionCompleted,
    actionTotal,
    savedOpportunitiesCount: state.savedOpportunityIds.length,
    nextTarget,
    nextSkill,
  };
}

export function sanitizeTagList(rawInput: string, existing: string[]): string[] {
  const parts = rawInput
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && item.length <= 48);

  const merged = [...existing];
  for (const part of parts) {
    const duplicate = merged.some(
      (item) => item.toLowerCase() === part.toLowerCase(),
    );
    if (!duplicate && merged.length < 15) {
      merged.push(part);
    }
  }
  return merged;
}
