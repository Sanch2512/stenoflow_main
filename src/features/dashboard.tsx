'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  CircleGauge,
  ClipboardCheck,
  Headphones,
  Keyboard,
  Languages,
  Mic,
  Play,
  Route,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dictations } from '../lib/data';
import { type Attempt, useProgress } from '../lib/store';
import { courseUrl, type CourseLayoutId } from './typing/course-config';
import { typingLessons } from './typing/curriculum';
import Readiness from './readiness';

type PracticeMode = 'typing' | 'dictation';

type ResumableDraft = {
  href: string;
  mode: PracticeMode;
  title: string;
  elapsed: number;
};

type Recommendation = {
  action: string;
  detail: string;
  href: string;
  title: string;
  type: PracticeMode | 'mistakes';
};

function isPracticeMode(value: string): value is PracticeMode {
  return value === 'typing' || value === 'dictation';
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function attemptDateKey(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : dayKey(date);
}

function displayDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatPracticeMinutes(seconds: number) {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  if (safeSeconds < 60) return `${Math.floor(safeSeconds)} sec`;
  const minutes = safeSeconds / 60;
  if (minutes < 1) return `${Math.max(1, Math.round(minutes))} min`;
  const wholeMinutes = Math.floor(minutes);
  const remainingSeconds = Math.round(safeSeconds - wholeMinutes * 60);
  return remainingSeconds > 0
    ? `${wholeMinutes} min ${remainingSeconds} sec`
    : `${wholeMinutes} min`;
}

function sessionModeLabel(mode: Attempt['mode']) {
  switch (mode) {
    case 'typing':
      return 'Typing practice';
    case 'dictation':
      return 'Dictation';
    case 'exam':
      return 'Exam practice';
    case 'drill':
      return 'Word drill';
    default:
      return 'Practice';
  }
}

function findResumableDraft(validIds: Set<string>, titleForId: (id: string) => string | undefined) {
  let bestDraft: ResumableDraft | null = null;

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key?.startsWith('stenoflow:draft:')) continue;

    const parts = key.slice('stenoflow:draft:'.length);
    const idSeparator = parts.indexOf(':');
    const modeSeparator = parts.indexOf(':', idSeparator + 1);
    if (idSeparator < 1 || modeSeparator < 0) continue;

    const id = parts.slice(0, idSeparator);
    const mode = parts.slice(idSeparator + 1, modeSeparator);
    const initialText = parts.slice(modeSeparator + 1);
    if (initialText || !isPracticeMode(mode)) continue;
    if (id !== 'daily' && !validIds.has(id)) continue;

    const rawDraft = localStorage.getItem(key);
    if (!rawDraft) continue;

    let draft: { text?: unknown; elapsed?: unknown };
    try {
      draft = JSON.parse(rawDraft);
    } catch (error) {
      if (error instanceof SyntaxError) continue;
      throw error;
    }

    const text = typeof draft.text === 'string' ? draft.text : '';
    const elapsed = typeof draft.elapsed === 'number' && Number.isFinite(draft.elapsed)
      ? Math.max(0, draft.elapsed)
      : 0;
    if (!text.trim() && elapsed <= 0) continue;

    const practiceMode = mode;
    const params = new URLSearchParams({ mode: practiceMode });
    if (id !== 'daily') params.set('id', id);
    const candidate: ResumableDraft = {
      href: `/app/practice?${params.toString()}`,
      mode: practiceMode,
      title: titleForId(id) ?? (practiceMode === 'typing' ? 'Daily typing practice' : 'Daily dictation practice'),
      elapsed,
    };

    if (!bestDraft || candidate.elapsed > bestDraft.elapsed) bestDraft = candidate;
  }

  return bestDraft;
}

