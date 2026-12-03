import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { STUDENT_OPPORTUNITIES } from './src/data/opportunities';
import {
  CareerRecommendation,
  CareerRoadmap,
  ChatMessage,
  StudentProfile,
  StudentWorkspaceState,
} from './src/types';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data', 'students');
const GEMINI_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new HttpError(
      503,
      'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets to enable AI features.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function sanitizeProfileId(raw: unknown): string {
  const id = typeof raw === 'string' && raw.trim() ? raw.trim() : 'default-student';
  if (!/^[a-zA-Z0-9_-]{3,48}$/.test(id)) {
    throw new HttpError(400, 'Invalid profile identifier format.');
  }
  return id;
}

function resolveProfilePath(profileId: string): string {
  const safeId = sanitizeProfileId(profileId);
  const resolved = path.resolve(DATA_DIR, `${safeId}.json`);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new HttpError(400, 'Invalid storage path.');
  }
  return resolved;
}

function createDefaultState(profileId: string): StudentWorkspaceState {
  return {
    profileId,
    profile: {
      name: '',
      educationLevel: 'College',
      favouriteSubjects: [],
      interests: [],
      skills: [],
      careerGoals: '',
    },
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

async function readState(profileId: string): Promise<StudentWorkspaceState> {
  const filePath = resolveProfilePath(profileId);
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw) as StudentWorkspaceState;
    return parsed;
  } catch {
    return createDefaultState(profileId);
  }
}

async function writeState(
  profileId: string,
  state: StudentWorkspaceState,
): Promise<StudentWorkspaceState> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const filePath = resolveProfilePath(profileId);
  const sanitized: StudentWorkspaceState = {
    ...state,
    profileId,
  };
  await fs.writeFile(filePath, JSON.stringify(sanitized, null, 2), 'utf-8');
  return sanitized;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  if (err instanceof HttpError) {
    return { status: err.status, message: err.message };
  }
  let rawMsg = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(rawMsg) as { error?: { message?: string; code?: number } };
    if (parsed?.error?.message) {
      rawMsg = parsed.error.message;
    }
  } catch {
    // Not raw JSON
  }

  if (
    rawMsg.includes('PERMISSION_DENIED') ||
    rawMsg.includes('API_KEY_INVALID') ||
    rawMsg.includes('403') ||
    rawMsg.includes('API key not valid')
  ) {
    return {
      status: 400,
      message: 'Gemini API key issue detected. Please verify your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('429')) {
    return {
      status: 429,
      message: 'Gemini AI rate limit reached. Please wait a moment and try again.',
    };
  }
  if (rawMsg.includes('503') || rawMsg.includes('UNAVAILABLE') || rawMsg.includes('high demand')) {
    return {
      status: 503,
      message: 'The AI service is experiencing temporary high demand. Please click Retry in a few seconds.',
    };
  }
  return {
    status: 502,
    message: `AI service error: ${rawMsg}`,
  };
}

async function callWithModelFallback<T>(
  runForModel: (model: string) => Promise<T>,
): Promise<T> {
  const models = [GEMINI_MODEL, 'gemini-3.1-flash-lite'];
  let lastError: unknown;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await runForModel(model);
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('API_KEY_INVALID') ||
          msg.includes('PERMISSION_DENIED') ||
          msg.includes('API key not valid')
        ) {
          throw err;
        }
        const isTransient =
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('429') ||
          msg.includes('high demand');
        if (!isTransient) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

