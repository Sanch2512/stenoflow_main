'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowBigUp, CornerDownLeft, Delete, Keyboard } from 'lucide-react';
import type { PracticeEditor } from '@/features/practice/practice-workspace';
import type { CourseLayoutId } from '@/features/typing/course-config';
import { convertKeystrokes, getKeyMap, getTypingLayout, KEYBOARD_ROWS, SHIFTED_KEYS } from '@/features/typing/layouts';
import styles from './onboarding.module.css';

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

type KeySequence = {
  raw: string;
  start: number;
  end: number;
  answer: string;
};

export function BaselineKeyboard({ layout, editor, open, onToggle }: {
  layout: CourseLayoutId;
  editor: PracticeEditor;
  open: boolean;
  onToggle: () => void;
}) {
  const [shift, setShift] = useState(false);
  const [caps, setCaps] = useState(false);
  const sequence = useRef<KeySequence | null>(null);
  const english = layout === 'en_qwerty';
  const mapping = getKeyMap(layout);

  function press(key: string) {
    const selection = editor.selection();
    if (!selection) return;
    const { answer, start, end } = selection;
    const previous = sequence.current;
    const continuing = previous && start === end && start === previous.end && answer === previous.answer;
    const deleting = key === 'Backspace';

    if (deleting && !continuing) {
      const previousCluster = graphemes.segment(answer.slice(0, start)).containing(start - 1);
      if (start !== end || previousCluster) editor.replace(start !== end ? start : previousCluster!.index, end, '', true);
      sequence.current = null;
      return;
    }

    const sequenceStart = continuing ? previous.start : start;
    const raw = deleting ? previous!.raw.slice(0, -1) : (continuing ? previous.raw : '') + key;
    // Keep an uninterrupted Hindi key sequence so legacy reordering can replace its prior output.
    const value = convertKeystrokes(layout, raw);
    if (!editor.replace(sequenceStart, end, value, deleting)) return;
    const keepSequence = !english && raw && !/\s/u.test(key);
    sequence.current = keepSequence
      ? { raw, start: sequenceStart, end: sequenceStart + value.length, answer: answer.slice(0, sequenceStart) + value + answer.slice(end) }
      : null;
    if (!deleting) setShift(false);
  }

  return (
    <div className={styles.virtualKeyboard}>
      <button className={styles.keyboardToggle} type="button" aria-expanded={open} aria-controls="baseline-keyboard" onClick={onToggle}>
        <Keyboard size={17} aria-hidden="true" /> {open ? 'Hide keyboard' : 'Show keyboard'}
      </button>
      {open && <div id="baseline-keyboard" className={styles.keyboardDeck}>
        <p>{getTypingLayout(layout).name} · On-screen keys are for assisted practice.</p>
        <fieldset disabled={!editor.enabled} className={styles.keys} aria-label="On-screen keyboard">
          {KEYBOARD_ROWS.map(row => <div className={styles.physicalRow} key={row}>
            {Array.from(row, base => {
              const letter = /^[a-z]$/u.test(base);
              const key = letter ? (shift !== caps ? base.toUpperCase() : base) : (shift ? SHIFTED_KEYS[base] ?? base : base);
              const value = english ? key : mapping[key];
              return <button type="button" key={base} aria-label={english ? `Key ${key}` : `Key ${key}: ${value ?? 'unmapped'}`}
                disabled={!value} onPointerDown={event => event.preventDefault()} onClick={() => press(key)}>
                <span lang={english ? 'en' : 'hi'}>{value ?? '·'}</span>{!english && <small>{key}</small>}
              </button>;
            })}
          </div>)}
          <div className={styles.keyModifiers}>
            <button type="button" aria-pressed={shift} onClick={() => setShift(!shift)}><ArrowBigUp size={15} aria-hidden="true" /> Shift</button>
            {english && <button type="button" aria-pressed={caps} onClick={() => setCaps(!caps)}>Caps Lock</button>}
            <button type="button" className={styles.spaceKey} onPointerDown={event => event.preventDefault()} onClick={() => press(' ')}>Space</button>
            <button type="button" aria-label="Backspace" onPointerDown={event => event.preventDefault()} onClick={() => press('Backspace')}><Delete size={17} aria-hidden="true" /></button>
            <button type="button" aria-label="Enter" onPointerDown={event => event.preventDefault()} onClick={() => press('\n')}><CornerDownLeft size={17} aria-hidden="true" /></button>
          </div>
        </fieldset>
      </div>}
    </div>
  );
}

export function BaselinePassage({ reference, editor, language }: {
  reference: string;
  editor: PracticeEditor;
  language: 'English' | 'Hindi';
}) {
  const [follow, setFollow] = useState(true);
  const passage = useRef<HTMLParagraphElement>(null);
  const currentWord = useRef<HTMLSpanElement>(null);
  const pieces = reference.split(/(\s+)/u);
  const wordsBeforeCaret = editor.answer.slice(0, editor.caret).match(/\S+\s+/gu)?.length ?? 0;
  const position = Math.min(wordsBeforeCaret, reference.match(/\S+/gu)!.length - 1);

  useEffect(() => {
    const region = passage.current;
    const word = currentWord.current;
    if (!follow || !region || !word) return;
    const viewport = region.getBoundingClientRect();
    const target = word.getBoundingClientRect();
    if (target.top < viewport.top || target.bottom > viewport.bottom - word.offsetHeight) {
      region.scrollTop += target.top - viewport.top - word.offsetHeight;
    }
  }, [follow, position]);

  let wordIndex = 0;
  return <>
    <p ref={passage} tabIndex={0} aria-label="Reference passage" lang={language === 'Hindi' ? 'hi' : 'en'}>
      {pieces.map((piece, index) => {
        if (!piece.trim()) return piece;
        const current = wordIndex++ === position;
        return <span key={index} ref={current ? currentWord : undefined} className={current && follow ? styles.currentWord : undefined}>{piece}</span>;
      })}
    </p>
    <label className={styles.follow}><input type="checkbox" checked={follow} onChange={event => setFollow(event.target.checked)} /> Follow my place</label>
  </>;
}