function DashboardMetric({
  label,
  value,
  detail,
  icon,
  theme,
  actionLabel,
  actionHref,
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
  theme: 'blue' | 'teal' | 'indigo' | 'emerald';
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <article className={`dashboard-metric dashboard-metric-${theme}`}>
      <div className="dashboard-metric-head">
        <span className="dashboard-metric-icon">{icon}</span>
        <span className="dashboard-metric-label">{label}</span>
      </div>
      <strong className="dashboard-metric-value">{value}</strong>
      <p>{detail}</p>
      {actionLabel && actionHref && (
        <Link className="dashboard-metric-action" href={actionHref}>
          {actionLabel} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
    </article>
  );
}

function practiceHref(id: string | undefined, mode: PracticeMode) {
  const params = new URLSearchParams({ mode });
  if (id) params.set('id', id);
  return `/app/practice?${params.toString()}`;
}

export default function Dashboard() {
  const { state, ready, storageError } = useProgress();
  const [resumeDraft, setResumeDraft] = useState<ResumableDraft | null>(null);
  const [draftWarning, setDraftWarning] = useState('');
  const attempts = state.attempts;

  useEffect(() => {
    if (!ready) return;

    try {
      const availableDictations = [...dictations, ...state.customDictations];
      const validIds = new Set(availableDictations.map((item) => item.id));
      setResumeDraft(
        findResumableDraft(
          validIds,
          (id) => availableDictations.find((item) => item.id === id)?.title,
        ),
      );
      setDraftWarning('');
    } catch {
      setResumeDraft(null);
      setDraftWarning('A saved practice could not be checked. Start a new session or explore practice instead.');
    }
  }, [ready, state.customDictations]);

  if (!ready) {
    return (
      <div className="dashboard-page" aria-busy="true">
        <p className="dashboard-loading">Loading your saved practice...</p>
      </div>
    );
  }

  const profile = state.profile;
  const allDictations = [...dictations, ...state.customDictations];
  const newLearner = attempts.length === 0;
  const typingAttempts = attempts.filter((attempt) => attempt.mode === 'typing');
  const dictationAttempts = attempts.filter((attempt) => attempt.mode === 'dictation');
  const examAttempts = attempts.filter((attempt) => attempt.mode === 'exam');
  const drillAttempts = attempts.filter((attempt) => attempt.mode === 'drill');
  const latestTyping = typingAttempts[0];
  const latestDictation = dictationAttempts[0];
  const latestExam = examAttempts[0];
  const latestDrill = drillAttempts[0];

  const mostRecentKnownDictation = attempts
    .map((attempt) => allDictations.find((item) => item.id === attempt.dictationId))
    .find((item) => item !== undefined);
  const preferredLanguage = profile.onboarded
    ? profile.language
    : mostRecentKnownDictation?.language ?? 'English';
  const lessonFromHistory = typingAttempts
    .map((attempt) => typingLessons.find((lesson) => lesson.id === attempt.dictationId))
    .find((lesson) => lesson !== undefined);
  const lessonFromProgress = typingLessons.find((lesson) => state.lessonIds.includes(lesson.id));
  const layoutId: CourseLayoutId = lessonFromHistory?.layoutId
    ?? lessonFromProgress?.layoutId
    ?? (preferredLanguage === 'Hindi' ? 'hi_inscript' : 'en_qwerty');
  const layoutLessons = typingLessons.filter((lesson) => lesson.layoutId === layoutId);
  const nextLesson = layoutLessons.find((lesson) => !state.lessonIds.includes(lesson.id));
  const nextLessonHref = nextLesson
    ? courseUrl(layoutId, nextLesson.id)
    : courseUrl(layoutId);

  const targetExam = profile.onboarded ? profile.targetExam.trim() : '';
  const matchingExamDictation = targetExam
    ? allDictations.find(
        (item) =>
          item.language === preferredLanguage
          && item.category.toLowerCase().includes(targetExam.toLowerCase()),
      )
    : undefined;
  const lastDictationId = dictationAttempts[0]?.dictationId;
  const recommendedDictation = matchingExamDictation
    ?? allDictations.find((item) => item.language === preferredLanguage && item.id !== lastDictationId)
    ?? allDictations.find((item) => item.language === preferredLanguage)
    ?? allDictations[0];
  const dictationHref = practiceHref(recommendedDictation?.id, 'dictation');
  const recentMistakeAttempt = attempts.slice(0, 3).find((attempt) => attempt.mistakes.length > 0);

  let recommendation: Recommendation;
  if (recentMistakeAttempt) {
    recommendation = {
      action: 'Review mistakes',
      detail: `Review the recorded mistakes from your recent ${sessionModeLabel(recentMistakeAttempt.mode).toLowerCase()} session.`,
      href: '/app/mistakes',
      title: 'Review a recent session',
      type: 'mistakes',
    };
  } else if (typingAttempts.length === 0) {
    recommendation = {
      action: 'Start a typing lesson',
      detail: 'Your history has no completed typing lessons yet. Begin one to establish a typing baseline.',
      href: nextLessonHref,
      title: nextLesson ? `Start ${nextLesson.title}` : 'Explore typing lessons',
      type: 'typing',
    };
  } else if (dictationAttempts.length === 0) {
    recommendation = {
      action: 'Start a dictation',
      detail: 'You have typing history but no completed dictations yet. Try a short transcription session.',
      href: dictationHref,
      title: recommendedDictation?.title ?? 'Choose a dictation',
      type: 'dictation',
    };
  } else {
    const latestRelevantAttempt = attempts.find(
      (attempt) => attempt.mode === 'typing' || attempt.mode === 'dictation',
    );
    const recommendTyping = latestRelevantAttempt?.mode === 'dictation';
    recommendation = recommendTyping
      ? {
          action: 'Continue typing practice',
          detail: nextLesson
            ? 'Alternate your recent dictation practice with a guided typing lesson.'
            : 'Alternate your recent dictation practice with a focused typing session.',
          href: nextLessonHref,
          title: nextLesson ? `Continue with ${nextLesson.title}` : 'Practice typing',
          type: 'typing',
        }
      : {
          action: 'Start a dictation',
          detail: 'Alternate your recent typing practice with a dictation session.',
          href: dictationHref,
          title: recommendedDictation?.title ?? 'Choose a dictation',
          type: 'dictation',
        };
  }

  const todayKey = dayKey(new Date());
  const todaysAttempts = attempts.filter((attempt) => attemptDateKey(attempt.createdAt) === todayKey);
  const todaysSeconds = todaysAttempts.reduce(
    (total, attempt) => total + (Number.isFinite(attempt.elapsedSeconds) ? Math.max(0, attempt.elapsedSeconds) : 0),
    0,
  );
  const dailyGoal = profile.onboarded && Number.isFinite(profile.dailyMinutes)
    ? Math.max(1, profile.dailyMinutes)
    : null;
  const activeDays = new Set(
    attempts
      .map((attempt) => attemptDateKey(attempt.createdAt))
      .filter((key): key is string => key !== null)
      .filter((key) => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - 6);
        return key >= dayKey(date) && key <= todayKey;
      }),
  ).size;

  const typingTrend = typingAttempts.slice(0, 8).reverse().map((attempt, index) => ({
    session: `Session ${index + 1}`,
    netWpm: Number(attempt.netWpm.toFixed(1)),
    date: displayDate(attempt.createdAt),
  }));
  const recentAttempts = attempts.slice(0, 4);
  const setupBaselineHref = practiceHref('daily-practice', 'typing');
  const setupDictation = allDictations.find((item) => item.language === preferredLanguage) ?? allDictations[0];
  const planContext = profile.onboarded
    ? `${profile.targetExam} preparation · ${profile.language}`
    : 'Your saved practice history is shaping your next step.';

  return (
    <div className={`dashboard-page ${newLearner ? 'dashboard-new-learner' : 'dashboard-returning'}`}>
      {storageError && <p className="dashboard-alert" role="status">{storageError}</p>}
      {draftWarning && <p className="dashboard-alert" role="status">{draftWarning}</p>}

      {newLearner ? (
        <>
          <header className="page-heading dashboard-heading">
            <h1>Your preparation starts here</h1>
            <p>Build your skills, one practice session at a time.</p>
          </header>

          <section className="dashboard-primary" aria-labelledby="dashboard-start-title">
            <div className="dashboard-primary-copy">
              <span className="dashboard-eyebrow">{resumeDraft ? 'SAVED PRACTICE' : 'A GOOD PLACE TO BEGIN'}</span>
              <h2 id="dashboard-start-title">
                {resumeDraft ? 'Pick up where you left off.' : 'Build a real baseline with one typing session.'}
              </h2>
              <p>
                {resumeDraft
                  ? `${resumeDraft.title} is saved on this device. Continue when you're ready.`
                  : 'Take a short typing check to find a comfortable starting level.'}
              </p>
              <div className="dashboard-primary-actions">
                <Link
                  className="btn dashboard-primary-button"
                  href={resumeDraft?.href ?? setupBaselineHref}
                >
                  <Play size={17} aria-hidden="true" />
                  {resumeDraft ? 'Resume saved practice' : 'Take a typing check'}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                {resumeDraft ? (
                  <Link className="dashboard-secondary-link" href={setupBaselineHref}>
                    Start a fresh baseline
                  </Link>
                ) : (
                  <Link className="dashboard-secondary-link" href="/app/practice">
                    Skip setup and explore practice
                  </Link>
                )}
              </div>
            </div>
            <div className="dashboard-primary-context" aria-label="Preparation setup">
              <span><Target size={17} aria-hidden="true" />{profile.onboarded ? profile.targetExam : 'Choose your exam'}</span>
              <span><Languages size={17} aria-hidden="true" />{profile.onboarded ? `${profile.language} practice` : 'Choose language and layout'}</span>
              <span><CircleGauge size={17} aria-hidden="true" />A short starting check</span>
            </div>
          </section>

          <section className="dashboard-section" aria-labelledby="dashboard-setup-title">
            <div className="dashboard-section-heading">
              <div>
                <h2 id="dashboard-setup-title">Find your starting point</h2>
                <p>Three small steps, then you can start practicing.</p>
              </div>
              {profile.onboarded && <span className="dashboard-setup-saved"><Check size={15} aria-hidden="true" /> Profile saved</span>}
            </div>
            <div className="dashboard-setup-grid">
              <article className="dashboard-setup-step setup-step-teal">
                <div className="dashboard-step-top">
                  <span className="dashboard-step-icon"><Target size={20} aria-hidden="true" /></span>
                  <span className="dashboard-step-number">01</span>
                </div>
                <h3>Choose your exam</h3>
                <p>{profile.onboarded ? 'Your exam goal is saved and ready to change.' : 'Select the exam you are preparing for.'}</p>
                <Link className="dashboard-step-link" href="/app/profile">
                  {profile.onboarded ? 'Review exam goal' : 'Choose exam'} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </article>
              <article className="dashboard-setup-step setup-step-blue">
                <div className="dashboard-step-top">
                  <span className="dashboard-step-icon"><Languages size={20} aria-hidden="true" /></span>
                  <span className="dashboard-step-number">02</span>
                </div>
                <h3>Make it yours</h3>
                <p>{profile.onboarded ? `${profile.language} practice is selected.` : 'Choose your language and keyboard layout.'}</p>
                <Link className="dashboard-step-link" href="/app/typing">
                  Explore layouts <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </article>
              <article className="dashboard-setup-step setup-step-amber">
                <div className="dashboard-step-top">
                  <span className="dashboard-step-icon"><Zap size={20} aria-hidden="true" /></span>
                  <span className="dashboard-step-number">03</span>
                </div>
                <h3>Find your starting point</h3>
                <p>Complete a short speed check to understand your current pace.</p>
                <Link className="dashboard-step-link" href={setupBaselineHref}>
                  Take speed check <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </article>
            </div>
          </section>

          {dailyGoal !== null && (
            <section className="dashboard-goal panel" aria-labelledby="dashboard-goal-title">
              <div className="dashboard-goal-heading">
                <div>
                  <h2 id="dashboard-goal-title">Today&apos;s practice</h2>
                  <p>Your saved daily goal, measured from completed sessions.</p>
                </div>
                <span className="dashboard-goal-count">{Math.floor(todaysSeconds / 60)} / {dailyGoal} min</span>
              </div>
              <progress
                className="dashboard-progress"
                max={dailyGoal * 60}
                value={Math.min(todaysSeconds, dailyGoal * 60)}
                aria-label={`Today's practice: ${Math.floor(todaysSeconds / 60)} of ${dailyGoal} minutes`}
              />
              <p className="dashboard-goal-caption">
                {todaysAttempts.length === 0
                  ? 'No completed sessions today yet.'
                  : `${todaysAttempts.length} completed ${todaysAttempts.length === 1 ? 'session' : 'sessions'} today.`}
              </p>
            </section>
          )}

          <section className="dashboard-section" aria-labelledby="dashboard-quick-title">
            <div className="dashboard-section-heading">
              <div>
                <h2 id="dashboard-quick-title">Explore a practice mode</h2>
                <p>Try any of these without finishing the setup steps first.</p>
              </div>
            </div>
            <div className="dashboard-quick-grid">
              <Link className="dashboard-quick-card dashboard-quick-blue" href={setupBaselineHref}>
                <div className="dashboard-card-visual dashboard-keyboard-visual" aria-hidden="true">
                  <span>a</span><span>s</span><span>d</span><span>f</span>
                </div>
                <div className="dashboard-quick-copy">
                  <strong>Typing practice</strong>
                  <small>Build speed with guided lessons.</small>
                </div>
                <span className="dashboard-card-action">Start typing <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
              <Link className="dashboard-quick-card dashboard-quick-teal" href={practiceHref(setupDictation?.id, 'dictation')}>
                <div className="dashboard-card-visual dashboard-wave-visual" aria-hidden="true">
                  <span /><span /><span /><span /><span /><span /><span />
                </div>
                <div className="dashboard-quick-copy">
                  <strong>Dictation practice</strong>
                  <small>Listen, transcribe and review.</small>
                </div>
                <span className="dashboard-card-action">Start listening <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
              <Link className="dashboard-quick-card dashboard-quick-indigo" href="/app/exams">
                <div className="dashboard-card-visual dashboard-exam-visual" aria-hidden="true">
                  <ClipboardCheck size={24} />
                  <span>15:00</span>
                </div>
                <div className="dashboard-quick-copy">
                  <strong>Exam practice</strong>
                  <small>Train with timed exam-style tests.</small>
                </div>
                <span className="dashboard-card-action">Explore mocks <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            </div>
          </section>
        </>
      ) : (
        <>
          <header className="page-heading dashboard-heading">
            <h1>Continue your preparation</h1>
            <p>{planContext === 'Your saved practice history is shaping your next step.' ? 'Every session builds on the last.' : planContext}</p>
          </header>

          <section className="dashboard-primary" aria-labelledby="dashboard-recommendation-title">
            <div className="dashboard-primary-copy">
              <span className="dashboard-eyebrow">
                {resumeDraft ? 'SAVED PRACTICE' : recommendation.type === 'mistakes' ? 'REVIEW TODAY' : 'YOUR NEXT PRACTICE'}
              </span>
              <h2 id="dashboard-recommendation-title">
                {resumeDraft ? `Resume ${resumeDraft.title}` : recommendation.title}
              </h2>
              <p>
                {resumeDraft
                  ? `${resumeDraft.mode === 'typing' ? 'Typing' : 'Dictation'} practice with saved work is available on this device. ${recommendation.title} can be your next session afterward.`
                  : recommendation.detail}
              </p>
              <div className="dashboard-primary-actions">
                <Link className="btn dashboard-primary-button" href={resumeDraft?.href ?? recommendation.href}>
                  {resumeDraft ? <Play size={17} aria-hidden="true" /> : recommendation.type === 'mistakes' ? <BookOpen size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
                  {resumeDraft ? 'Resume saved practice' : recommendation.action}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                {resumeDraft && (
                  <Link className="dashboard-secondary-link" href={recommendation.href}>
                    Next: {recommendation.action.toLowerCase()}
                  </Link>
                )}
              </div>
            </div>
            <div className="dashboard-recommendation-visual" aria-hidden="true">
              {recommendation.type === 'mistakes' ? <BookOpen size={42} /> : recommendation.type === 'dictation' ? <Mic size={42} /> : <Keyboard size={42} />}
              <span><Route size={16} /> Next step</span>
            </div>
          </section>

          <section className="dashboard-goal panel" aria-labelledby="dashboard-goal-title">
            <div className="dashboard-goal-heading">
              <span className="dashboard-goal-icon"><Target size={20} aria-hidden="true" /></span>
              <div>
                <h2 id="dashboard-goal-title">Daily practice</h2>
                <p>{dailyGoal === null ? 'Set a target for today.' : 'Every completed minute counts.'}</p>
              </div>
              {dailyGoal !== null && (
                <span className="dashboard-goal-count">
                  {formatPracticeMinutes(todaysSeconds)} <span>/ {formatPracticeMinutes(dailyGoal * 60)}</span>
                </span>
              )}
            </div>
            {dailyGoal !== null ? (
              <div className="dashboard-goal-progress">
                <progress
                  className="dashboard-progress"
                  max={dailyGoal * 60}
                  value={Math.min(todaysSeconds, dailyGoal * 60)}
                  aria-label={`Today's practice: ${formatPracticeMinutes(todaysSeconds)} of ${formatPracticeMinutes(dailyGoal * 60)}`}
                />
                <Link className="dashboard-step-link" href="/app/profile">Change goal <ArrowRight size={15} aria-hidden="true" /></Link>
              </div>
            ) : (
              <Link className="dashboard-goal-action" href="/app/profile">
                Set daily goal <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
            <p className="dashboard-goal-caption">
              {todaysAttempts.length === 0
                ? 'No completed sessions today yet.'
                : `${todaysAttempts.length} completed ${todaysAttempts.length === 1 ? 'session' : 'sessions'} today.`}
            </p>
          </section>

          <section className="dashboard-section" aria-labelledby="dashboard-performance-title">
            <div className="dashboard-section-heading">
              <div>
                <h2 id="dashboard-performance-title">Recent performance</h2>
                <p>Latest results stay separated by practice type.</p>
              </div>
            </div>
            <div className="dashboard-metrics-grid">
              <DashboardMetric
                label="Typing speed"
                icon={<Keyboard size={18} aria-hidden="true" />}
                theme="blue"
                value={latestTyping ? `${latestTyping.netWpm.toFixed(1)} net WPM` : 'Find your typing speed'}
                detail={latestTyping
                  ? `${latestTyping.accuracy.toFixed(1)}% accuracy · ${displayDate(latestTyping.createdAt)}`
                  : 'Take a speed check to establish your starting pace.'}
                actionLabel={latestTyping ? 'Take another check' : 'Take a speed check'}
                actionHref={latestTyping ? nextLessonHref : setupBaselineHref}
              />
              <DashboardMetric
                label="Dictation transcription"
                icon={<Mic size={18} aria-hidden="true" />}
                theme="teal"
                value={latestDictation ? `${latestDictation.netWpm.toFixed(1)} net WPM` : 'Start your dictation history'}
                detail={latestDictation
                  ? `${latestDictation.accuracy.toFixed(1)}% accuracy · ${displayDate(latestDictation.createdAt)}. This is typing speed, not audio playback speed.`
                  : 'Begin a transcription session to measure typing pace.'}
                actionLabel="Start dictation"
                actionHref={dictationHref}
              />
              <DashboardMetric
                label="Exam practice"
                icon={<ClipboardCheck size={18} aria-hidden="true" />}
                theme="indigo"
                value={latestExam ? `${latestExam.netWpm.toFixed(1)} net WPM` : 'Ready for your first mock?'}
                detail={latestExam
                  ? `${latestExam.accuracy.toFixed(1)}% accuracy · ${displayDate(latestExam.createdAt)}`
                  : 'Explore an exam-style session and establish a result.'}
                actionLabel="Explore mock tests"
                actionHref="/app/exams"
              />
              <DashboardMetric
                label="Practice consistency"
                icon={<Sparkles size={18} aria-hidden="true" />}
                theme="emerald"
                value={`${activeDays} ${activeDays === 1 ? 'day' : 'days'}`}
                detail={activeDays > 0
                  ? 'With a completed session in the last 7 days.'
                  : 'Complete a session to begin tracking practice days.'}
                actionLabel="View practice history"
                actionHref="/app/analytics"
              />
              {latestDrill && (
                <DashboardMetric
                  label="Word drill"
                  icon={<Zap size={18} aria-hidden="true" />}
                  theme="emerald"
                  value={`${latestDrill.netWpm.toFixed(1)} net WPM`}
                  detail={`${latestDrill.accuracy.toFixed(1)}% accuracy · ${displayDate(latestDrill.createdAt)}`}
                />
              )}
            </div>
          </section>

          <section className="dashboard-section" aria-labelledby="dashboard-path-title">
            <div className="dashboard-section-heading">
              <div>
                <h2 id="dashboard-path-title">Your next learning steps</h2>
                <p>Continue from saved course progress and the practice tools available to you.</p>
              </div>
            </div>
            <div className="dashboard-path-grid">
              <Link className="dashboard-path-card" href={nextLessonHref}>
                <span className="dashboard-path-step">01</span>
                <Keyboard size={19} aria-hidden="true" />
                <span>
                  <strong>{nextLesson ? `Next typing lesson: ${nextLesson.title}` : 'Review typing courses'}</strong>
                  <small>{nextLesson ? 'Open the next lesson not marked complete.' : 'Browse lessons in your current course layout.'}</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="dashboard-path-card" href={dictationHref}>
                <span className="dashboard-path-step">02</span>
                <Headphones size={19} aria-hidden="true" />
                <span>
                  <strong>{recommendedDictation?.title ?? 'Choose a dictation'}</strong>
                  <small>{profile.onboarded ? `${preferredLanguage} · selected for your saved profile where available.` : `${preferredLanguage} practice based on your saved history.`}</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              {attempts.some((attempt) => attempt.mistakes.length > 0) ? (
                <Link className="dashboard-path-card" href="/app/mistakes">
                  <span className="dashboard-path-step">03</span>
                  <BookOpen size={19} aria-hidden="true" />
                  <span><strong>Review mistakes</strong><small>Return to the words recorded in completed sessions.</small></span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ) : (
                <Link className="dashboard-path-card" href="/app/study-plan">
                  <span className="dashboard-path-step">03</span>
                  <CalendarDays size={19} aria-hidden="true" />
                  <span><strong>Open your study plan</strong><small>Review your saved goal and available preparation guidance.</small></span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              )}
            </div>
          </section>

          <div className="dashboard-lower-grid">
            <section className="panel dashboard-trend-panel" aria-labelledby="dashboard-trend-title">
              <div className="dashboard-section-heading">
                <div>
                  <h2 id="dashboard-trend-title">Typing speed trend</h2>
                  <p>Net typing WPM from completed typing lessons only.</p>
                </div>
                <TrendingUp size={19} aria-hidden="true" />
              </div>
              {typingTrend.length >= 2 ? (
                <div
                  className="dashboard-chart"
                  role="img"
                  aria-label={`Typing speed trend across ${typingTrend.length} completed typing sessions`}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={typingTrend} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid stroke="var(--border-default)" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="session" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
                      <Tooltip
                        labelFormatter={(_, payload) => payload?.[0]?.payload?.date ?? ''}
                        formatter={(value) => [`${Number(value).toFixed(1)} net WPM`, 'Typing speed']}
                      />
                      <Line
                        type="monotone"
                        dataKey="netWpm"
                        name="Net typing WPM"
                        stroke="var(--brand-primary)"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: 'var(--brand-primary)' }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="dashboard-chart-empty">
                  <TrendingUp size={24} aria-hidden="true" />
                  <div>
                    <strong>Build your speed history</strong>
                    <p>{typingTrend.length === 1
                      ? 'Complete one more typing session to see how your pace is changing.'
                      : 'Complete another typing session to start seeing improvement.'}</p>
                  </div>
                  <Link className="dashboard-step-link" href={nextLessonHref}>
                    Practice typing <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              )}
            </section>

            <section className="panel dashboard-activity-panel" aria-labelledby="dashboard-activity-title">
              <div className="dashboard-section-heading">
                <div>
                  <h2 id="dashboard-activity-title">Recent activity</h2>
                  <p>Saved completed sessions</p>
                </div>
              </div>
              <ul className="dashboard-activity-list">
                {recentAttempts.map((attempt) => {
                  const source = allDictations.find((item) => item.id === attempt.dictationId);
                  const courseLesson = typingLessons.find((lesson) => lesson.id === attempt.dictationId);
                  const ActivityIcon = attempt.mode === 'dictation'
                    ? Mic
                    : attempt.mode === 'exam'
                      ? ClipboardCheck
                      : attempt.mode === 'drill'
                        ? Zap
                        : Keyboard;
                  const replayHref = attempt.mode === 'exam'
                    ? '/app/exams'
                    : attempt.mode === 'typing' || attempt.mode === 'dictation'
                      ? (courseLesson
                          ? courseUrl(courseLesson.layoutId, courseLesson.id)
                          : source ? practiceHref(source.id, attempt.mode) : null)
                      : null;

                  return (
                    <li className="dashboard-activity-row" key={attempt.id}>
                      <span className={`dashboard-activity-icon activity-${attempt.mode}`}>
                        <ActivityIcon size={17} aria-hidden="true" />
                      </span>
                      <div className="dashboard-activity-main">
                        <strong>{attempt.title || source?.title || sessionModeLabel(attempt.mode)}</strong>
                        <span>{sessionModeLabel(attempt.mode)} · {displayDate(attempt.createdAt)}</span>
                      </div>
                      <div className="dashboard-activity-result">
                        <strong>{attempt.netWpm.toFixed(1)} net WPM</strong>
                        <span>{attempt.accuracy.toFixed(1)}% accuracy</span>
                      </div>
                      {attempt.mistakes.length > 0 ? (
                        <Link className="dashboard-activity-action" href="/app/mistakes">
                          Review mistakes
                        </Link>
                      ) : replayHref ? (
                        <Link className="dashboard-activity-action" href={replayHref}>
                          Practice again
                        </Link>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <Link className="dashboard-all-activity" href="/app/analytics">
                View practice history <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </section>
          </div>

          <section className="dashboard-secondary-links" aria-label="More preparation tools">
            <Link href="/app/study-plan"><CalendarDays size={17} aria-hidden="true" /> Study plan</Link>
            <Link href="/app/profile"><Target size={17} aria-hidden="true" /> Exam and goals</Link>
            <Link href="/app/achievements"><Check size={17} aria-hidden="true" /> Achievements</Link>
          </section>

          <section className="dashboard-readiness" aria-label="Preparation readiness">
            <Readiness />
          </section>
        </>
      )}
    </div>
  );
}
