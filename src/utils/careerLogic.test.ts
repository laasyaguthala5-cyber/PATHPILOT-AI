import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRoadmapProgress,
  computeDashboardMetrics,
  filterOpportunities,
  sanitizeTagList,
  validateStudentProfile,
} from './careerLogic';
import { STUDENT_OPPORTUNITIES } from '../data/opportunities';
import { CareerRoadmap, StudentProfile, StudentWorkspaceState } from '../types';

test('validateStudentProfile flags missing required fields', () => {
  const invalid: StudentProfile = {
    name: 'A',
    educationLevel: 'College',
    favouriteSubjects: [],
    interests: [],
    skills: [],
    careerGoals: 'Short',
  };

  const result = validateStudentProfile(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.favouriteSubjects);
  assert.ok(result.errors.interests);
  assert.ok(result.errors.careerGoals);
});

test('validateStudentProfile accepts a complete student profile', () => {
  const valid: StudentProfile = {
    name: 'Rohan Mehta',
    educationLevel: 'Diploma',
    favouriteSubjects: ['Mathematics', 'Electronics'],
    interests: ['Robotics', 'Embedded Systems'],
    skills: ['C Programming'],
    careerGoals: 'Become an embedded firmware engineer in two years.',
  };

  const result = validateStudentProfile(valid);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('calculateRoadmapProgress computes counts and rounded percentage accurately', () => {
  assert.equal(calculateRoadmapProgress(null).percentage, 0);

  const roadmap: CareerRoadmap = {
    careerId: 'c1',
    careerTitle: 'AI Engineer',
    generatedAt: '2026-12-03T00:00:00Z',
    overview: 'Structured path',
    skillsToLearn: [
      {
        id: 's1',
        name: 'Python',
        category: 'Core',
        priority: 'Essential',
        description: 'Core language',
        completed: true,
      },
      {
        id: 's2',
        name: 'Linear Algebra',
        category: 'Technical',
        priority: 'Essential',
        description: 'Vectors and matrices',
        completed: false,
      },
    ],
    coursesToStudy: [],
    weeklyTargets: [
      {
        id: 'w1',
        weekNumber: 1,
        title: 'Foundations',
        objective: 'Learn syntax',
        deliverable: 'CLI app',
        estimatedHours: 6,
        completed: true,
      },
      {
        id: 'w2',
        weekNumber: 2,
        title: 'Data structures',
        objective: 'Lists and dicts',
        deliverable: 'Parser',
        estimatedHours: 8,
        completed: false,
      },
    ],
    practicalProjects: [
      {
        id: 'p1',
        title: 'Study Tracker',
        difficulty: 'Beginner',
        summary: 'CLI tracker',
        skillsApplied: ['Python'],
        expectedOutcome: 'Working repo',
        completed: true,
      },
    ],
  };

  const summary = calculateRoadmapProgress(roadmap);
  assert.equal(summary.skillsCompleted, 1);
  assert.equal(summary.weeksCompleted, 1);
  assert.equal(summary.projectsCompleted, 1);
  assert.equal(summary.completedMilestones, 3);
  assert.equal(summary.totalMilestones, 5);
  assert.equal(summary.percentage, 60);
});

test('filterOpportunities filters by category, education level, query, and saved state', () => {
  const hackathons = filterOpportunities(STUDENT_OPPORTUNITIES, {
    category: 'Hackathons',
    query: '',
  });
  assert.ok(hackathons.length >= 2);
  assert.ok(hackathons.every((o) => o.category === 'Hackathons'));

  const class10Eligible = filterOpportunities(STUDENT_OPPORTUNITIES, {
    category: 'All',
    query: '',
    educationLevel: 'Class 10',
  });
  assert.ok(class10Eligible.every((o) => o.eligibility.includes('Class 10')));

  const savedFiltered = filterOpportunities(STUDENT_OPPORTUNITIES, {
    category: 'All',
    query: 'climate',
    savedOnly: true,
    savedIds: ['opp-hack-1', 'opp-work-1'],
  });
  assert.equal(savedFiltered.length, 1);
  assert.equal(savedFiltered[0].id, 'opp-hack-1');
});

test('sanitizeTagList splits comma-separated inputs and prevents case-insensitive duplicates', () => {
  const next = sanitizeTagList('Python, React, python,  TypeScript ', ['Python']);
  assert.deepEqual(next, ['Python', 'React', 'TypeScript']);
});

test('computeDashboardMetrics identifies next uncompleted milestone and counts', () => {
  const state: StudentWorkspaceState = {
    profileId: 'default',
    profile: {
      name: 'Maya',
      educationLevel: 'College',
      favouriteSubjects: ['CS'],
      interests: ['AI'],
      skills: ['JS'],
      careerGoals: 'Build intelligent software products',
    },
    discoveredCareers: [],
    selectedCareer: null,
    roadmap: {
      careerId: 'ai',
      careerTitle: 'ML Engineer',
      generatedAt: '2026-12-03T00:00:00Z',
      overview: 'Path',
      skillsToLearn: [
        {
          id: 's1',
          name: 'Python',
          category: 'Core',
          priority: 'Essential',
          description: 'Core',
          completed: true,
        },
        {
          id: 's2',
          name: 'PyTorch',
          category: 'Technical',
          priority: 'Essential',
          description: 'Deep learning',
          completed: false,
        },
      ],
      coursesToStudy: [],
      weeklyTargets: [
        {
          id: 'w1',
          weekNumber: 1,
          title: 'Week 1',
          objective: 'Setup',
          deliverable: 'Env',
          estimatedHours: 5,
          completed: false,
        },
      ],
      practicalProjects: [],
    },
    savedOpportunityIds: ['opp-hack-1'],
    weeklyActionPlan: [
      {
        id: 'a1',
        dayOrPhase: 'Day 1',
        task: 'Install Python',
        focusArea: 'Setup',
        completed: true,
      },
      {
        id: 'a2',
        dayOrPhase: 'Day 2',
        task: 'Write tensor script',
        focusArea: 'Practice',
        completed: false,
      },
    ],
    aiRecommendations: ['Focus on PyTorch fundamentals this week.'],
    chatHistory: [],
  };

  const metrics = computeDashboardMetrics(state);
  assert.equal(metrics.actionCompleted, 1);
  assert.equal(metrics.actionTotal, 2);
  assert.equal(metrics.savedOpportunitiesCount, 1);
  assert.equal(metrics.nextSkill?.id, 's2');
  assert.equal(metrics.nextTarget?.id, 'w1');
});
