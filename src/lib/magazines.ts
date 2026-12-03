export type Magazine = {
  id: string;
  title: string;
  description: string;
  folderId: string;
  category: string;
  year: number;
  month: string;
  coverUrl?: string;
  pdfUrl: string;
  pages: number;
  publisher: string;
  tags: string[];
  addedAt: string;
};

export type MagazineFolder = {
  id: string;
  name: string;
  description: string;
  year: number;
  category: string;
  coverUrls?: string[];
  magazineCount: number;
};

export const magazineFolders: MagazineFolder[] = [
  { id: 'prog-2026', name: 'Progressive 2026', description: 'Monthly progressive shorthand magazines for 2026.', year: 2026, category: 'Progressive', magazineCount: 8, coverUrls: [] },
  { id: 'prog-2025', name: 'Progressive 2025', description: 'Monthly progressive shorthand magazines for 2025.', year: 2025, category: 'Progressive', magazineCount: 12, coverUrls: [] },
  { id: 'prog-2024', name: 'Progressive 2024', description: 'Monthly progressive shorthand magazines for 2024.', year: 2024, category: 'Progressive', magazineCount: 12, coverUrls: [] },
  { id: 'legal-vap', name: 'Legal - Vishnu Art Press', description: 'Comprehensive legal dictations and judgments.', year: 2026, category: 'Legal', magazineCount: 19, coverUrls: [] },
  { id: 'ssc-prev', name: 'SSC Previous Year', description: 'Official past papers and transcriptions.', year: 2025, category: 'SSC', magazineCount: 5, coverUrls: [] },
];

export const magazines: Magazine[] = [
  { id: 'prog-2026-09', title: 'Progressive September 2026', description: 'Focus on high speed and new vocabulary.', folderId: 'prog-2026', category: 'Progressive', year: 2026, month: 'September', pdfUrl: '/resources/first-week.pdf', pages: 86, publisher: 'StenoFlow', tags: ['progressive', 'high-speed'], addedAt: '2026-09-01T00:00:00Z' },
  { id: 'prog-2026-08', title: 'Progressive August 2026', description: 'Parliamentary debates and speeches.', folderId: 'prog-2026', category: 'Progressive', year: 2026, month: 'August', pdfUrl: '/resources/first-week.pdf', pages: 92, publisher: 'StenoFlow', tags: ['progressive', 'parliament'], addedAt: '2026-08-01T00:00:00Z' },
  { id: 'legal-vap-01', title: 'Legal Digest Vol 1', description: 'Supreme Court judgments summary.', folderId: 'legal-vap', category: 'Legal', year: 2026, month: 'January', pdfUrl: '/resources/first-week.pdf', pages: 120, publisher: 'Vishnu Art Press', tags: ['legal', 'supreme-court'], addedAt: '2026-01-15T00:00:00Z' },
  { id: 'ssc-prev-23', title: 'SSC Grade C & D 2023', description: 'Previous year question papers with shorthand passages.', folderId: 'ssc-prev', category: 'SSC', year: 2023, month: 'December', pdfUrl: '/resources/first-week.pdf', pages: 45, publisher: 'SSC', tags: ['ssc', 'previous-year'], addedAt: '2024-02-10T00:00:00Z' },

];
