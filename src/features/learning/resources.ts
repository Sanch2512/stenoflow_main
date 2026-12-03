export type StudyResource = {
  id: string;
  title: string;
  kind: string;
  description: string;
  pages: number;
  href: string;
};

/** Original StenoFlow guides generated from scripts/generate_resources.py. */
export const studyResources: StudyResource[] = [
  { id: 'first-week', title: 'Your first week of deliberate practice', kind: 'Practice guide', description: 'A seven-day plan for setting a baseline, building rhythm, and reviewing mistakes.', pages: 2, href: '/resources/first-week.pdf' },
  { id: 'transcription', title: 'A calmer approach to transcription', kind: 'Technique notes', description: 'A practical listening, typing, and review routine for each session.', pages: 2, href: '/resources/transcription.pdf' },
  { id: 'vocabulary', title: 'Administrative vocabulary practice', kind: 'Word collection', description: 'Common administrative words with focused recall and sentence exercises.', pages: 2, href: '/resources/vocabulary.pdf' },

];
