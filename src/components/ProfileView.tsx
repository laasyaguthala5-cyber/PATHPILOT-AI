import { FormEvent, useEffect, useState } from 'react';
import { Check, Plus, Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import { EducationLevel, StudentProfile } from '../types';
import {
  EDUCATION_LEVELS,
  ProfileValidationErrors,
  SAMPLE_STUDENT_PROFILE,
  sanitizeTagList,
  validateStudentProfile,
} from '../utils/careerLogic';

interface ProfileViewProps {
  profile: StudentProfile;
  onSaveProfile: (profile: StudentProfile, goToDiscovery?: boolean) => Promise<void>;
  saving: boolean;
}

const SUBJECT_SUGGESTIONS = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Biology',
  'Economics',
  'Design Thinking',
  'Business Studies',
];

const INTEREST_SUGGESTIONS = [
  'Artificial Intelligence',
  'Building Web Apps',
  'Robotics',
  'Data Science',
  'UI/UX Design',
  'Cybersecurity',
  'FinTech',
];

const SKILL_SUGGESTIONS = [
  'Python',
  'JavaScript',
  'HTML & CSS',
  'SQL',
  'Git',
  'Figma',
  'Problem Solving',
];

export function ProfileView({
  profile,
  onSaveProfile,
  saving,
}: ProfileViewProps) {
  const [draft, setDraft] = useState<StudentProfile>(profile);
  const [subjectInput, setSubjectInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [errors, setErrors] = useState<ProfileValidationErrors>({});
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const addTags = (
    field: 'favouriteSubjects' | 'interests' | 'skills',
    raw: string,
    clearFn?: () => void,
  ) => {
    if (!raw.trim()) return;
    setDraft((prev) => ({
      ...prev,
      [field]: sanitizeTagList(raw, prev[field]),
    }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (clearFn) clearFn();
  };

  const removeTag = (
    field: 'favouriteSubjects' | 'interests' | 'skills',
    itemToRemove: string,
  ) => {
    setDraft((prev) => ({
      ...prev,
      [field]: prev[field].filter((item) => item !== itemToRemove),
    }));
  };

  const handleSubmit = async (e: FormEvent, goToDiscovery = false) => {
    e.preventDefault();
    const validation = validateStudentProfile(draft);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    await onSaveProfile(draft, goToDiscovery);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleLoadSample = () => {
    setDraft(SAMPLE_STUDENT_PROFILE);
    setErrors({});
    setSavedNotice(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-4xl space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/90 bg-[#10172B] p-6">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-white">
            Student Profile
          </h2>
          <p className="text-sm text-slate-400">
            Tell PATHPILOT AI where you are today and what excites you. All AI recommendations adapt to this profile.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLoadSample}
          className="rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
        >
          Fill Sample Profile
        </button>
      </div>

      <form
        onSubmit={(e) => handleSubmit(e, false)}
        className="rounded-2xl border border-slate-800/90 bg-[#10172B] p-6 sm:p-8 space-y-6"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="student-name"
              className="block text-sm font-medium text-slate-200"
            >
              Student Name
            </label>
            <input
              id="student-name"
              type="text"
              value={draft.name}
              onChange={(e) => {
                setDraft((prev) => ({ ...prev, name: e.target.value }));
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g. Ananya Verma"
              className="w-full rounded-lg border border-slate-700/80 bg-[#0A0F22] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            {errors.name && (
              <p className="text-xs text-rose-400" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="education-level"
              className="block text-sm font-medium text-slate-200"
            >
              Education Level
            </label>
            <select
              id="education-level"
              value={draft.educationLevel}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  educationLevel: e.target.value as EducationLevel,
                }))
              }
              className="w-full rounded-lg border border-slate-700/80 bg-[#0A0F22] px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              {EDUCATION_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            {errors.educationLevel && (
              <p className="text-xs text-rose-400" role="alert">
                {errors.educationLevel}
              </p>
            )}
          </div>
        </div>

        {/* Favourite Subjects */}
        <div className="space-y-2.5 border-t border-slate-800/70 pt-5">
          <label
            htmlFor="favourite-subjects-input"
            className="block text-sm font-medium text-slate-200"
          >
            Favourite Subjects
          </label>
          <div className="flex gap-2">
            <input
              id="favourite-subjects-input"
              type="text"
              value={subjectInput}
              onChange={(e) => setSubjectInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTags('favouriteSubjects', subjectInput, () =>
                    setSubjectInput(''),
                  );
                }
              }}
              placeholder="Type a subject and press Add (e.g. Mathematics, Physics)"
              className="flex-1 rounded-lg border border-slate-700/80 bg-[#0A0F22] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                addTags('favouriteSubjects', subjectInput, () =>
                  setSubjectInput(''),
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Subject</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUBJECT_SUGGESTIONS.filter(
              (s) => !draft.favouriteSubjects.includes(s),
            ).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addTags('favouriteSubjects', suggestion)}
                className="rounded-md border border-slate-800 bg-slate-900/50 px-2.5 py-1 text-xs text-slate-400 hover:border-indigo-500/40 hover:text-indigo-200 transition"
              >
                + {suggestion}
              </button>
            ))}
          </div>
          {draft.favouriteSubjects.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {draft.favouriteSubjects.map((subject) => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => removeTag('favouriteSubjects', subject)}
                  aria-label={`Remove subject ${subject}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-medium text-indigo-200 hover:bg-indigo-500/25 transition"
                >
                  <span>{subject}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
          {errors.favouriteSubjects && (
            <p className="text-xs text-rose-400" role="alert">
              {errors.favouriteSubjects}
            </p>
          )}
        </div>

        {/* Interests */}
        <div className="space-y-2.5 border-t border-slate-800/70 pt-5">
          <label
            htmlFor="interests-input"
            className="block text-sm font-medium text-slate-200"
          >
            Interests & Curiosity Areas
          </label>
          <div className="flex gap-2">
            <input
              id="interests-input"
              type="text"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTags('interests', interestInput, () =>
                    setInterestInput(''),
                  );
                }
              }}
              placeholder="Type an interest (e.g. Artificial Intelligence, Product Design)"
              className="flex-1 rounded-lg border border-slate-700/80 bg-[#0A0F22] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                addTags('interests', interestInput, () => setInterestInput(''))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Interest</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {INTEREST_SUGGESTIONS.filter(
              (s) => !draft.interests.includes(s),
            ).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addTags('interests', suggestion)}
                className="rounded-md border border-slate-800 bg-slate-900/50 px-2.5 py-1 text-xs text-slate-400 hover:border-indigo-500/40 hover:text-indigo-200 transition"
              >
                + {suggestion}
              </button>
            ))}
          </div>
          {draft.interests.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {draft.interests.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => removeTag('interests', interest)}
                  aria-label={`Remove interest ${interest}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-200 hover:bg-blue-500/25 transition"
                >
                  <span>{interest}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
          {errors.interests && (
            <p className="text-xs text-rose-400" role="alert">
              {errors.interests}
            </p>
          )}
        </div>

        {/* Current Skills */}
        <div className="space-y-2.5 border-t border-slate-800/70 pt-5">
          <label
            htmlFor="skills-input"
            className="block text-sm font-medium text-slate-200"
          >
            Current Skills (Optional for beginners)
          </label>
          <div className="flex gap-2">
            <input
              id="skills-input"
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTags('skills', skillInput, () => setSkillInput(''));
                }
              }}
              placeholder="Type a skill (e.g. Python, HTML & CSS, Public Speaking)"
              className="flex-1 rounded-lg border border-slate-700/80 bg-[#0A0F22] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                addTags('skills', skillInput, () => setSkillInput(''))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Skill</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {SKILL_SUGGESTIONS.filter((s) => !draft.skills.includes(s)).map(
              (suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => addTags('skills', suggestion)}
                  className="rounded-md border border-slate-800 bg-slate-900/50 px-2.5 py-1 text-xs text-slate-400 hover:border-indigo-500/40 hover:text-indigo-200 transition"
                >
                  + {suggestion}
                </button>
              ),
            )}
          </div>
          {draft.skills.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {draft.skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => removeTag('skills', skill)}
                  aria-label={`Remove skill ${skill}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-purple-500/40 bg-purple-500/15 px-2.5 py-1 text-xs font-medium text-purple-200 hover:bg-purple-500/25 transition"
                >
                  <span>{skill}</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Career Goals */}
        <div className="space-y-2 border-t border-slate-800/70 pt-5">
          <label
            htmlFor="career-goals"
            className="block text-sm font-medium text-slate-200"
          >
            Career Goals
          </label>
          <textarea
            id="career-goals"
            rows={3}
            value={draft.careerGoals}
            onChange={(e) => {
              setDraft((prev) => ({ ...prev, careerGoals: e.target.value }));
              setErrors((prev) => ({ ...prev, careerGoals: undefined }));
            }}
            placeholder="What do you hope to achieve in the next 1–3 years? (e.g. Land a software internship, win a hackathon, or prepare for engineering college)"
            className="w-full rounded-lg border border-slate-700/80 bg-[#0A0F22] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          {errors.careerGoals && (
            <p className="text-xs text-rose-400" role="alert">
              {errors.careerGoals}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/70 pt-5">
          <div className="text-xs text-emerald-300 flex items-center gap-1.5 min-h-[20px]">
            {savedNotice && (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Profile saved to your workspace.</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-100 hover:bg-slate-800 disabled:opacity-60 transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSubmit(e, true)}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60 transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-400"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Save & Discover Careers</span>
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}
