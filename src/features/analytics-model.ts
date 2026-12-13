import type { Attempt } from '@/lib/store';
import { courseLayouts } from './typing/course-config';
import { typingLessons } from './typing/curriculum';

export type Category = 'typing' | 'dictation' | 'exam';
export type Range = '7' | '30' | 'all';

export const lessonById = new Map(typingLessons.map(lesson => [lesson.id, lesson]));
export const secondsOf = (attempt: Attempt) =>
  Number.isFinite(attempt.elapsedSeconds) ? Math.max(0, attempt.elapsedSeconds) : 0;

function daysBefore(today: Date, days: number) {
  const date = new Date(today);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
}

export function inRange(attempts: Attempt[], range: Range, now: Date) {
  const start = range === 'all' ? -Infinity : daysBefore(now, Number(range) - 1).getTime();
  return attempts.filter(attempt => {
    const time = new Date(attempt.createdAt).getTime();
    if (range === 'all' && !Number.isFinite(time)) return true;
    return time >= start && time <= now.getTime();
  });
}

export function activityWeek(attempts: Attempt[], now: Date) {
  const recent = inRange(attempts, '7', now);
  return Array.from({ length: 7 }, (_, index) => {
    const date = daysBefore(now, 6 - index);
    const next = daysBefore(now, 5 - index);
    const completed = recent.filter(attempt => {
      const time = new Date(attempt.createdAt).getTime();
      return time >= date.getTime() && time < next.getTime();
    });
    return { date, count: completed.length, seconds: completed.reduce((sum, attempt) => sum + secondsOf(attempt), 0) };
  });
}

export function attemptLabel(attempt: Attempt) {
  if (attempt.mode === 'typing') return lessonById.has(attempt.dictationId) ? 'Typing lesson' : 'Typing practice';
  if (attempt.mode === 'dictation') return 'Dictation';
  if (attempt.mode === 'exam') return 'Exam simulation';
  if (attempt.mode === 'drill') return 'Drill';
  return 'Practice';
}

export function comparableGroups(attempts: Attempt[], category: Category) {
  const groups = new Map<string, { id: string; label: string; lesson: boolean; attempts: Attempt[] }>();
  for (const attempt of attempts) {
    if (attempt.mode !== category) continue;
    const lesson = category === 'typing' ? lessonById.get(attempt.dictationId) : undefined;
    const reference = attempt.referenceText || attempt.dictationId;
    // Lesson metrics use a different scoring path. For other practice, compare the same passage.
    const key = lesson ? lesson.layoutId : JSON.stringify([attempt.title, reference]);
    const existing = groups.get(key);
    if (existing) {
      existing.attempts.push(attempt);
    } else {
      const layoutName = courseLayouts.find(layout => layout.id === lesson?.layoutId)?.name;
      groups.set(key, { id: attempt.id, label: layoutName ?? attempt.title, lesson: Boolean(lesson), attempts: [attempt] });
    }
  }
  return [...groups.values()];
}
