import type {
  CaseScheduleEntry,
  DetectiveRank,
  PublicCase,
  RevealedSolution,
  SubmissionResult,
  PlayerStats,
  CommunityVerdict,
  LeaderboardEntry,
} from '../shared/api';

export type CaseRecord = {
  day: number;
  publicCase: PublicCase;
  solution: RevealedSolution;
};

export const CULPRIT_POINTS = 1000;
export const EVIDENCE_POINTS = 250;
export const DAILY_ANCHOR_UTC_DATE = '2026-11-27';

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

export const CASE_CATALOG: CaseRecord[] = [
  {
    day: 1,
    publicCase: CASE_001_PUBLIC,
    solution: {
      culpritId: 'liam-carter',
      culpritName: 'Liam Carter',
      requiredEvidenceIds: ['e5', 'e6', 'e7'],
      motive:
        'Bitter over a disputed offside ruling that cost Blue House the championship, Liam set out to stop the winning team from lifting the trophy on stage.',
      explanation:
        'Liam signed out the display-cabinet key at 1:50 PM (File 001), giving him clean access without forcing the lock. Files 002, 003, and 004 clear Sarah, Mark, and Ben with continuous timestamped alibis. Meanwhile, File 005 shatters Liam’s library alibi and catches him leaving with the wrapped cup at 2:24 PM, File 006 links fibres from his Blue House banner to the inside of the cabinet, and File 007 proves premeditated motive.',
      evidenceConnections: {
        e1: 'Establishes opportunity: no forced entry, and Liam signed out the key at 1:50 PM without returning it.',
        e2: 'Eliminates Sarah Mitchell: continuous auditorium meeting record with six witnesses.',
        e3: 'Eliminates Mark Wilson: uninterrupted pitch CCTV during the entire incident window.',
        e4: 'Eliminates Ben Harris: badge and motion telemetry confirm he stayed in the boiler room.',
        e5: 'Key Proof #1: Refutes Liam’s library alibi and captures him carrying the wrapped trophy at 2:24 PM.',
        e6: 'Key Proof #2: Forensic cobalt-blue fibres inside the latch match the banner in Liam’s locker.',
        e7: 'Key Proof #3: Pre-incident message proves Liam’s motive and intent to sabotage the 3:15 PM presentation.',
      },
    },
  },
  {
    day: 2,
    publicCase: {
      id: 'case-002',
      caseNumber: 'CASE #002',
      dateKey: '2026-11-28',
      title: 'THE LOCKED OFFICE',
      subtitle: 'Missing Prototype Ledger at Alder Press',
      genre: 'Suspicious Incident',
      location: 'Alder Press — 4th Floor Editorial Suite',
      incidentWindow: '6:10 PM – 6:40 PM',
      summary:
        'An unreleased financial audit disappeared from Managing Editor Claire Bennett’s locked office after hours. Four staff members were in the building. Identify who entered the suite and how they bypassed the lock.',
      requiredEvidenceCount: 3,
      maxScore: 1750,
      suspects: [
        {
          id: 'daniel-cho',
          name: 'Daniel Cho',
          role: 'Investigative Reporter',
          initials: 'DC',
          color: 'bg-sky-700',
          summary: 'Works across the hall and wanted early access to the audit.',
          access: 'Floor badge lets him enter the 4th-floor newsroom.',
          motive: 'Suspected the audit implicated one of his major advertisers.',
          alibi: 'Says he stayed on a recorded podcast call inside Studio B from 6:05 PM to 6:50 PM.',
          statement: '"My mic was live for forty-five minutes straight. Ask the producer."',
        },
        {
          id: 'priya-nair',
          name: 'Priya Nair',
          role: 'Copy Chief',
          initials: 'PN',
          color: 'bg-rose-700',
          summary: 'Handles final print proofs and frequently checks in with Claire.',
          access: 'Received temporary office access earlier in the week.',
          motive: 'Her department faced budget cuts mentioned in the ledger.',
          alibi: 'Says she was eating dinner in the 2nd-floor breakroom until 6:45 PM.',
          statement: '"I swiped into the breakroom at six and didn’t leave until my mug was dry."',
        },
        {
          id: 'victor-sloan',
          name: 'Victor Sloan',
          role: 'IT Administrator',
          initials: 'VS',
          color: 'bg-amber-700',
          summary: 'Manages smart-lock credentials and server backups.',
          access: 'Administers electronic door overrides across the 4th floor.',
          motive: 'Flagged in the audit for unauthorized vendor hardware invoices.',
          alibi: 'Claims he was resetting a rack on the 1st-floor server cage from 6:00 PM to 6:45 PM.',
          statement: '"I had my hands inside Rack 3 all evening. Any override would show my admin ID."',
        },
        {
          id: 'hannah-reed',
          name: 'Hannah Reed',
          role: 'Night Security Guard',
          initials: 'HR',
          color: 'bg-emerald-700',
          summary: 'Conducts evening floor sweeps and holds physical master keys.',
          access: 'Carries the emergency brass bypass key.',
          motive: 'Recently received a formal warning over missed patrol logs.',
          alibi: 'Claims she was patrolling the basement parking deck between 6:05 PM and 6:45 PM.',
          statement: '"My patrol wand scanned every basement checkpoint on schedule."',
        },
      ],
      evidence: [
        {
          id: 'e1',
          code: 'FILE 001',
          title: 'Smart-Lock Audit Trail',
          category: 'ACCESS LOG',
          location: 'Suite 402 Door',
          timestamp: '6:22 PM',
          summary: 'Electronic latch log from Claire Bennett’s office.',
          detail:
            'The door unlocked at 6:22 PM using a cloned maintenance token issued from the local IT console two minutes earlier. No physical key turn was registered.',
        },
        {
          id: 'e2',
          code: 'FILE 002',
          title: 'Studio B Recording',
          category: 'AUDIO LOG',
          location: 'Studio B',
          timestamp: '6:05 PM – 6:50 PM',
          summary: 'Unedited multi-track podcast session.',
          detail:
            'Raw audio shows Daniel Cho speaking continuously with two guests from 6:05 PM to 6:50 PM with zero edits.',
        },
        {
          id: 'e3',
          code: 'FILE 003',
          title: 'Breakroom Vending & Wifi',
          category: 'DIGITAL LOG',
          location: '2nd Floor Breakroom',
          timestamp: '6:04 PM – 6:46 PM',
          summary: 'Breakroom camera and POS purchase record.',
          detail:
            'Priya Nair’s card bought tea at 6:08 PM and breakroom CCTV shows her reading proofs at the corner table until 6:46 PM.',
        },
        {
          id: 'e4',
          code: 'FILE 004',
          title: 'Parking Patrol Wand',
          category: 'SECURITY LOG',
          location: 'Basement Garage',
          timestamp: '6:06 PM – 6:44 PM',
          summary: 'NFC checkpoint scans by night security.',
          detail:
            'Hannah Reed scanned NFC tags P1 through P8 across the garage between 6:06 PM and 6:44 PM, matching CCTV at the ramp.',
        },
        {
          id: 'e5',
          code: 'FILE 005',
          title: 'Server Cage Motion & Elevator Log',
          category: 'SURVEILLANCE LOG',
          location: '1st Floor & 4th Floor Lift',
          timestamp: '6:15 PM – 6:31 PM',
          summary: 'Server room sensor vs elevator camera.',
          detail:
            'The 1st-floor server cage went idle at 6:12 PM. Lift CCTV captures Victor Sloan riding up to the 4th floor at 6:19 PM wearing latex gloves and returning at 6:29 PM with a flat manila folder.',
        },
        {
          id: 'e6',
          code: 'FILE 006',
          title: 'Deleted Console Command',
          category: 'FORENSIC LOG',
          location: 'IT Workstation',
          timestamp: '6:20 PM',
          summary: 'Recovered terminal history from Victor’s workstation.',
          detail:
            'Bash history recovered from volatile cache shows Victor Sloan’s terminal issued the temporary Suite 402 maintenance token at 6:20 PM and purged the local log at 6:33 PM.',
        },
        {
          id: 'e7',
          code: 'FILE 007',
          title: 'Flagged Vendor Invoice Page',
          category: 'DOCUMENT',
          location: 'Printer Tray & Audit Draft',
          timestamp: '4:40 PM',
          summary: 'Draft summary page listing anomalous IT purchases.',
          detail:
            'Claire’s backup summary highlights $18,400 in fictitious server hardware billed by a shell company registered to Victor Sloan’s home address.',
        },
      ],
      timeline: [
        {
          id: 't1',
          time: '4:40 PM',
          title: 'Audit Summary Flagged',
          detail: 'Claire saves the audit draft citing suspicious IT hardware invoices.',
          relatedEvidenceIds: ['e7'],
        },
        {
          id: 't2',
          time: '6:12 PM',
          title: 'Server Cage Goes Quiet',
          detail: 'Motion stops in the 1st-floor server cage despite Victor claiming he stayed until 6:45 PM.',
          relatedEvidenceIds: ['e5'],
        },
        {
          id: 't3',
          time: '6:20 PM',
          title: 'Maintenance Token Generated',
          detail: 'A temporary smart-lock override for Suite 402 is generated from the IT console.',
          relatedEvidenceIds: ['e1', 'e6'],
        },
        {
          id: 't4',
          time: '6:22 PM',
          title: 'Suite 402 Unlocked',
          detail: 'The smart lock opens using the cloned maintenance token.',
          relatedEvidenceIds: ['e1'],
        },
      ],
    },
    solution: {
      culpritId: 'victor-sloan',
      culpritName: 'Victor Sloan',
      requiredEvidenceIds: ['e5', 'e6', 'e7'],
      motive:
        'The unreleased audit linked $18,400 in fake vendor invoices directly to Victor Sloan’s home address.',
      explanation:
        'Files 002, 003, and 004 clear Daniel, Priya, and Hannah. File 001 shows a cloned IT token opened Suite 402 at 6:22 PM. File 005 disproves Victor’s server-cage alibi and places him on the 4th floor with a folder, File 006 ties the override command directly to his terminal, and File 007 proves his motive.',
      evidenceConnections: {
        e1: 'Establishes method: digital maintenance token used at 6:22 PM.',
        e2: 'Clears Daniel Cho via live unedited Studio B audio.',
        e3: 'Clears Priya Nair via breakroom CCTV and POS record.',
        e4: 'Clears Hannah Reed via NFC patrol scans.',
        e5: 'Key Proof #1: Contradicts Victor’s server-room alibi and catches him leaving the 4th floor with a folder.',
        e6: 'Key Proof #2: Terminal history proves Victor generated and purged the override token.',
        e7: 'Key Proof #3: Audit page exposes Victor’s fraudulent vendor invoices as motive.',
      },
    },
  },
  {
    day: 3,
    publicCase: {
      id: 'case-003',
      caseNumber: 'CASE #003',
      dateKey: '2026-11-29',
      title: 'THE VANISHING WITNESS',
      subtitle: 'Missing Key Informant at Harbor Station',
      genre: 'Disappearance',
      location: 'North Harbor Ferry Terminal',
      incidentWindow: '8:15 PM – 8:40 PM',
      summary:
        'Whistleblower Marcus Vance vanished from Waiting Lounge B before his 9:00 PM police escort arrived. Four people met him at the terminal. Determine who staged his disappearance.',
      requiredEvidenceCount: 3,
      maxScore: 1750,
      suspects: [
        {
          id: 'elena-rostova',
          name: 'Elena Rostova',
          role: 'Defense Attorney',
          initials: 'ER',
          color: 'bg-indigo-700',
          summary: 'Represented the shipping firm Marcus planned to testify against.',
          access: 'Met Marcus briefly at the terminal coffee bar.',
          motive: 'His testimony would collapse her client’s defense.',
          alibi: 'Claims she boarded the 8:10 PM express train out of North Harbor.',
          statement: '"My rail ticket was scanned at 8:08 PM—I was halfway downtown by 8:30."',
        },
        {
          id: 'owen-mercer',
          name: 'Owen Mercer',
          role: 'Harbor Dispatcher',
          initials: 'OM',
          color: 'bg-amber-700',
          summary: 'Controls slipway schedules and staff-only dock gates.',
          access: 'Holds keys to Pier 4 and the service tunnel behind Lounge B.',
          motive: 'Received kickbacks on uninspected cargo manifests Marcus documented.',
          alibi: 'Claims he remained in the second-floor Control Tower logging late barges.',
          statement: '"Check the radio desk—I never stepped off the tower catwalk."',
        },
        {
          id: 'nina-keller',
          name: 'Nina Keller',
          role: 'Journalist',
          initials: 'NK',
          color: 'bg-teal-700',
          summary: 'Arranged the initial meeting with Marcus for an exclusive interview.',
          access: 'Sat in Waiting Lounge B earlier that evening.',
          motive: 'Feared Marcus was backing out of her front-page exclusive.',
          alibi: 'Claims she left at 8:05 PM to file her draft from the terminal press booth.',
          statement: '"I was typing at Booth 2 under the lobby cameras the whole time."',
        },
        {
          id: 'garrett-cole',
          name: 'Garrett Cole',
          role: 'Private Courier',
          initials: 'GC',
          color: 'bg-slate-600',
          summary: 'Delivered sealed court summons documents to the terminal.',
          access: 'Had visitor clearance near the concourse lockers.',
          motive: 'Was promised a bonus for confirming Marcus stayed on site.',
          alibi: 'Claims he waited at the West Taxi Stand from 8:10 PM to 8:45 PM.',
          statement: '"Two cabbies and the rank camera saw me standing by the curb."',
        },
      ],
      evidence: [
        {
          id: 'e1',
          code: 'FILE 001',
          title: 'Service Tunnel Door Latch',
          category: 'PHYSICAL EVIDENCE',
          location: 'Lounge B Rear Exit',
          timestamp: '8:45 PM',
          summary: 'Inspection of the restricted staff exit behind Lounge B.',
          detail:
            'The rear service door leading to Pier 4 was propped ajar from the inside with a wooden cargo wedge stamped "DISPATCH".',
        },
        {
          id: 'e2',
          code: 'FILE 002',
          title: 'Express Rail Gate Scan',
          category: 'TRANSIT LOG',
          location: 'North Rail Concourse',
          timestamp: '8:08 PM – 8:36 PM',
          summary: 'Turnstile and train carriage CCTV.',
          detail:
            'Elena Rostova scanned through Platform 1 at 8:08 PM and appears on onboard carriage CCTV arriving downtown at 8:36 PM.',
        },
        {
          id: 'e3',
          code: 'FILE 003',
          title: 'Press Booth Terminal Log',
          category: 'DIGITAL LOG',
          location: 'Lobby Press Booth 2',
          timestamp: '8:06 PM – 8:48 PM',
          summary: 'Lobby camera and CMS draft timestamps.',
          detail:
            'Lobby CCTV confirms Nina Keller sat continuously inside glass Booth 2 from 8:06 PM to 8:48 PM uploading article revisions.',
        },
        {
          id: 'e4',
          code: 'FILE 004',
          title: 'West Taxi Rank Footage',
          category: 'SURVEILLANCE LOG',
          location: 'West Curb',
          timestamp: '8:10 PM – 8:45 PM',
          summary: 'Curbside camera covering the taxi queue.',
          detail:
            'Garrett Cole is visible beside the taxi dispatcher kiosk for the entire 35-minute window.',
        },
        {
          id: 'e5',
          code: 'FILE 005',
          title: 'Control Tower Radio & Pier 4 Gate',
          category: 'OPERATIONS LOG',
          location: 'Tower & Pier 4',
          timestamp: '8:16 PM – 8:32 PM',
          summary: 'Tower automation log paired with Pier 4 badge reader.',
          detail:
            'Control Tower radio switched to auto-relay at 8:16 PM. Owen Mercer’s badge opened the Pier 4 service tunnel at 8:21 PM, and dock camera 09 shows him guiding a hooded figure onto a private launch.',
        },
        {
          id: 'e6',
          code: 'FILE 006',
          title: 'Marine Grease & Ferry Ticket Stub',
          category: 'FORENSIC REPORT',
          location: 'Pier 4 Cleat',
          timestamp: '8:55 PM',
          summary: 'Trace evidence and dropped paper near the slipway.',
          detail:
            'Marcus’s dropped glasses lay beside boot prints in red marine grease matching Owen Mercer’s work boots kept in Dispatch Locker 3.',
        },
        {
          id: 'e7',
          code: 'FILE 007',
          title: 'Annotated Cargo Manifest',
          category: 'DOCUMENT',
          location: 'Dispatch Safe',
          timestamp: '7:40 PM',
          summary: 'Photocopy Marcus brought to hand police.',
          detail:
            'A note clipped to Marcus’s briefcase lists Owen Mercer’s initials next to six cleared night containers marked "DO NOT INSPECT" in exchange for $25,000.',
        },
      ],
      timeline: [
        {
          id: 't1',
          time: '8:08 PM',
          title: 'Elena Boards Express Train',
          detail: 'Elena Rostova clears the rail gate and boards the downtown train.',
          relatedEvidenceIds: ['e2'],
        },
        {
          id: 't2',
          time: '8:16 PM',
          title: 'Control Tower Set to Auto-Relay',
          detail: 'Manual radio transmissions stop in the harbor tower.',
          relatedEvidenceIds: ['e5'],
        },
        {
          id: 't3',
          time: '8:21 PM',
          title: 'Pier 4 Service Gate Opened',
          detail: 'Owen Mercer badges through the restricted Pier 4 tunnel.',
          relatedEvidenceIds: ['e1', 'e5'],
        },
      ],
    },
    solution: {
      culpritId: 'owen-mercer',
      culpritName: 'Owen Mercer',
      requiredEvidenceIds: ['e5', 'e6', 'e7'],
      motive:
        'Marcus carried documentary proof linking Owen Mercer to $25,000 in bribed cargo clearances.',
      explanation:
        'Files 002, 003, and 004 verify the alibis of Elena, Nina, and Garrett. File 005 contradicts Owen’s tower alibi and catches him leading Marcus onto a launch at Pier 4, File 006 matches his boot grease beside Marcus’s glasses, and File 007 establishes his bribery motive.',
      evidenceConnections: {
        e1: 'Shows the restricted dispatch exit to Pier 4 was propped open.',
        e2: 'Clears Elena Rostova via rail gate and train CCTV.',
        e3: 'Clears Nina Keller via lobby camera and upload timestamps.',
        e4: 'Clears Garrett Cole via taxi rank footage.',
        e5: 'Key Proof #1: Contradicts Owen’s alibi and shows him taking Marcus onto a launch at Pier 4.',
        e6: 'Key Proof #2: Marine grease boot prints link Owen’s locker boots to the slipway struggle.',
        e7: 'Key Proof #3: Cargo manifest proves Marcus was about to expose Owen’s bribes.',
      },
    },
  },
  {
    day: 4,
    publicCase: {
      id: 'case-004',
      caseNumber: 'CASE #004',
      dateKey: '2026-11-30',
      title: 'THE ANONYMOUS LETTER',
      subtitle: 'Blackmail Note at Ravenswood Gallery',
      genre: 'Secret Identity',
      location: 'Ravenswood Civic Gallery',
      incidentWindow: '11:10 AM – 11:35 AM',
      summary:
        'A typed blackmail letter threatening to cancel the winter exhibition was slipped under the curator’s door. Four staff members were on site. Unmask the author.',
      requiredEvidenceCount: 3,
      maxScore: 1750,
      suspects: [
        {
          id: 'arthur-pendleton',
          name: 'Arthur Pendleton',
          role: 'Senior Restorer',
          initials: 'AP',
          color: 'bg-purple-700',
          summary: 'Restores oil canvases in the north conservation studio.',
          access: 'Passes the curator’s office when moving frames.',
          motive: 'Disagreed with the curator over lending fragile works.',
          alibi: 'Claims he was under bright conservation lamps with an intern from 11:00 AM to 11:45 AM.',
          statement: '"Check the studio log—Maya assisted me with varnish removal the entire time."',
        },
        {
          id: 'claire-dubois',
          name: 'Claire Dubois',
          role: 'Acquisitions Officer',
          initials: 'CD',
          color: 'bg-rose-700',
          summary: 'Negotiates loans and manages exhibition contracts.',
          access: 'Uses the archive printer room adjacent to the curator’s suite.',
          motive: 'Was passed over for lead curator of the winter showcase.',
          alibi: 'Claims she was on a video call with a Paris museum director from 11:05 AM to 11:40 AM.',
          statement: '"My calendar invite and Zoom audit log are right there on the server."',
        },
        {
          id: 'miles-bennett',
          name: 'Miles Bennett',
          role: 'Gallery Publicist',
          initials: 'MB',
          color: 'bg-emerald-700',
          summary: 'Drafts press kits and coordinates donor previews.',
          access: 'Uses the archive laser printer daily.',
          motive: 'Had his press budget slashed after an unauthorized donor dinner.',
          alibi: 'Claims he was downstairs hosting a press walkthrough from 11:05 AM to 11:40 AM.',
          statement: '"Ask the three reporters I escorted through Gallery 1."',
        },
        {
          id: 'tessa-ward',
          name: 'Tessa Ward',
          role: 'Registrar',
          initials: 'TW',
          color: 'bg-amber-700',
          summary: 'Catalogues incoming crates and insurance appraisals.',
          access: 'Works two doors down from the curator’s office.',
          motive: 'Secretly underinsured a damaged loan and feared the winter audit.',
          alibi: 'Claims she was in the Basement Vault photographing crate seals from 11:05 AM to 11:45 AM.',
          statement: '"The vault door shuts behind you automatically—I didn’t come upstairs once."',
        },
      ],
      evidence: [
        {
          id: 'e1',
          code: 'FILE 001',
          title: 'The Blackmail Envelope',
          category: 'PHYSICAL EVIDENCE',
          location: 'Curator’s Door',
          timestamp: '11:36 AM',
          summary: 'Cream cotton paper with a faint laser-drum streak.',
          detail:
            'The note was printed on heavy cream stationery matching the archive room stock and shows a diagonal toner streak on the bottom margin.',
        },
        {
          id: 'e2',
          code: 'FILE 002',
          title: 'Conservation Studio Log',
          category: 'WITNESS TESTIMONY',
          location: 'North Studio',
          timestamp: '11:00 AM – 11:45 AM',
          summary: 'Signed intern log and studio badge check.',
          detail:
            'Conservation intern Maya Patel confirms Arthur Pendleton worked beside her under UV lamps continuously from 11:00 AM to 11:45 AM.',
        },
        {
          id: 'e3',
          code: 'FILE 003',
          title: 'Paris Video Call Telemetry',
          category: 'DIGITAL LOG',
          location: 'Acquisitions Office',
          timestamp: '11:05 AM – 11:40 AM',
          summary: 'Recorded meeting telemetry from Claire’s workstation.',
          detail:
            'Meeting server logs show Claire Dubois’s webcam and microphone stayed active throughout the 35-minute Paris call.',
        },
        {
          id: 'e4',
          code: 'FILE 004',
          title: 'Press Walkthrough Photos',
          category: 'WITNESS TESTIMONY',
          location: 'Gallery 1',
          timestamp: '11:08 AM – 11:39 AM',
          summary: 'Timestamped press photos posted by visiting journalists.',
          detail:
            'Three reporters’ camera timestamps show Miles Bennett leading the downstairs tour between 11:08 AM and 11:39 AM.',
        },
        {
          id: 'e5',
          code: 'FILE 005',
          title: 'Vault Badge & Stairwell Camera',
          category: 'ACCESS & CCTV LOG',
          location: 'Basement Vault & 2nd Floor',
          timestamp: '11:14 AM – 11:28 AM',
          summary: 'Vault exit telemetry and upper corridor camera.',
          detail:
            'Tessa Ward badged out of the Basement Vault at 11:14 AM—contrary to her alibi—and stairwell CCTV catches her stepping onto the 2nd floor holding a cream envelope at 11:24 AM.',
        },
        {
          id: 'e6',
          code: 'FILE 006',
          title: 'Printer Spool & Toner Defect',
          category: 'FORENSIC REPORT',
          location: 'Archive Printer',
          timestamp: '11:19 AM',
          summary: 'Print job metadata and matching toner roller flaw.',
          detail:
            'The archive printer spooled a 1-page job from Tessa Ward’s laptop ID at 11:19 AM, producing the exact diagonal toner streak seen on the blackmail note.',
        },
        {
          id: 'e7',
          code: 'FILE 007',
          title: 'Altered Insurance Appraisal',
          category: 'DOCUMENT',
          location: 'Registrar Desk',
          timestamp: '10:15 AM',
          summary: 'Email warning Tessa of an impending winter audit.',
          detail:
            'An unarchived email warns Tessa Ward that Friday’s winter-show audit will expose her falsified appraisal on a cracked sculpture unless the exhibition is postponed.',
        },
      ],
      timeline: [
        {
          id: 't1',
          time: '10:15 AM',
          title: 'Audit Warning Received',
          detail: 'An email alerts Tessa that the winter audit will review crate appraisals.',
          relatedEvidenceIds: ['e7'],
        },
        {
          id: 't2',
          time: '11:14 AM',
          title: 'Vault Exited Early',
          detail: 'Tessa leaves the basement vault well before her claimed 11:45 AM exit.',
          relatedEvidenceIds: ['e5'],
        },
        {
          id: 't3',
          time: '11:19 AM',
          title: 'Archive Print Job',
          detail: 'A one-page document prints from Tessa’s laptop with a defective toner roller.',
          relatedEvidenceIds: ['e1', 'e6'],
        },
      ],
    },
    solution: {
      culpritId: 'tessa-ward',
      culpritName: 'Tessa Ward',
      requiredEvidenceIds: ['e5', 'e6', 'e7'],
      motive:
        'Tessa wanted the winter exhibition postponed before the audit exposed her falsified insurance appraisal.',
      explanation:
        'Files 002, 003, and 004 clear Arthur, Claire, and Miles. File 005 refutes Tessa’s vault alibi and places her upstairs with the envelope, File 006 ties the printer spool and toner streak directly to her laptop at 11:19 AM, and File 007 explains why she needed the show halted.',
      evidenceConnections: {
        e1: 'Establishes the stationery and toner streak defect.',
        e2: 'Clears Arthur Pendleton via studio intern corroboration.',
        e3: 'Clears Claire Dubois via continuous video call logs.',
        e4: 'Clears Miles Bennett via timestamped press photos.',
        e5: 'Key Proof #1: Refutes Tessa’s vault alibi and places her upstairs with the envelope.',
        e6: 'Key Proof #2: Matches her laptop spool job and toner defect to the note.',
        e7: 'Key Proof #3: Reveals the falsified appraisal audit she was desperate to stop.',
      },
    },
  },
  {
    day: 5,
    publicCase: {
      id: 'case-005',
      caseNumber: 'CASE #005',
      dateKey: '2026-12-01',
      title: 'THE MUSEUM INCIDENT',
      subtitle: 'Swapped Jade Seal at Meridian Museum',
      genre: 'Art Mystery',
      location: 'Meridian Museum — East Wing',
      incidentWindow: '4:05 PM – 4:30 PM',
      summary:
        'During a brief lighting power dip, a priceless Ming jade seal was swapped for a resin replica inside Gallery 3. Four specialists were nearby. Pinpoint who made the switch.',
      requiredEvidenceCount: 3,
      maxScore: 1750,
      suspects: [
        {
          id: 'dr-henrik-lind',
          name: 'Dr. Henrik Lind',
          role: 'Visiting Historian',
          initials: 'HL',
          color: 'bg-blue-700',
          summary: 'Inspecting calligraphy seals for an academic monograph.',
          access: 'Had scheduled viewing privileges earlier that afternoon.',
          motive: 'Disputed the museum’s provenance attribution.',
          alibi: 'Claims he stayed in the Reading Room speaking with the head archivist from 4:00 PM to 4:40 PM.',
          statement: '"The archivist signed my reading slip and watched me take notes the entire forty minutes."',
        },
        {
          id: 'sofia-alvarez',
          name: 'Sofia Alvarez',
          role: 'Lighting Technician',
          initials: 'SA',
          color: 'bg-amber-700',
          summary: 'Maintains East Wing track spotlights and circuit breakers.',
          access: 'Had tools near Gallery 3 and the East Wing breaker panel.',
          motive: 'Accumulated heavy debts after a failed sculpture studio venture.',
          alibi: 'Claims she was on the East Atrium catwalk replacing a ballast from 4:00 PM to 4:35 PM.',
          statement: '"The power dip caught me mid-climb—I didn’t set foot in Gallery 3."',
        },
        {
          id: 'kenji-sato',
          name: 'Kenji Sato',
          role: 'Exhibit Designer',
          initials: 'KS',
          color: 'bg-emerald-700',
          summary: 'Fabricated the acrylic pedestals for the East Wing display.',
          access: 'Knows the hidden magnetic release on the pedestal base.',
          motive: 'Was denied design credit on the touring catalog.',
          alibi: 'Claims he was in the Loading Dock workshop from 3:55 PM to 4:40 PM.',
          statement: '"Two crate handlers helped me unload timber frames until four-forty."',
        },
        {
          id: 'nadia-okafor',
          name: 'Nadia Okafor',
          role: 'Gallery Docent',
          initials: 'NO',
          color: 'bg-violet-700',
          summary: 'Leads afternoon tours across the Asian Antiquities wing.',
          access: 'Guides groups past Gallery 3.',
          motive: 'Was recently passed over for senior education coordinator.',
          alibi: 'Claims she was guiding twelve visitors through Gallery 1 from 4:00 PM to 4:35 PM.',
          statement: '"Twelve visitors and the audio-guide counter will back me up."',
        },
      ],
      evidence: [
        {
          id: 'e1',
          code: 'FILE 001',
          title: 'Pedestal Release Inspection',
          category: 'PHYSICAL EVIDENCE',
          location: 'Gallery 3 Plinth',
          timestamp: '4:40 PM',
          summary: 'Micro-switch inspection of the jade seal display.',
          detail:
            'The acrylic hood was lifted cleanly during a deliberate 90-second breaker trip on East Wing Circuit B at 4:14 PM.',
        },
        {
          id: 'e2',
          code: 'FILE 002',
          title: 'Reading Room Sign-In',
          category: 'WITNESS TESTIMONY',
          location: 'Archive Reading Room',
          timestamp: '4:00 PM – 4:40 PM',
          summary: 'Head archivist corroboration and desk camera.',
          detail:
            'Desk CCTV and the archivist’s log confirm Dr. Henrik Lind remained seated in the Reading Room continuously from 4:00 PM to 4:40 PM.',
        },
        {
          id: 'e3',
          code: 'FILE 003',
          title: 'Loading Dock Check-In',
          category: 'WITNESS TESTIMONY',
          location: 'Loading Dock',
          timestamp: '3:55 PM – 4:40 PM',
          summary: 'Delivery sheet signed by crate handlers.',
          detail:
            'Two freight handlers confirm Kenji Sato signed receipts and unloaded timber frames at the Loading Dock throughout the window.',
        },
        {
          id: 'e4',
          code: 'FILE 004',
          title: 'Audio-Guide Tour Telemetry',
          category: 'DIGITAL LOG',
          location: 'Gallery 1',
          timestamp: '4:00 PM – 4:35 PM',
          summary: 'Docent headset beacon and visitor group log.',
          detail:
            'Nadia Okafor’s wireless tour transmitter stayed active in Gallery 1 with twelve synced headsets from 4:00 PM to 4:35 PM.',
        },
        {
          id: 'e5',
          code: 'FILE 005',
          title: 'Breaker Panel & Gallery 3 Doorway',
          category: 'SURVEILLANCE LOG',
          location: 'East Wing Closet & Gallery 3',
          timestamp: '4:13 PM – 4:18 PM',
          summary: 'Atrium catwalk empty vs breaker closet footage.',
          detail:
            'Atrium cameras show the catwalk completely empty at 4:13 PM. Backup battery CCTV catches Sofia Alvarez flipping Circuit B in the service closet and entering Gallery 3 with a velvet tool pouch.',
        },
        {
          id: 'e6',
          code: 'FILE 006',
          title: 'Green Resin Shavings',
          category: 'FORENSIC REPORT',
          location: 'Lighting Tool Cart',
          timestamp: '4:50 PM',
          summary: 'Resin dust found inside Sofia’s insulated tool pouch.',
          detail:
            'Spectroscopy matches emerald-dyed epoxy shavings inside Sofia Alvarez’s tool pouch to the carved base of the counterfeit resin seal left on the plinth.',
        },
        {
          id: 'e7',
          code: 'FILE 007',
          title: 'Auction Escrow Message',
          category: 'DIGITAL EVIDENCE',
          location: 'Encrypted Phone Backup',
          timestamp: '2:10 PM',
          summary: 'Buyer message agreeing to pay off Sofia’s studio debt.',
          detail:
            'A message sent to Sofia Alvarez at 2:10 PM reads: "Deliver the genuine Ming seal tonight and the $45,000 debt note is wiped clean."',
        },
      ],
      timeline: [
        {
          id: 't1',
          time: '2:10 PM',
          title: 'Escrow Deal Confirmed',
          detail: 'A collector promises to clear Sofia’s $45,000 debt in exchange for the seal.',
          relatedEvidenceIds: ['e7'],
        },
        {
          id: 't2',
          time: '4:13 PM',
          title: 'Catwalk Empty; Breaker Tripped',
          detail: 'Sofia leaves the catwalk and trips East Wing Circuit B.',
          relatedEvidenceIds: ['e1', 'e5'],
        },
        {
          id: 't3',
          time: '4:16 PM',
          title: 'Gallery 3 Entered',
          detail: 'Backup CCTV catches Sofia entering Gallery 3 with a tool pouch.',
          relatedEvidenceIds: ['e5', 'e6'],
        },
      ],
    },
    solution: {
      culpritId: 'sofia-alvarez',
      culpritName: 'Sofia Alvarez',
      requiredEvidenceIds: ['e5', 'e6', 'e7'],
      motive:
        'Facing $45,000 in studio debts, Sofia agreed to steal the genuine Ming jade seal for an illicit buyer.',
      explanation:
        'Files 002, 003, and 004 clear Dr. Lind, Kenji, and Nadia. File 005 contradicts Sofia’s catwalk alibi and catches her tripping Circuit B and entering Gallery 3, File 006 links resin shavings from the counterfeit seal to her tool pouch, and File 007 confirms her payoff deal.',
      evidenceConnections: {
        e1: 'Confirms Circuit B was deliberately tripped at 4:14 PM.',
        e2: 'Clears Dr. Henrik Lind via Reading Room CCTV and archivist.',
        e3: 'Clears Kenji Sato via Loading Dock crew receipts.',
        e4: 'Clears Nadia Okafor via active Gallery 1 tour transmitter.',
        e5: 'Key Proof #1: Disproves Sofia’s catwalk alibi and records her tripping Circuit B and entering Gallery 3.',
        e6: 'Key Proof #2: Matches counterfeit resin dust inside Sofia’s tool pouch to the fake seal.',
        e7: 'Key Proof #3: Exposes the $45,000 debt payoff message motivating the theft.',
      },
    },
  },
];