function validateProfilePayload(body: unknown): StudentProfile {
  if (!body || typeof body !== 'object') {
    throw new HttpError(400, 'Student profile payload is required.');
  }
  const p = body as Partial<StudentProfile>;
  if (!p.name || typeof p.name !== 'string' || p.name.trim().length < 2) {
    throw new HttpError(400, 'Student name must be at least 2 characters.');
  }
  const allowedLevels = ['Class 10', 'Intermediate', 'Diploma', 'College'];
  if (!p.educationLevel || !allowedLevels.includes(p.educationLevel)) {
    throw new HttpError(400, 'Please choose a valid education level.');
  }
  return {
    name: p.name.trim().slice(0, 80),
    educationLevel: p.educationLevel,
    favouriteSubjects: Array.isArray(p.favouriteSubjects)
      ? p.favouriteSubjects.map((s) => String(s).trim()).filter(Boolean).slice(0, 15)
      : [],
    interests: Array.isArray(p.interests)
      ? p.interests.map((s) => String(s).trim()).filter(Boolean).slice(0, 15)
      : [],
    skills: Array.isArray(p.skills)
      ? p.skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 15)
      : [],
    careerGoals: typeof p.careerGoals === 'string' ? p.careerGoals.trim().slice(0, 600) : '',
    updatedAt: new Date().toISOString(),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'pathpilot-ai' });
  });

  app.get('/api/opportunities', (_req: Request, res: Response) => {
    res.json({ opportunities: STUDENT_OPPORTUNITIES });
  });

  app.get('/api/state', async (req: Request, res: Response) => {
    try {
      const profileId = sanitizeProfileId(req.query.profileId);
      const state = await readState(profileId);
      res.json(state);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.put('/api/state', async (req: Request, res: Response) => {
    try {
      const profileId = sanitizeProfileId(req.query.profileId ?? req.body?.profileId);
      const incoming = req.body as Partial<StudentWorkspaceState>;
      if (!incoming || typeof incoming !== 'object' || !incoming.profile) {
        throw new HttpError(400, 'Workspace state with profile is required.');
      }
      const saved = await writeState(profileId, {
        profileId,
        profile: incoming.profile,
        discoveredCareers: Array.isArray(incoming.discoveredCareers)
          ? incoming.discoveredCareers.slice(0, 6)
          : [],
        selectedCareer: incoming.selectedCareer ?? null,
        roadmap: incoming.roadmap ?? null,
        savedOpportunityIds: Array.isArray(incoming.savedOpportunityIds)
          ? incoming.savedOpportunityIds.slice(0, 50)
          : [],
        weeklyActionPlan: Array.isArray(incoming.weeklyActionPlan)
          ? incoming.weeklyActionPlan.slice(0, 20)
          : [],
        aiRecommendations: Array.isArray(incoming.aiRecommendations)
          ? incoming.aiRecommendations.slice(0, 10)
          : [],
        chatHistory: Array.isArray(incoming.chatHistory)
          ? incoming.chatHistory.slice(-40)
          : [],
      });
      res.json(saved);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/discover-careers', async (req: Request, res: Response) => {
    try {
      const profile = validateProfilePayload(req.body?.profile);
      const ai = getGeminiClient();

      const prompt = `Analyze this student's background and recommend exactly 3 distinct, realistic, high-potential career paths tailored to their education stage and interests.

Student Profile:
- Name: ${profile.name}
- Education Level: ${profile.educationLevel}
- Favourite Subjects: ${profile.favouriteSubjects.join(', ') || 'Not specified'}
- Interests: ${profile.interests.join(', ') || 'Not specified'}
- Current Skills: ${profile.skills.join(', ') || 'Beginner / Exploring'}
- Career Goals: ${profile.careerGoals || 'Discover a rewarding career path'}

Requirements:
1. Return exactly 3 careers tailored specifically to a ${profile.educationLevel} student.
2. Explain clearly WHY each career suits this specific student (referencing their subjects, interests, and goals).
3. Include realistic required education pathway (starting from ${profile.educationLevel}), essential skills to build, 2-3 starter/entry roles, estimated timeline to become job-ready, and growth outlook.`;

      const response = await callWithModelFallback((model) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            ...(model === GEMINI_MODEL
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            systemInstruction:
              'You are PATHPILOT AI, an expert academic and career guidance advisor for students from Class 10 through College. Provide practical, encouraging, accurate career analysis without generic hype.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      tagline: { type: Type.STRING },
                      whySuitable: { type: Type.STRING },
                      requiredEducation: { type: Type.STRING },
                      requiredSkills: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      starterRoles: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      estimatedTimeToJobReady: { type: Type.STRING },
                      growthOutlook: { type: Type.STRING },
                    },
                    required: [
                      'id',
                      'title',
                      'tagline',
                      'whySuitable',
                      'requiredEducation',
                      'requiredSkills',
                      'starterRoles',
                      'estimatedTimeToJobReady',
                      'growthOutlook',
                    ],
                  },
                },
              },
              required: ['careers'],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        careers?: CareerRecommendation[];
      };
      const careers = (parsed.careers ?? []).slice(0, 3).map((c, idx) => ({
        ...c,
        id: c.id || `career-${idx + 1}-${Date.now()}`,
      }));

      if (careers.length === 0) {
        throw new HttpError(502, 'AI returned an empty career list. Please try again.');
      }

      res.json({ careers });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/generate-roadmap', async (req: Request, res: Response) => {
    try {
      const profile = validateProfilePayload(req.body?.profile);
      const career = req.body?.career as CareerRecommendation | undefined;
      if (!career || typeof career.title !== 'string' || !career.title.trim()) {
        throw new HttpError(400, 'Please select a career before generating a roadmap.');
      }

      const ai = getGeminiClient();

      const prompt = `Create a structured, actionable Personal Career Roadmap for this student pursuing "${career.title}".

Student Context:
- Name: ${profile.name}
- Education Level: ${profile.educationLevel}
- Current Skills: ${profile.skills.join(', ') || 'Starting from scratch'}
- Favourite Subjects: ${profile.favouriteSubjects.join(', ')}
- Career Goal: ${profile.careerGoals}

Selected Career:
- Title: ${career.title}
- Required Skills: ${(career.requiredSkills ?? []).join(', ')}
- Education Path: ${career.requiredEducation}

Generate:
1. overview: A concise 2-sentence roadmap summary tailored to their ${profile.educationLevel} level.
2. skillsToLearn: 6 structured skills (Core, Technical, Tooling, or Soft Skill) with priority (Essential or Recommended) and 1-sentence description.
3. coursesToStudy: 4 real, well-known free or accessible courses/resources (e.g., CS50, freeCodeCamp, Khan Academy, MIT OpenCourseWare, Coursera, fast.ai, Google Skills) with valid https URLs.
4. weeklyTargets: 4 structured weekly learning targets (Week 1 to Week 4) with clear objective, concrete deliverable, and estimatedHours (number 4-12).
5. practicalProjects: 3 hands-on portfolio project ideas (Beginner, Intermediate, Advanced) with skillsApplied and expectedOutcome.
6. weeklyActionPlan: 4 specific action items for THIS week (Day/Phase, task, focusArea).
7. aiRecommendations: 3 personalized next-step recommendations tailored to this student.`;

      const response = await callWithModelFallback((model) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            ...(model === GEMINI_MODEL
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            systemInstruction:
              'You are PATHPILOT AI. Produce practical, concrete learning roadmaps tailored to the student education level. Only cite real well-known educational platforms and valid https URLs.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overview: { type: Type.STRING },
                skillsToLearn: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      name: { type: Type.STRING },
                      category: { type: Type.STRING },
                      priority: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: ['id', 'name', 'category', 'priority', 'description'],
                  },
                },
                coursesToStudy: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      provider: { type: Type.STRING },
                      duration: { type: Type.STRING },
                      level: { type: Type.STRING },
                      focusSkill: { type: Type.STRING },
                      url: { type: Type.STRING },
                    },
                    required: [
                      'id',
                      'title',
                      'provider',
                      'duration',
                      'level',
                      'focusSkill',
                      'url',
                    ],
                  },
                },
                weeklyTargets: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      weekNumber: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      objective: { type: Type.STRING },
                      deliverable: { type: Type.STRING },
                      estimatedHours: { type: Type.INTEGER },
                    },
                    required: [
                      'id',
                      'weekNumber',
                      'title',
                      'objective',
                      'deliverable',
                      'estimatedHours',
                    ],
                  },
                },
                practicalProjects: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                      summary: { type: Type.STRING },
                      skillsApplied: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      expectedOutcome: { type: Type.STRING },
                    },
                    required: [
                      'id',
                      'title',
                      'difficulty',
                      'summary',
                      'skillsApplied',
                      'expectedOutcome',
                    ],
                  },
                },
                weeklyActionPlan: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      dayOrPhase: { type: Type.STRING },
                      task: { type: Type.STRING },
                      focusArea: { type: Type.STRING },
                    },
                    required: ['id', 'dayOrPhase', 'task', 'focusArea'],
                  },
                },
                aiRecommendations: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: [
                'overview',
                'skillsToLearn',
                'coursesToStudy',
                'weeklyTargets',
                'practicalProjects',
                'weeklyActionPlan',
                'aiRecommendations',
              ],
            },
          },
        }),
      );

      const raw = JSON.parse((response.text ?? '{}').trim());
      const roadmap: CareerRoadmap = {
        careerId: career.id,
        careerTitle: career.title,
        generatedAt: new Date().toISOString(),
        overview: String(raw.overview ?? ''),
        skillsToLearn: (raw.skillsToLearn ?? []).map((s: Record<string, unknown>, idx: number) => ({
          id: String(s.id || `skill-${idx + 1}`),
          name: String(s.name ?? ''),
          category: (['Core', 'Technical', 'Tooling', 'Soft Skill'].includes(String(s.category))
            ? s.category
            : 'Technical') as CareerRoadmap['skillsToLearn'][number]['category'],
          priority: (s.priority === 'Recommended' ? 'Recommended' : 'Essential') as
            | 'Essential'
            | 'Recommended',
          description: String(s.description ?? ''),
          completed: false,
        })),
        coursesToStudy: (raw.coursesToStudy ?? []).map((c: Record<string, unknown>, idx: number) => ({
          id: String(c.id || `course-${idx + 1}`),
          title: String(c.title ?? ''),
          provider: String(c.provider ?? ''),
          duration: String(c.duration ?? '4 weeks'),
          level: String(c.level ?? profile.educationLevel),
          focusSkill: String(c.focusSkill ?? ''),
          url: String(c.url ?? '').startsWith('https://')
            ? String(c.url)
            : 'https://www.coursera.org/',
        })),
        weeklyTargets: (raw.weeklyTargets ?? []).map((w: Record<string, unknown>, idx: number) => ({
          id: String(w.id || `week-${idx + 1}`),
          weekNumber: Number(w.weekNumber || idx + 1),
          title: String(w.title ?? ''),
          objective: String(w.objective ?? ''),
          deliverable: String(w.deliverable ?? ''),
          estimatedHours: Number(w.estimatedHours || 6),
          completed: false,
        })),
        practicalProjects: (raw.practicalProjects ?? []).map(
          (p: Record<string, unknown>, idx: number) => ({
            id: String(p.id || `project-${idx + 1}`),
            title: String(p.title ?? ''),
            difficulty: (['Beginner', 'Intermediate', 'Advanced'].includes(String(p.difficulty))
              ? p.difficulty
              : 'Beginner') as CareerRoadmap['practicalProjects'][number]['difficulty'],
            summary: String(p.summary ?? ''),
            skillsApplied: Array.isArray(p.skillsApplied)
              ? p.skillsApplied.map((x) => String(x))
              : [],
            expectedOutcome: String(p.expectedOutcome ?? ''),
            completed: false,
          }),
        ),
      };

      const weeklyActionPlan = (raw.weeklyActionPlan ?? []).map(
        (a: Record<string, unknown>, idx: number) => ({
          id: String(a.id || `action-${idx + 1}-${Date.now()}`),
          dayOrPhase: String(a.dayOrPhase ?? `Step ${idx + 1}`),
          task: String(a.task ?? ''),
          focusArea: String(a.focusArea ?? career.title),
          completed: false,
        }),
      );

      const aiRecommendations = Array.isArray(raw.aiRecommendations)
        ? raw.aiRecommendations.map((r: unknown) => String(r))
        : [];

      res.json({ roadmap, weeklyActionPlan, aiRecommendations });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      if (!message) {
        throw new HttpError(400, 'Please enter a message for your AI Career Agent.');
      }

      const state = req.body?.context as Partial<StudentWorkspaceState> | undefined;
      const history = Array.isArray(req.body?.history)
        ? (req.body.history as ChatMessage[]).slice(-10)
        : [];

      const profile = state?.profile;
      const selectedCareer = state?.selectedCareer;
      const roadmap = state?.roadmap;

      const completedSkills = roadmap?.skillsToLearn.filter((s) => s.completed).map((s) => s.name) ?? [];
      const pendingSkills = roadmap?.skillsToLearn.filter((s) => !s.completed).map((s) => s.name) ?? [];
      const completedWeeks = roadmap?.weeklyTargets.filter((w) => w.completed).map((w) => w.title) ?? [];
      const pendingWeeks = roadmap?.weeklyTargets.filter((w) => !w.completed).map((w) => w.title) ?? [];
      const completedProjects = roadmap?.practicalProjects.filter((p) => p.completed).map((p) => p.title) ?? [];

      const systemInstruction = `You are PATHPILOT AI's Personal AI Career Agent — an encouraging, pragmatic mentor guiding a student toward job-readiness.

Live Student Context:
- Student Name: ${profile?.name || 'Student'}
- Education Level: ${profile?.educationLevel || 'Not set'}
- Subjects: ${profile?.favouriteSubjects?.join(', ') || 'Not set'}
- Interests: ${profile?.interests?.join(', ') || 'Not set'}
- Current Skills: ${profile?.skills?.join(', ') || 'Exploring'}
- Goal: ${profile?.careerGoals || 'Explore career options'}
- Selected Career: ${selectedCareer ? `${selectedCareer.title} (${selectedCareer.tagline})` : 'None selected yet'}
- Completed Roadmap Skills: ${completedSkills.join(', ') || 'None yet'}
- Remaining Roadmap Skills: ${pendingSkills.join(', ') || 'None generated yet'}
- Completed Weekly Targets: ${completedWeeks.join(', ') || 'None yet'}
- Upcoming Weekly Targets: ${pendingWeeks.join(', ') || 'None yet'}
- Completed Projects: ${completedProjects.join(', ') || 'None yet'}

Instructions:
1. Reference the student's actual selected career and progress directly.
2. Give specific, concrete advice on what to learn next, how to build portfolio projects, or how to prepare for internships/hackathons.
3. If the student asks for a weekly action plan or adjustment based on progress, include 3-4 updated weeklyPlanItems in the structured response so the app can sync them to their Dashboard.
4. Keep your reply clear, structured, and concise (under 220 words unless asked for deeper detail).`;

      const ai = getGeminiClient();

      const transcript = history
        .map((m) => `${m.role === 'user' ? 'Student' : 'Career Agent'}: ${m.content}`)
        .join('\n');

      const fullPrompt = transcript
        ? `Previous conversation:\n${transcript}\n\nStudent: ${message}`
        : `Student: ${message}`;

      const response = await callWithModelFallback((model) =>
        ai.models.generateContent({
          model,
          contents: fullPrompt,
          config: {
            ...(model === GEMINI_MODEL
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING },
                actionSuggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                weeklyPlanItems: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayOrPhase: { type: Type.STRING },
                      task: { type: Type.STRING },
                      focusArea: { type: Type.STRING },
                    },
                    required: ['dayOrPhase', 'task', 'focusArea'],
                  },
                },
                updatedRecommendation: { type: Type.STRING },
              },
              required: ['reply', 'actionSuggestions'],
            },
          },
        }),
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        reply?: string;
        actionSuggestions?: string[];
        weeklyPlanItems?: Array<{ dayOrPhase: string; task: string; focusArea: string }>;
        updatedRecommendation?: string;
      };

      res.json({
        reply:
          parsed.reply ||
          'I analyzed your current progress. Focus on completing your next uncompleted roadmap milestone and building one small hands-on project this week.',
        actionSuggestions: (parsed.actionSuggestions ?? []).slice(0, 3),
        weeklyPlanItems: Array.isArray(parsed.weeklyPlanItems)
          ? parsed.weeklyPlanItems.slice(0, 5).map((item, idx) => ({
              id: `agent-plan-${Date.now()}-${idx}`,
              dayOrPhase: item.dayOrPhase,
              task: item.task,
              focusArea: item.focusArea,
              completed: false,
            }))
          : undefined,
        updatedRecommendation: parsed.updatedRecommendation || undefined,
      });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PATHPILOT AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
