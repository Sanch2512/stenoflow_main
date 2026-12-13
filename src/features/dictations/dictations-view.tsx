'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Book, BookOpen, Crown, FileText, Headphones, Mic, Search, Shield, Target, Trophy } from 'lucide-react';
import './dictations.css';

const dictationCategories = [
  { id: 'SUPER_60', title: 'Super-60 Dictations', description: 'Covers 1000+ Dictations content in 60 Dictations', badge: 'Pro Level', pro: true, lang: 'English', speed: 'All Speeds', count: 60, icon: <Crown size={24}/> },
  { id: 'Eduquity_100', title: 'Most Important Dictations', description: 'Eduquity series specifically curated for skill tests', badge: '', pro: false, lang: 'English', speed: '840 Words', count: 100, icon: <Target size={24}/> },
  { id: 'KC_1000', title: 'Kailash Chandra (1000 Words)', description: 'Best for SSC Grade C', badge: '', pro: false, lang: 'English', speed: '1000 Words', count: 240, icon: <Book size={24}/> },
  { id: 'KC_840', title: 'Kailash Chandra (840 Words)', description: 'All Speeds - Standard Format', badge: '', pro: false, lang: 'English', speed: '840 Words', count: 240, icon: <Book size={24}/> },
  { id: 'KC_400', title: 'Kailash Chandra (400 Words)', description: 'Best for Beginners', badge: '', pro: false, lang: 'English', speed: '400 Words', count: 480, icon: <BookOpen size={24}/> },
  { id: 'DSSSB_IMP', title: 'DSSSB Most Important', description: 'Best for DSSSB Exam preparation', badge: '', pro: false, lang: 'English', speed: 'All Speeds', count: 85, icon: <Trophy size={24}/> },
  { id: 'KC_400_PUNC', title: 'Kailash Chandra (with Punctuation)', description: 'Practice with exact punctuation marks', badge: '', pro: false, lang: 'English', speed: '400 Words', count: 120, icon: <FileText size={24}/> },
  { id: 'Progressive', title: 'Progressive Dictations', description: 'Monthly difficulty progression • Year-wise', badge: '', pro: false, lang: 'English', speed: '80–120 WPM', count: 150, icon: <ArrowRight size={24}/> },
  { id: 'SSC_Previous_Year', title: 'SSC Previous Year', description: 'Grade C & D past papers', badge: '', pro: false, lang: 'English', speed: 'All Speeds', count: 95, icon: <Headphones size={24}/> },
  { id: 'President_Speech', title: "President's Speech", description: 'Formal speeches and parliamentary debates', badge: '', pro: false, lang: 'English', speed: '1000 Words', count: 45, icon: <Mic size={24}/> },
  { id: 'Current_Affairs', title: 'Current Affairs', description: 'Latest topics and current events', badge: '', pro: false, lang: 'English', speed: '1000 Words', count: 60, icon: <BookOpen size={24}/> },
  { id: 'GD_Bisht_Legal', title: 'GD Bisht Legal', description: 'Legal terminology and court judgments', badge: '', pro: false, lang: 'English', speed: '400-800 Words', count: 110, icon: <Shield size={24}/> },
  { id: 'Legal_OLD', title: 'Legal Dictations', description: 'Standard court dictations', badge: '', pro: false, lang: 'English', speed: '400-800 Words', count: 80, icon: <Shield size={24}/> },
  { id: 'vap_legal', title: 'Legal Dictations (Vishnu Art)', description: 'Vishnu Art Press legal collections', badge: '', pro: false, lang: 'English', speed: 'All Speeds', count: 150, icon: <Shield size={24}/> },
  { id: 'Pitman_New_Era', title: 'Pitman New Era Book', description: 'Foundational Pitman shorthand practice', badge: '', pro: false, lang: 'English', speed: 'Slow to High Speed', count: 200, icon: <Book size={24}/> },
];

const collectionForCategory: Record<string, string> = {
  SUPER_60: 'Pro Level Super-60 Dictations',
  Eduquity_100: 'Most Important Dictations (Eduquity)',
  KC_1000: 'Kailash Chandra (1000 Words)',
  KC_840: 'Kailash Chandra (840 Words)',
  KC_400: 'Kailash Chandra (400 Words)',
  DSSSB_IMP: 'DSSSB Most Important Dictations',
  KC_400_PUNC: 'Kailash Chandra (400 Words, with Punctuation)',
  Progressive: 'Progressive Dictations',
  SSC_Previous_Year: 'SSC Previous Year Dictations',
  President_Speech: 'President\'s Speech Dictations',
  Current_Affairs: 'Current Affairs Dictations',
  GD_Bisht_Legal: 'GD Bisht Legal',
  Legal_OLD: 'Legal Dictations',
  vap_legal: 'Legal Dictations (Vishnu Art Press)',
  Pitman_New_Era: 'Pitman New Era Book',
};

export default function DictationsView() {
  const [query, setQuery] = useState('');

  const filtered = dictationCategories.filter(c => c.title.toLowerCase().includes(query.toLowerCase()) || c.description.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="dictations-root">
      <div className="dictations-header">
        <div className="dictations-header-copy">
          <span className="dictations-eyebrow">ENGLISH PRACTICE</span>
          <h1>Dictation collections</h1>
          <p>Browse focused collections for your pace and preparation.</p>
        </div>
        <svg className="dictations-header-art" viewBox="0 0 170 104" role="img" aria-label="Educational books and structured practice documents">
          <rect x="18" y="27" width="88" height="64" rx="8" fill="#eef6ff" stroke="#a9b9d5"/>
          <rect x="28" y="39" width="68" height="7" rx="3" fill="#1d4ed8" opacity=".26"/>
          <rect x="28" y="52" width="52" height="5" rx="2" fill="#1d4ed8" opacity=".16"/>
          <rect x="28" y="63" width="60" height="5" rx="2" fill="#1d4ed8" opacity=".16"/>
          <rect x="96" y="18" width="48" height="74" rx="8" fill="#172554"/>
          <rect x="106" y="29" width="28" height="5" rx="2" fill="#fbbf24"/>
          <rect x="106" y="42" width="20" height="4" rx="2" fill="#fff" opacity=".62"/>
          <rect x="106" y="52" width="24" height="4" rx="2" fill="#fff" opacity=".62"/>
          <path d="M12 96h146" stroke="#9fb3d1" strokeWidth="3" strokeLinecap="round"/>
        </svg>
        
        <div className="dictations-toolbar">
          <label className="dictations-search">
            <Search size={16} color="var(--muted)"/>
            <input aria-label="Search dictation collections" placeholder="Search collections" value={query} onChange={e => setQuery(e.target.value)} />
          </label>
          <span className="dictations-result-count" aria-live="polite">{filtered.length} collections</span>
        </div>
      </div>

      <div className="dictations-grid">
        {filtered.map((cat, index) => (
          <Link
            href={`/app/library?collection=${encodeURIComponent(collectionForCategory[cat.id] ?? cat.title)}`}
            key={cat.id}
            className={`dictation-category-card dictation-category-${cat.id.toLowerCase()}`}
          >
            <div className="dictation-card-icon">
              {cat.icon}
            </div>

            {cat.badge && <div className="dictation-badge">{cat.badge}</div>}
            
            <h3>{cat.title}</h3>
            <p>{cat.description}</p>
            
            <div className="dictation-meta">
              <span>{cat.lang}</span>
              <span>•</span>
              <span>{cat.speed}</span>
            </div>
            
            <div className="dictation-action">
              <span>Browse passages</span>
              <ArrowRight size={16} aria-hidden="true"/>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
