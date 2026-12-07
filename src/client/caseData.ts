import type {
  CaseScheduleEntry,
  DetectiveRank,
  PublicCase,
} from '../shared/api';

/**
 * Public case data for Case #001 used as initial client bootstrap state.
 * Note: Solutions are intentionally excluded from client bundles and remain
 * strictly on the server in `src/server/cases.ts`.
 */
export const CASE_001_PUBLIC: PublicCase = {
  id: 'case-001',
  caseNumber: 'CASE #001',
  dateKey: '2026-11-27',
  title: 'THE MISSING TROPHY',
  subtitle: 'Westbridge School Championship Theft',
  genre: 'Theft',
  location: 'Westbridge School — Trophy Hall',
  incidentWindow: '2:00 PM – 2:45 PM',
  summary:
    'The championship cup vanished from a locked cabinet before the 3:15 PM ceremony. Four suspects. Seven quick files. Spot the lie.',
  requiredEvidenceCount: 3,
  maxScore: 1750,
  suspects: [
    {
      id: 'sarah-mitchell',
      name: 'Sarah Mitchell',
      role: 'School Principal',
      initials: 'SM',
      color: 'bg-violet-700',
      summary: 'Master key holder running the ceremony.',
      access: 'Master key ring fits every cabinet.',
      motive: 'Clashed over a plaque engraving error.',
      alibi: 'Auditorium staff briefing (1:55–2:50 PM).',
      statement: '"Six staff members watched me on stage the entire hour."',
    },
    {
      id: 'mark-wilson',
      name: 'Mark Wilson',
      role: 'Sports Coach',
      initials: 'MW',
      color: 'bg-blue-700',
      summary: 'Organised the tournament; visited the hall at 1:15 PM.',
      access: 'Set up the trophy stand earlier.',
      motive: 'Wanted the cup displayed in the gym.',
      alibi: 'Varsity drills on West Field (1:55–2:45 PM).',
      statement: '"Camera 04 covers the pitch—fourteen players were with me."',
    },
    {
      id: 'liam-carter',
      name: 'Liam Carter',
      role: 'Student',
      initials: 'LC',
      color: 'bg-amber-700',
      summary: 'Ceremony volunteer whose house lost the final.',
      access: 'Volunteered for stage setup at the main office.',
      motive: 'Furious over a disputed last-minute offside call.',
      alibi: 'Studying alone in the 2nd-floor Library (2:05–2:45 PM).',
      statement: '"I dropped the key right back and went straight up to revise."',
    },
    {
      id: 'ben-harris',
      name: 'Ben Harris',
      role: 'School Janitor',
      initials: 'BH',
      color: 'bg-emerald-700',
      summary: 'Corridor pass holder on afternoon repairs.',
      access: 'Cleans Trophy Hall daily.',
      motive: 'Annoyed by last-minute ceremony prep.',
      alibi: 'Fixing a steam valve in the Boiler Room (2:00–2:45 PM).',
      statement: '"Badge-locked myself downstairs with the leaking manifold."',
    },
  ],
  evidence: [
    {
      id: 'e1',
      code: 'FILE 001',
      title: 'The Display Cabinet',
      category: 'PHYSICAL EVIDENCE',
      location: 'Trophy Hall',
      timestamp: '2:50 PM',
      summary: 'Lock intact — check the 1:50 PM key log.',
      detail:
        'The cabinet lock showed no signs of forced entry. The key register reveals that Liam signed out the display-cabinet key at 1:50 PM as a ceremony volunteer. No return was recorded.',
    },
    {
      id: 'e2',
      code: 'FILE 002',
      title: "Principal's Meeting Record",
      category: 'ALIBI VERIFICATION',
      location: 'Main Auditorium',
      timestamp: '1:55–2:50 PM',
      summary: 'Audio minutes & 6 staff signatures.',
      detail:
        'Recorded minutes and 6 sign-in sheets confirm Sarah chaired the briefing nonstop (1:55–2:50 PM). Stage photos show her master keys clipped to her lanyard.',
    },
    {
      id: 'e3',
      code: 'FILE 003',
      title: 'Football Field Footage',
      category: 'SURVEILLANCE LOG',
      location: 'West Field',
      timestamp: '1:55–2:46 PM',
      summary: 'Pitch CCTV shows uninterrupted drills.',
      detail:
        'Camera 04 captures Coach Wilson running drills with 14 players from 1:55 to 2:46 PM—zero gap to reach Trophy Hall.',
    },
    {
      id: 'e4',
      code: 'FILE 004',
      title: 'Boiler-Room Sensor',
      category: 'MAINTENANCE LOG',
      location: 'Basement',
      timestamp: '2:01–2:44 PM',
      summary: 'Badge lock + nonstop motion telemetry.',
      detail:
        'Ben Harris badged in at 2:01 PM and out at 2:44 PM. Motion sensors show continuous activity beside the steam manifold for 43 minutes.',
    },
    {
      id: 'e5',
      code: 'FILE 005',
      title: 'The Library and Exit Records',
      category: 'ACCESS & CCTV LOG',
      location: 'Library & East Exit',
      timestamp: '2:05–2:24 PM',
      summary: 'Zero library swipes + East Corridor CCTV.',
      detail:
        'Library turnstile shows zero swipes for Liam (2:00–2:45 PM). At 2:24 PM, East Corridor CCTV catches him hurrying out carrying a cloth-wrapped trophy-sized cylinder.',
    },
    {
      id: 'e6',
      code: 'FILE 006',
      title: 'The Blue Banner Fibres',
      category: 'FORENSIC REPORT',
      location: 'Cabinet Latch',
      timestamp: '2:55 PM',
      summary: 'Cobalt-blue threads snagged inside the lock.',
      detail:
        'Forensic tape lifted cobalt-blue polyester fibres from the inner brass latch—an exact weave match to the torn Blue House banner in Liam’s locker.',
    },
    {
      id: 'e7',
      code: 'FILE 007',
      title: 'A Message Before the Incident',
      category: 'DIGITAL EVIDENCE',
      location: 'Group Chat',
      timestamp: '1:32 PM',
      summary: 'Recovered text sent 18 mins before key sign-out.',
      detail:
        'Liam texted a teammate at 1:32 PM: "They robbed us of that cup on a fake offside. Watch—nobody’s lifting it on stage at 3:15 today."',
    },
  ],
  timeline: [
    {
      id: 't1',
      time: '1:32 PM',
      title: 'Angry Text Sent',
      detail: 'Liam vows nobody will lift the cup at 3:15.',
      relatedEvidenceIds: ['e7'],
    },
    {
      id: 't2',
      time: '1:50 PM',
      title: 'Cabinet Key Signed Out',
      detail: 'Liam logs out the display key; no return recorded.',
      relatedEvidenceIds: ['e1'],
    },
    {
      id: 't3',
      time: '2:00 PM',
      title: 'Alibis Begin · Cup Confirmed',
      detail: 'Trophy last seen in cabinet; Sarah, Mark, and Ben all on logs.',
      relatedEvidenceIds: ['e2', 'e3', 'e4'],
    },
    {
      id: 't4',
      time: '2:24 PM',
      title: 'East Corridor Sighting',
      detail: 'CCTV catches Liam with a wrapped cylinder; zero library swipes.',
      relatedEvidenceIds: ['e5'],
    },
    {
      id: 't5',
      time: '2:50 PM',
      title: 'Empty Cabinet Found',
      detail: 'No forced entry; blue fibres snagged on inner latch.',
      relatedEvidenceIds: ['e1', 'e6'],
    },
  ],
};

export const DEFAULT_SCHEDULE: CaseScheduleEntry[] = [
  {
    day: 1,
    id: 'case-001',
    caseNumber: 'CASE #001',
    title: 'THE MISSING TROPHY',
    genre: 'Theft',
    dateKey: '2026-11-27',
  },
];

export const RANK_LEVELS: { rank: DetectiveRank; minScore: number }[] = [
  { rank: 'Junior Detective', minScore: 0 },
  { rank: 'Crime Analyst', minScore: 1500 },
  { rank: 'Master Investigator', minScore: 3000 },
  { rank: 'Legendary Detective', minScore: 5000 },
];