export const getCaseById = (caseId: string): CaseRecord | undefined => {
  return CASE_CATALOG.find((entry) => entry.publicCase.id === caseId);
};

export const getUtcDateKey = (now: Date = new Date()): string => {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getPreviousUtcDateKey = (dateKey: string): string => {
  const parts = dateKey.split('-').map((n) => Number(n));
  const ms = Date.UTC(
    parts[0] ?? 2026,
    (parts[1] ?? 1) - 1,
    (parts[2] ?? 1) - 1
  );
  return getUtcDateKey(new Date(ms));
};

export const getDailyCaseRecord = (now: Date = new Date()): CaseRecord => {
  const anchorParts = DAILY_ANCHOR_UTC_DATE.split('-').map((n) => Number(n));
  const anchorYear = anchorParts[0] ?? 2026;
  const anchorMonth = (anchorParts[1] ?? 11) - 1;
  const anchorDay = anchorParts[2] ?? 27;

  const anchorMs = Date.UTC(anchorYear, anchorMonth, anchorDay);
  const currentMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const diffDays = Math.floor((currentMs - anchorMs) / 86_400_000);
  const index =
    ((diffDays % CASE_CATALOG.length) + CASE_CATALOG.length) %
    CASE_CATALOG.length;

  const fallback = CASE_CATALOG[0];
  const selected = CASE_CATALOG[index] ?? fallback;
  if (!selected) {
    throw new Error('CASE_CATALOG cannot be empty');
  }
  return selected;
};

export const getCaseSchedule = (): CaseScheduleEntry[] => {
  return CASE_CATALOG.map((entry) => ({
    day: entry.day,
    id: entry.publicCase.id,
    caseNumber: entry.publicCase.caseNumber,
    title: entry.publicCase.title,
    genre: entry.publicCase.genre,
    dateKey: entry.publicCase.dateKey,
  }));
};

export const getDetectiveRank = (totalScore: number): DetectiveRank => {
  if (totalScore >= 5000) return 'Legendary Detective';
  if (totalScore >= 3000) return 'Master Investigator';
  if (totalScore >= 1500) return 'Crime Analyst';
  return 'Junior Detective';
};

export type EvaluatedAccusation = {
  isSuspectCorrect: boolean;
  matchedEvidenceIds: string[];
  wrongEvidenceIds: string[];
  culpritScore: number;
  evidenceScore: number;
  totalScore: number;
  maxScore: number;
  solved: boolean;
  solution: RevealedSolution;
};

export const evaluateAccusation = (
  record: CaseRecord,
  suspectId: string,
  evidenceIds: string[]
): EvaluatedAccusation => {
  const uniqueEvidence = Array.from(new Set(evidenceIds));
  const requiredSet = new Set(record.solution.requiredEvidenceIds);

  const isSuspectCorrect = suspectId === record.solution.culpritId;
  const matchedEvidenceIds = uniqueEvidence.filter((id) => requiredSet.has(id));
  const wrongEvidenceIds = uniqueEvidence.filter((id) => !requiredSet.has(id));

  const culpritScore = isSuspectCorrect ? CULPRIT_POINTS : 0;
  const evidenceScore = matchedEvidenceIds.length * EVIDENCE_POINTS;
  const totalScore = culpritScore + evidenceScore;
  const solved =
    isSuspectCorrect &&
    matchedEvidenceIds.length === record.solution.requiredEvidenceIds.length;

  return {
    isSuspectCorrect,
    matchedEvidenceIds,
    wrongEvidenceIds,
    culpritScore,
    evidenceScore,
    totalScore,
    maxScore: record.publicCase.maxScore,
    solved,
    solution: record.solution,
  };
};

export const createEmptyVerdict = (publicCase: PublicCase): CommunityVerdict => ({
  totalSubmissions: 0,
  solvedCount: 0,
  solveRate: 0,
  suspectBreakdown: publicCase.suspects.map((suspect) => ({
    suspectId: suspect.id,
    name: suspect.name,
    count: 0,
    percentage: 0,
  })),
});

export const createEmptyPlayerStats = (username: string): PlayerStats => ({
  username,
  totalScore: 0,
  casesSolved: 0,
  casesAttempted: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastDailySolvedDate: null,
  rank: 'Junior Detective',
  solvedCaseIds: [],
});

export const buildSubmissionResult = (params: {
  caseId: string;
  isDailyCase: boolean;
  suspectId: string;
  evidenceIds: string[];
  evaluation: EvaluatedAccusation;
  playerStats: PlayerStats;
  verdict: CommunityVerdict;
  leaderboard: LeaderboardEntry[];
}): SubmissionResult => ({
  type: 'case-submit',
  caseId: params.caseId,
  isDailyCase: params.isDailyCase,
  submittedSuspectId: params.suspectId,
  submittedEvidenceIds: params.evidenceIds,
  isSuspectCorrect: params.evaluation.isSuspectCorrect,
  matchedEvidenceIds: params.evaluation.matchedEvidenceIds,
  wrongEvidenceIds: params.evaluation.wrongEvidenceIds,
  culpritScore: params.evaluation.culpritScore,
  evidenceScore: params.evaluation.evidenceScore,
  totalScore: params.evaluation.totalScore,
  maxScore: params.evaluation.maxScore,
  solved: params.evaluation.solved,
  solution: params.evaluation.solution,
  playerStats: params.playerStats,
  verdict: params.verdict,
  leaderboard: params.leaderboard,
});
