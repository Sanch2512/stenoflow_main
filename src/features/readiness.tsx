'use client';

import Link from 'next/link';
import { ArrowUpRight, Target } from 'lucide-react';
import { useProgress } from '@/lib/store';
import './readiness.css';

export default function Readiness() {
  const { state } = useProgress();
  const attempts = state.attempts;
  const target = Math.max(1, state.profile.targetWpm);
  const hasSavedProfile = state.profile.onboarded;
  const dictation = attempts.filter((attempt) => attempt.mode === 'dictation');
  const typing = attempts.filter((attempt) => attempt.mode === 'typing' || attempt.mode === 'drill');
  const typingSpeed = attempts.filter((attempt) => attempt.mode === 'typing');
  const recent = attempts.slice(0, 12);
  const mean = (values: number[]) => values.reduce((total, value) => total + value, 0) / Math.max(1, values.length);
  const days = new Set(
    attempts
      .filter((attempt) => Date.now() - new Date(attempt.createdAt).getTime() < 14 * 86400000)
      .map((attempt) => new Date(attempt.createdAt).toDateString()),
  );
  const metrics = [
    {
      label: 'Typing speed vs target',
      value: Math.min(100, (mean(typingSpeed.slice(0, 12).map((attempt) => attempt.netWpm)) / target) * 100),
      ready: typingSpeed.length > 0 && hasSavedProfile,
    },
    { label: 'Overall accuracy', value: mean(recent.map((attempt) => attempt.accuracy)), ready: recent.length > 0 },
    { label: 'Consistency', value: Math.min(100, (days.size / 7) * 100), ready: recent.length > 0 },
    { label: 'Dictation accuracy', value: mean(dictation.slice(0, 6).map((attempt) => attempt.accuracy)), ready: dictation.length > 0 },
    { label: 'Typing accuracy', value: mean(typing.slice(0, 6).map((attempt) => attempt.accuracy)), ready: typing.length > 0 },
  ];
  const complete = metrics.every((metric) => metric.ready) && recent.length >= 3;
  const estimate = complete ? Math.round(mean(metrics.map((metric) => metric.value))) : null;

  if (estimate === null) {
    return (
      <section className="panel section-spaced readiness-panel readiness-empty">
        <div className="readiness-empty-icon"><Target size={20} aria-hidden="true" /></div>
        <div>
          <h2>{hasSavedProfile ? 'Your readiness history is starting' : 'Set a clear preparation goal'}</h2>
          <p>
            {hasSavedProfile
              ? 'Complete a few typing and dictation sessions to build a useful practice estimate.'
              : 'Save an exam goal and target speed to give your readiness view a useful starting point.'}
          </p>
          <Link className="text-link" href={hasSavedProfile ? '/app/practice' : '/app/profile'}>
            {hasSavedProfile ? 'Start practice' : 'Set exam goal'} <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="panel section-spaced readiness-panel">
      <div className="panel-title">
        <div>
          <h2>{hasSavedProfile ? `${state.profile.targetExam} preparation` : 'Practice readiness'}</h2>
          <p>Practice-based indicators from your saved sessions</p>
        </div>
        <Target size={17} aria-hidden="true" />
      </div>
      <div className="readiness-total">
        <strong>{estimate === null ? '—' : `${estimate}%`}</strong>
        <span>
          {estimate === null
            ? hasSavedProfile
              ? 'Complete typing and dictation sessions to see an estimate'
              : 'Save your target exam and speed goals in your profile to see an estimate'
            : 'Practice readiness estimate'}
        </span>
      </div>
      <div className="readiness-bars">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <div>
              <span>{metric.label}</span>
              <b>{metric.ready ? `${Math.round(metric.value)}%` : 'No data'}</b>
            </div>
            <span className="readiness-track">
              <i style={{ width: `${metric.ready ? metric.value : 0}%` }} />
            </span>
          </div>
        ))}
      </div>
      <p className="readiness-note">This is a study indicator, not an official exam score or prediction.</p>
      <Link className="text-link" href="/app/exams">
        Practice an exam preset <ArrowUpRight size={13} aria-hidden="true" />
      </Link>
    </section>
  );
}
