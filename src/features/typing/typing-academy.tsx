import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Check, ChevronDown, Flag, Keyboard, Layers, Type } from 'lucide-react';
import { courseUrl, type CourseLayoutId } from './course-config';
import type { CourseLesson } from './curriculum';
import styles from './typing-learning.module.css';

const englishStages = [
  [3, 'Keyboard foundations', 'Build reach and control across the three letter rows.'],
  [5, 'Character mastery', 'Practise numbers, symbols and capital letters.'],
  [8, 'Words and fluency', 'Build rhythm with common syllables, frequent words and punctuation.'],
  [11, 'Sentences and stamina', 'Move from sentences to sustained paragraph practice.'],
  [Infinity, 'Advanced and exam practice', 'Develop speed and accuracy, then try professional and exam exercises.'],
] as const;

const hindiStages = [
  [1, 'Devanagari foundations', 'Learn the first consonants on your selected layout.'],
  [5, 'Vowels and signs', 'Practise vowel marks, anusvara and visarga.'],
  [8, 'Consonants and conjuncts', 'Practise aspirated consonants, conjuncts and nukta forms.'],
  [11, 'Words to paragraphs', 'Build fluency from common words to longer passages.'],
  [Infinity, 'Advanced and exam practice', 'Develop speed and accuracy with specialist and exam exercises.'],
] as const;
const stageIcons = [Keyboard, Type, BookOpen, Layers, Flag];

export default function TypingAcademy({ layoutId, lessons, completed, recommended, next }: {
  layoutId: CourseLayoutId;
  lessons: CourseLesson[];
  completed: ReadonlySet<string>;
  recommended?: CourseLesson;
  next?: CourseLesson;
}) {
  const stages = layoutId === 'en_qwerty' ? englishStages : hindiStages;
  const levels = [...new Set(lessons.map(lesson => lesson.module))].map(name => ({
    name, lessons: lessons.filter(lesson => lesson.module === name),
    stage: stages.findIndex(([lastLevel]) => Number(/^Level (\d+):/u.exec(name)?.[1]) <= lastLevel),
  }));
  const supported = levels.every(({ stage }, index) => stage >= (levels[index - 1]?.stage ?? 0));
  const groups = supported
    ? stages.map(([, title, description], index) => ({ title, description, index, levels: levels.filter(level => level.stage === index) })).filter(group => group.levels.length)
    : [{ title: 'Course levels', description: 'Explore the lessons in this course.', index: 0, levels }];
  const recommendedStage = groups.find(group => group.levels.some(level => level.name === recommended?.module))?.index;
  const [expanded, setExpanded] = useState(() => new Set(recommendedStage === undefined ? [] : [recommendedStage]));
  const allExpanded = groups.length > 0 && groups.every(group => expanded.has(group.index));

  return (
    <section className={styles.learningPath} aria-labelledby="typing-learning-path">
      <header className={styles.academyHeading}>
        <div><h2 id="typing-learning-path">Learning academy</h2><p>Explore the course by skill and choose what to practise.</p></div>
        {groups.length > 1 && <button className={styles.academyToggle} type="button" onClick={() => setExpanded(new Set(allExpanded ? [] : groups.map(group => group.index)))}>{allExpanded ? 'Collapse all' : 'Expand all'}</button>}
      </header>
      {groups.map(group => {
        const Icon = stageIcons[group.index];
        const panelId = `typing-stage-${group.index}`;
        const open = expanded.has(group.index);
        const stageLessons = group.levels.flatMap(level => level.lessons);
        const count = stageLessons.filter(lesson => completed.has(lesson.id)).length;
        const current = group.index === recommendedStage;
        return (
          <section key={group.index} className={styles.academyStage} data-stage={group.index} data-recommended={current || undefined}>
            <h3><button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => {
              const nextExpanded = new Set(expanded);
              if (open) nextExpanded.delete(group.index);
              else nextExpanded.add(group.index);
              setExpanded(nextExpanded);
            }}>
              <span className={styles.stageIcon}><Icon size={22} aria-hidden="true" /></span>
              <span className={styles.stageCopy}><strong>{group.title}</strong><small>{group.description}</small></span>
              <span className={styles.stageProgress}>{current && next && <strong>Up next</strong>}<small>{group.levels.length} {group.levels.length === 1 ? 'level' : 'levels'} · {count} of {stageLessons.length} lessons complete</small>
                <span className={styles.stageTrack} aria-hidden="true"><i style={{ width: `${count / stageLessons.length * 100}%` }} /></span>
              </span>
              <ChevronDown size={18} aria-hidden="true" />
            </button></h3>
            <div className={styles.levelGrid} id={panelId} hidden={!open}>
              {group.levels.map(level => <section key={level.name} className={styles.levelCard}>
                <h4 lang={layoutId === 'en_qwerty' ? 'en' : 'hi'}>{level.name}</h4>
                <ul>{level.lessons.map(lesson => <li key={lesson.id}>
                  <Link href={courseUrl(layoutId, lesson.id)} data-status={completed.has(lesson.id) ? 'complete' : lesson.id === next?.id ? 'next' : undefined}>
                    <span><strong lang={layoutId === 'en_qwerty' ? 'en' : 'hi'}>{lesson.title}</strong><small lang={layoutId === 'en_qwerty' ? 'en' : 'hi'}>{lesson.description}</small></span>
                    <span className={styles.lessonStatus}>
                      {completed.has(lesson.id) ? <><Check size={14} aria-hidden="true" /> Complete</> : lesson.id === next?.id ? 'Up next' : `${Math.round(lesson.durationSeconds / 60)} min`}
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </li>)}</ul>
              </section>)}
            </div>
          </section>
        );
      })}
    </section>
  );
}
