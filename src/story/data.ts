export type EraId = 'fallout' | 'friendship' | 'covid';

export type MemoryLens = 'friends' | 'rivals';

export type ArtifactClassification = 'unassigned' | 'friendship' | 'conflict';

export type EndingId = 'porch-still-stands' | 'two-brothers-in-static' | 'unclosed-door';

export interface DualMemoryBlock {
  prompt: string;
  friendsVersion: {
    heading: string;
    quote: string;
    reflection: string;
  };
  rivalsVersion: {
    heading: string;
    quote: string;
    reflection: string;
  };
}

export interface ChapterChoice {
  id: string;
  label: string;
  summary: string;
  bondDelta: number;
  clarityDelta: number;
  nextChapterId: string | null;
  consequenceEcho: string;
}

export interface Chapter {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  era: EraId;
  eraLabel: string;
  yearLabel: string;
  location: string;
  videoStartSec: number;
  videoCaption: string;
  openingParagraph: string;
  bodyParagraphs: string[];
  dualMemory: DualMemoryBlock;
  unlockedArtifactId: string;
  marginNoteTitle: string;
  marginNoteBody: string;
  stevenQuote: string;
  choices: ChapterChoice[];
}

export interface MemoryArtifact {
  id: string;
  title: string;
  era: EraId;
  eraLabel: string;
  dateLabel: string;
  objectType: string;
  shortCue: string;
  description: string;
  friendsReading: string;
  conflictReading: string;
  unlockedInChapter: number;
}

export interface LedgerEntry {
  id: string;
  momentTitle: string;
  period: string;
  era: EraId;
  asFriends: string;
  asChildrenFighting: string;
  whatCovidChanged: string;
}

export interface FilmMarker {
  id: string;
  timeSec: number;
  timestampLabel: string;
  title: string;
  description: string;
}

export interface EndingDefinition {
  id: EndingId;
  title: string;
  subtitle: string;
  openingLine: string;
  paragraphs: string[];
  stevenFinalLine: string;
}

export const AWAKENING_VIDEO_SRC = '/assets/aistudio/16612__1__e35fa571.mp4';

export const CHAPTERS: Chapter[] = [
  {
    id: 'ch-1-ceiling',
    index: 1,
    title: 'The Fluorescent Quiet',
    subtitle: 'Waking from the coma with a missing year between two sentences',
    era: 'fallout',
    eraLabel: 'The Awakening',
    yearLabel: 'Present Day · Day 1 Awake',
    location: 'Mercy General, Ward 4B',
    videoStartSec: 0.4,
    videoCaption: 'Fig. 1 — First waking impression: distant spiral light collapsing into memory.',
    openingParagraph:
      'You wake to the dry hum of a hospital vent and the feeling that someone cut three years out of a film reel and taped the loose ends together in the dark. The nurse writes Tuesday on the whiteboard. Your own name comes back in three seconds; Steven Bish’s face comes back in half a second—twin to his sister, smarter than anyone in the family, carrying his mother’s quiet way of splitting fog like a James Webb prism.',
    bodyParagraphs: [
      'The sharpest sentence in your skull is Steven standing near the kitchen doorway, jaw clenched, telling you it is time to leave. Not for an evening. For good. You remember the weight of your duffel bag scraping the baseboard and the cold air hitting your collar as the porch light clicked off.',
      'Yet folded right beside that memory—warm as an old coat—is the sound of Steven laughing so hard he spilled iced coffee on his steering wheel while the two of you sat outside a closed hardware store in October. Somewhere after he told you to leave, you actually became friends.',
    ],
    dualMemory: {
      prompt: 'Focus on the paper cup on the bedside tray. Whose handwriting is on the sleeve?',
      friendsVersion: {
        heading: 'Remembered as Friends',
        quote: '“Brought the dark roast you like. Don’t tell the nurse I left it cold. — S.”',
        reflection:
          'When you tilt toward warmth, the hurried pen strokes look like concern. Someone who drove across town before dawn and left before you woke so he would not overwhelm you.',
      },
      rivalsVersion: {
        heading: 'Remembered as Fighting Like Children',
        quote: '“Left coffee. Try not to start a speech when you wake up. — S.”',
        reflection:
          'When the old defensiveness flares, even a kindness sounds like a dare—two grown men still keeping score over who slammed the door first.',
      },
    },
    unlockedArtifactId: 'art-visitor-sheet',
    marginNoteTitle: 'Neurology Intake Note',
    marginNoteBody:
      'Post-coma retrograde amnesia frequently preserves emotional charge while scrambling chronological order. Patients often remember an argument and a reconciliation without recalling which happened last.',
    stevenQuote: '“You always remember the loudest sentence and forget the three hours after it.”',
    choices: [
      {
        id: 'c1-ask-nurse',
        label: 'Ask when Steven was last in this room',
        summary: 'Anchor yourself in what happened while you were under, before old resentment takes over.',
        bondDelta: 14,
        clarityDelta: 16,
        nextChapterId: 'ch-2-the-door',
        consequenceEcho: 'The nurse tells you Steven sat in the plastic chair every Thursday night.',
      },
      {
        id: 'c1-hold-grudge',
        label: 'Trace the memory of him telling you to leave first',
        summary: 'Refuse to smooth over the hurt until you know why he closed that door.',
        bondDelta: -10,
        clarityDelta: 14,
        nextChapterId: 'ch-2-the-door',
        consequenceEcho: 'You stare at the ceiling tiles until the exact tone of his voice in the hallway returns.',
      },
    ],
  },
  {
    id: 'ch-2-the-door',
    index: 2,
    title: 'The Night He Told You to Leave',
    subtitle: 'Reconstructing the doorway before the silence began',
    era: 'fallout',
    eraLabel: 'The Fallout',
    yearLabel: 'Late Autumn, 2018',
    location: 'Steven’s Duplex, Maple Avenue',
    videoStartSec: 1.8,
    videoCaption: 'Fig. 2 — High-contrast edges of an argument preserved in sudden clarity.',
    openingParagraph:
      'The memory returns in pieces: rain tapping the screen door, two half-packed cardboard boxes near the radiator, and Steven leaning his forehead against the pantry frame like he had been awake for forty hours. You were crashing on his sofa after your apartment lease collapsed, and both of you were pretending twenty-eight and thirty-one did not still feel like twelve and fifteen.',
    bodyParagraphs: [
      'The fight was not even about rent. It started over a borrowed truck bumper, turned into every holiday where one of you had to be the responsible one, and ended with Steven setting your house key on the counter and saying, “You need to leave before we ruin whatever is left of us.”',
      'In the coma fog, you only kept the first four words—You need to leave. The second half of the sentence had fallen into the dark.',
    ],
    dualMemory: {
      prompt: 'Replay the moment the key hit the laminate counter.',
      friendsVersion: {
        heading: 'Remembered as Friends',
        quote: '“I’m telling you to go because I don’t want to hate my brother over a cramped hallway.”',
        reflection:
          'He looked terrified of becoming the kind of brothers who only speak at funerals. Telling you to leave was clumsy, blunt, and strangely protective.',
      },
      rivalsVersion: {
        heading: 'Remembered as Fighting Like Children',
        quote: '“Pack your bag. I’m done cleaning up after you like Mom asked me to.”',
        reflection:
          'You heard the older-brother lecture you had resisted since middle school—the one that always made you bite back harder than you meant to.',
      },
    },
    unlockedArtifactId: 'art-taped-key',
    marginNoteTitle: 'Why the Sentence Split',
    marginNoteBody:
      'Amnesia strips context from turning points. Without the quiet apology that came three months later, a boundary looks indistinguishable from exile.',
    stevenQuote: '“If we’d stayed under one roof one more week, we never would have learned how to talk as adults.”',
    choices: [
      {
        id: 'c2-remember-full',
        label: 'Hold onto the full sentence—he was trying to save the bond',
        summary: 'Acknowledge that living together was suffocating both of you.',
        bondDelta: 18,
        clarityDelta: 18,
        nextChapterId: 'ch-3-porch-chairs',
        consequenceEcho: 'For the first time since waking up, the memory of the doorway loses its sharp metallic edge.',
      },
      {
        id: 'c2-remember-sting',
        label: 'Admit it still stung—protection shouldn’t sound like eviction',
        summary: 'Keep the truth of how small you felt carrying your bag down the steps.',
        bondDelta: -8,
        clarityDelta: 16,
        nextChapterId: 'ch-3-porch-chairs',
        consequenceEcho: 'You remember the rain soaking your sleeves while you waited for a ride at the corner.',
      },
    ],
  },
  {
    id: 'ch-3-porch-chairs',
    index: 3,
    title: 'Two Folding Chairs on the Porch',
    subtitle: 'How two stubborn brothers quietly became actual friends',
    era: 'friendship',
    eraLabel: 'Becoming Friends',
    yearLabel: 'Summer & Fall, 2019',
    location: 'Behind the Tire Shop on 4th Street',
    videoStartSec: 3.4,
    videoCaption: 'Fig. 3 — Warm golden core: the summer when rivalry finally gave way to ease.',
    openingParagraph:
      'Three months after the Maple Avenue night, Steven showed up outside your new studio with a dented toolbox and zero speeches. Neither of you mentioned the doorway. He helped you hang two crooked shelves, ate cold lo mein off paper towels on the floor, and stayed until midnight talking about music you both pretended to outgrow.',
    bodyParagraphs: [
      'That year was the best stretch either of you had since you were kids trading comic books before anyone kept score. Sunday mornings meant two cheap folding chairs on his back porch, arguing about baseball only for sport, sharing real worries about work and money without turning them into verdicts.',
      'You stopped walking into his house braced for judgment. He stopped treating every joke as an attack. For the first time in your lives, if you had not been related, you still would have chosen to sit across from him.',
    ],
    dualMemory: {
      prompt: 'Recall the voicemail Steven left in November 2019 after your flat tire on Route 9.',
      friendsVersion: {
        heading: 'Remembered as Friends',
        quote: '“Stay put, hazard lights on. I’ve got the jack and two burritos. Don’t you dare call a tow.”',
        reflection:
          'No lecture about bald tires. Just your friend showing up in twenty minutes with foil-wrapped food and a terrible playlist.',
      },
      rivalsVersion: {
        heading: 'Remembered as Fighting Like Children',
        quote: '“Told you last month those treads were shot. Put your hazards on—I’m already on the ramp.”',
        reflection:
          'Even when he drove out to rescue you, his first instinct was still to remind you he called it. Old habits die slower than grudges.',
      },
    },
    unlockedArtifactId: 'art-voicemail-2019',
    marginNoteTitle: 'The Unlikely Peace',
    marginNoteBody:
      '2019 stands out in your memory as warm and unguarded—proof that the fallout was not the end of the story, but the clearing before a real friendship took root.',
    stevenQuote: '“Honestly, 2019 was the first year I didn’t feel like I had to win a conversation with you.”',
    choices: [
      {
        id: 'c3-anchor-porch',
        label: 'Anchor on the porch Sundays as the truest version of you two',
        summary: 'Trust the friendship you chose as adults over the roles you inherited as kids.',
        bondDelta: 20,
        clarityDelta: 18,
        nextChapterId: 'ch-4-covid-static',
        consequenceEcho: 'You can almost smell burnt coffee and cut grass over the hospital bleach.',
      },
      {
        id: 'c3-question-fragile',
        label: 'Wonder if the peace only worked when life was easy',
        summary: 'Test whether a year of good weather was enough to survive what came next.',
        bondDelta: -6,
        clarityDelta: 16,
        nextChapterId: 'ch-4-covid-static',
        consequenceEcho: 'A cold draft slips into the memory—calendar pages turning toward March 2020.',
      },
    ],
  },
  {
    id: 'ch-4-covid-static',
    index: 4,
    title: 'March 2020 — The Static Between Doors',
    subtitle: 'How COVID scrambled the signal between friendship and childhood fights',
    era: 'covid',
    eraLabel: 'The COVID Fog',
    yearLabel: 'Spring 2020 – Winter 2021',
    location: 'Six Feet Apart & Blue-Light Screens',
    videoStartSec: 5.0,
    videoCaption: 'Fig. 4 — Branching static: isolation distorting tone, timing, and recollection.',
    openingParagraph:
      'Then COVID arrived and emptied the streets, the porch chairs, and the easy shorthand you had only just learned to trust. Months of talking only through terse text messages and glitching video calls did something cruel to both of you. Without a room to share or a laugh to soften a blunt sentence, every text started reading like 2018 again.',
    bodyParagraphs: [
      'You argued over who was visiting Mom safely, who was panicking too much, who wasn’t taking it seriously enough. One misunderstood text at 11 p.m. spiraled into three weeks of silence. By the second winter of lockdown, exhaustion and isolation had fused your memories together.',
      'Neither of you could tell anymore whether you were the friends who laughed on Route 9 or two kids shouting over a scratched board game in the basement. And when the accident put you in the coma, the hospital left you frozen right inside that fog.',
    ],
    dualMemory: {
      prompt: 'Read the October 2020 text thread about dropping groceries on the porch.',
      friendsVersion: {
        heading: 'Remembered as Friends',
        quote: '“Left soup and oranges by the steps. Wave from the window so I know you’re upright.”',
        reflection:
          'Underneath the pandemic nerves, he was still checking on you every week—the same brother from 2019, just wearing a mask and running on fumes.',
      },
      rivalsVersion: {
        heading: 'Remembered as Fighting Like Children',
        quote: '“I’m not coming inside if you’re still going to that gym. Grab the bag before it freezes.”',
        reflection:
          'Every message sounded like a scolding finger through glass. You fired back like a teenager grounded for nothing, daring him to drive away.',
      },
    },
    unlockedArtifactId: 'art-grocery-receipt',
    marginNoteTitle: 'The COVID Distortion',
    marginNoteBody:
      'Long isolation compresses time and erodes social cues. When two people who recently repaired a rift lose face-to-face warmth, stress pulls them straight back into childhood scripts.',
    stevenQuote: '“Lockdown made us forget we actually liked each other. We just went straight back to being ten years old.”',
    choices: [
      {
        id: 'c4-blame-fog',
        label: 'Recognize that COVID fear hijacked both of your voices',
        summary: 'Separate the panic of lockdown from who Steven really is to you.',
        bondDelta: 18,
        clarityDelta: 18,
        nextChapterId: 'ch-5-childhood-echo',
        consequenceEcho: 'The static clears slightly: the anger belonged to the locked doors, not the whole brotherhood.',
      },
      {
        id: 'c4-blame-pattern',
        label: 'Conclude that COVID only exposed how quickly you revert to kids',
        summary: 'Face the fear that one crisis is all it takes to turn friendship back into bickering.',
        bondDelta: -14,
        clarityDelta: 16,
        nextChapterId: 'ch-5-childhood-echo',
        consequenceEcho: 'Your pulse ticks faster on the monitor as you remember hanging up on him mid-sentence.',
      },
    ],
  },
  {
    id: 'ch-5-childhood-echo',
    index: 5,
    title: 'Fighting Like Children in Grown Voices',
    subtitle: 'Standing at the hinge between the old basement and the hospital room',
    era: 'covid',
    eraLabel: 'The COVID Fog',
    yearLabel: 'The Night Before the Accident',
    location: 'Half-Remembered Voicemail & Corridor',
    videoStartSec: 6.4,
    videoCaption: 'Fig. 5 — Neural pathways reconnecting: two competing memories illuminated at once.',
    openingParagraph:
      'Just before the coma, there was one last phone call. Your mind holds it like a double-exposed photograph: you hear yourselves bickering over something absurdly small—whose turn it was to clear out the garage boxes—trading sharp, petty jabs like boys fighting over the front seat of a sedan.',
    bodyParagraphs: [
      'And then—buried beneath the noise—there was a pause where both of you stopped shouting and realized how ridiculous you sounded. You cannot remember who laughed first, or whether one of you hung up before the laugh landed.',
      'Footsteps slow outside Ward 4B. Someone pauses at the glass, adjusts a jacket sleeve, and knocks twice—softly, the way a friend knocks when he does not want to wake you, and the way a brother knocks when he is afraid he might not be welcome.',
    ],
    dualMemory: {
      prompt: 'Before the door opens, look at how you brace yourself for Steven.',
      friendsVersion: {
        heading: 'Remembered as Friends',
        quote: '“Hey. I didn’t know if you’d remember me as the guy who told you to leave or the guy from the porch.”',
        reflection:
          'You realize he has been carrying the exact same confusion—terrified that COVID and the coma erased the friendship you earned.',
      },
      rivalsVersion: {
        heading: 'Remembered as Fighting Like Children',
        quote: '“Look, before you say anything—I’m not here to argue about last winter.”',
        reflection:
          'Both of you still walk in with your guard raised, ready to defend yourselves from a fight neither of you actually wants anymore.',
      },
    },
    unlockedArtifactId: 'art-board-game',
    marginNoteTitle: 'Double Exposure',
    marginNoteBody:
      'When footsteps arrive in the present, memory stops being archival and becomes a choice: which version of the past do you hand the person walking through the door?',
    stevenQuote: '“We’re both too old to keep forgetting we’re on the same side.”',
    choices: [
      {
        id: 'c5-welcome-friend',
        label: 'Call him in and ask if the two folding chairs are still on his porch',
        summary: 'Lead with the friendship you built, even if half the timeline is still blurry.',
        bondDelta: 22,
        clarityDelta: 16,
        nextChapterId: 'ch-6-door-opens',
        consequenceEcho: 'You sit up against the pillows, letting go of the rehearsed defense.',
      },
      {
        id: 'c5-ask-honestly',
        label: 'Tell him honestly: “My head’s scrambled—are we friends right now, or fighting?”',
        summary: 'Name the coma amnesia and the COVID confusion out loud instead of pretending.',
        bondDelta: 10,
        clarityDelta: 20,
        nextChapterId: 'ch-6-door-opens',
        consequenceEcho: 'The honesty cuts through the room like open air.',
      },
      {
        id: 'c5-guard-up',
        label: 'Ask straight out why he ever told you to leave in the first place',
        summary: 'Demand an answer to the first memory that woke you before offering peace.',
        bondDelta: -18,
        clarityDelta: 14,
        nextChapterId: 'ch-6-door-opens',
        consequenceEcho: 'The room grows quiet as the handle turns.',
      },
    ],
  },
  {
    id: 'ch-6-door-opens',
    index: 6,
    title: 'The Door Opens Again',
    subtitle: 'Steven steps into Ward 4B holding the missing piece of the reel',
    era: 'friendship',
    eraLabel: 'The Present Moment',
    yearLabel: 'Present Day · Evening',
    location: 'Mercy General, Ward 4B',
    videoStartSec: 7.2,
    videoCaption: 'Fig. 6 — Golden filaments converging: present conversation overriding fractured playback.',
    openingParagraph:
      'Steven pushes the door open with his shoulder, carrying a folded paper bag and a worn envelope he has clearly twisted between his fingers in the hallway. He looks older than your 2018 memory and far softer than the sharp voice in your 2020 texts.',
    bodyParagraphs: [
      'He stops beside the bed rail, looking relieved enough to drop his keys. “The doctor said the memory gaps might jump around,” he says quietly. “I kept thinking—what if he wakes up and only remembers Maple Avenue? Or only remembers us snapping at each other during lockdown like two twelve-year-olds?”',
      'He sets the folded envelope on the blanket beside your hand. Inside is the spare key to his porch door—with a fresh strip of masking tape labeled “No speeches this time.”',
    ],
    dualMemory: {
      prompt: 'Look at the taped spare key resting on the hospital blanket.',
      friendsVersion: {
        heading: 'Remembered as Friends',
        quote: '“I told you to leave so we wouldn’t break. Then we became real friends. COVID messed our heads up—don’t let it steal the rest.”',
        reflection:
          'Everything clicks into sequence: the doorway was not hatred, the porch was real, and the lockdown fights were static on a line that still works.',
      },
      rivalsVersion: {
        heading: 'Remembered as Fighting Like Children',
        quote: '“We’re terrible at lockdown and worse at apologizing. Still—I stayed every night you were asleep.”',
        reflection:
          'Even if you still bicker like children sometimes, the guy who refused to leave the waiting room is not your enemy.',
      },
    },
    unlockedArtifactId: 'art-porch-letter',
    marginNoteTitle: 'Final Sequence',
    marginNoteBody:
      'Your final reply combines with your earlier choices and how you classified the artifacts on the Memory Board to shape how this conversation ends.',
    stevenQuote: '“Tell me where we’re starting from. I’ll meet you there.”',
    choices: [
      {
        id: 'c6-take-key',
        label: 'Pick up the key and smile: “We’re friends, Steven. Just terrible at pandemics.”',
        summary: 'Reclaim the brotherhood and leave the COVID fog behind.',
        bondDelta: 24,
        clarityDelta: 16,
        nextChapterId: null,
        consequenceEcho: 'Steven laughs—the exact laugh from the porch—and pulls the chair closer.',
      },
      {
        id: 'c6-slow-rebuild',
        label: 'Leave the key on the tray for now: “Let’s talk without pretending we don’t fight.”',
        summary: 'Choose an honest, unhurried truce over instant nostalgia.',
        bondDelta: 4,
        clarityDelta: 18,
        nextChapterId: null,
        consequenceEcho: 'Steven nods slowly, respects the boundary, and sits down to listen.',
      },
      {
        id: 'c6-need-time',
        label: 'Ask for quiet tonight: “My head still mixes up the fight and the friendship.”',
        summary: 'Give yourself space until the coma amnesia settles.',
        bondDelta: -22,
        clarityDelta: 12,
        nextChapterId: null,
        consequenceEcho: 'Steven touches your shoulder once, leaves his number on the cup, and steps back into the corridor.',
      },
    ],
  },
];

export const ARTIFACTS: MemoryArtifact[] = [
  {
    id: 'art-visitor-sheet',
    title: 'Hospital Visitor Sign-In Slip',
    era: 'fallout',
    eraLabel: 'The Fallout',
    dateLabel: 'Past Three Weeks',
    objectType: 'Carbon-Copy Slip',
    shortCue: 'Steven’s signature appears six times in cramped ink.',
    description:
      'A folded nurse’s station slip tucked beside your discharge folder. Steven signed in late after his shifts—never staying past visiting hours, always bringing dark roast in a paper cup.',
    friendsReading: 'He never stopped showing up, even when you could not hear him.',
    conflictReading: 'He came while you were asleep so neither of you had to risk an awkward conversation.',
    unlockedInChapter: 1,
  },
  {
    id: 'art-taped-key',
    title: 'The Maple Avenue Spare Key',
    era: 'fallout',
    eraLabel: 'The Fallout',
    dateLabel: 'November 2018',
    objectType: 'Brass House Key',
    shortCue: 'The key set down on the counter the night he told you to leave.',
    description:
      'A worn brass Schlage key with a notch filed into the bow. In the coma fog, it felt like a locked door; in full memory, it marks the moment living together ended so brotherhood could survive.',
    friendsReading: 'Drawing a boundary saved you from turning a bad month into a permanent estrangement.',
    conflictReading: 'Being told to pack your bag left a quiet distrust that resurfaced every time he raised his voice.',
    unlockedInChapter: 2,
  },
  {
    id: 'art-voicemail-2019',
    title: 'Saved Voicemail — Route 9',
    era: 'friendship',
    eraLabel: 'Becoming Friends',
    dateLabel: 'November 14, 2019 · 0:38',
    objectType: 'Audio Transcript',
    shortCue: 'Thirty-eight seconds of easy laughter and a promised rescue.',
    description:
      'Recorded on the shoulder of Route 9 during a sleet storm. Steven is half-laughing, half-teasing, already pulling onto the highway with a floor jack and foil-wrapped burritos.',
    friendsReading: 'Unmistakable proof that the two of you crossed from obligation into genuine friendship.',
    conflictReading: 'Even in kindness, the older-brother tease about your tire treads lingered underneath.',
    unlockedInChapter: 3,
  },
  {
    id: 'art-grocery-receipt',
    title: 'Quarantine Porch Receipt',
    era: 'covid',
    eraLabel: 'The COVID Fog',
    dateLabel: 'October 22, 2020',
    objectType: 'Faded Thermal Paper',
    shortCue: 'Soup, Valencia oranges, throat lozenges—left outside a closed door.',
    description:
      'Found folded inside your winter coat pocket. You argued by text the exact same evening over lockdown rules, yet he still drove forty minutes to leave groceries on your stoop.',
    friendsReading: 'Care survived the pandemic even when your text messages sounded sharp and exhausted.',
    conflictReading: 'Standing six feet apart through glass turned caretaking into resentment and childish sniping.',
    unlockedInChapter: 4,
  },
  {
    id: 'art-board-game',
    title: 'Scratched Risk Box Lid',
    era: 'covid',
    eraLabel: 'The COVID Fog',
    dateLabel: 'Childhood / Garage Cleanup',
    objectType: 'Cardboard Keepsake',
    shortCue: 'Tape on three corners; both your initials carved inside the lid.',
    description:
      'The absurd spark of your last pre-coma phone argument. Two adults bickering over clearing out basement boxes—sounding identical to the kids who used to flip the board when losing.',
    friendsReading: 'Only two people who actually still care keep a beaten-up box for twenty years.',
    conflictReading: 'Under stress, you both snap right back into twelve-year-old stubbornness.',
    unlockedInChapter: 5,
  },
  {
    id: 'art-porch-letter',
    title: 'Envelope: “No Speeches This Time”',
    era: 'friendship',
    eraLabel: 'Becoming Friends',
    dateLabel: 'Present Day',
    objectType: 'Handwritten Note & Key',
    shortCue: 'A fresh porch key wrapped in masking tape and a two-line apology.',
    description:
      'Left on your hospital blanket when Steven walks into Ward 4B. It acknowledges Maple Avenue, the good 2019 summer, and the way COVID tangled both of your memories.',
    friendsReading: 'An open invitation back to the porch chairs—no scorekeeping, no masks.',
    conflictReading: 'A fragile truce that will still take honest conversations to keep from slipping.',
    unlockedInChapter: 6,
  },
];

export const LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: 'led-doorway',
    momentTitle: 'The Maple Avenue Doorway (2018)',
    period: 'Autumn 2018',
    era: 'fallout',
    asFriends:
      'Steven saw both of you reaching a breaking point under one small roof and asked you to move out before resentment became permanent.',
    asChildrenFighting:
      'He pulled rank like an older brother kicking you out of his bedroom, and you slammed the screen door instead of listening.',
    whatCovidChanged:
      'After months of isolation, your coma amnesia severed the boundary from the apology—leaving only “leave.”',
  },
  {
    id: 'led-porch',
    momentTitle: 'Sunday Folding Chairs (2019)',
    period: 'Summer 2019',
    era: 'friendship',
    asFriends:
      'Unforced hours talking about music, bad jobs, and real fears—two adults discovering they genuinely liked each other’s company.',
    asChildrenFighting:
      'Old teasing still flickered at the edges whenever either of you felt cornered or judged.',
    whatCovidChanged:
      'When lockdown ended the porch Sundays, the newest, healthiest chapter of your relationship had the fewest years to anchor it.',
  },
  {
    id: 'led-lockdown',
    momentTitle: 'Late-Night Lockdown Texts (2020)',
    period: 'Winter 2020',
    era: 'covid',
    asFriends:
      'Two scared brothers checking in every week with groceries and late-night calls because nobody else felt close.',
    asChildrenFighting:
      'Blue-light arguments over safety rules and missed calls that spiraled into weeks of petty, childish silence.',
    whatCovidChanged:
      'Screen-only contact flattened tone and humor, scrambling whether you were allies or rivals.',
  },
  {
    id: 'led-ward',
    momentTitle: 'Ward 4B Coffee Cups (Present)',
    period: 'Now',
    era: 'friendship',
    asFriends:
      'Steven sat beside your bed every Thursday night waiting for the static in your head to settle.',
    asChildrenFighting:
      'He stood outside the door terrified your first waking words would reopen a 2020 argument.',
    whatCovidChanged:
      'Waking from amnesia forces the question lockdown left hanging: which version of brotherhood do you choose now?',
  },
];

export const FILM_MARKERS: FilmMarker[] = [
  {
    id: 'fm-coma',
    timeSec: 0,
    timestampLabel: '00:00',
    title: 'Deep Coma — Distance Without Sequence',
    description:
      'Wide cosmic stillness before time returns. Events exist without order: the slammed door and the porch laughter orbit the same void.',
  },
  {
    id: 'fm-fracture',
    timeSec: 2.2,
    timestampLabel: '00:02',
    title: 'Approaching the Core — Why He Said Leave',
    description:
      'The spiral tightens as the sharpest memory surfaces first—Steven in the Maple Avenue doorway.',
  },
  {
    id: 'fm-gold',
    timeSec: 4.5,
    timestampLabel: '00:04',
    title: 'Golden Recall — The Summer You Became Friends',
    description:
      'Warm amber light breaks across the center: Route 9, folding chairs, and the ease you earned after the fallout.',
  },
  {
    id: 'fm-filaments',
    timeSec: 6.5,
    timestampLabel: '00:06',
    title: 'Branching Synapses — Untangling the COVID Fog',
    description:
      'Golden neural filaments reach outward, sorting lockdown static from real brotherhood as the hospital door opens.',
  },
];

export interface PhoneTraceStep {
  id: string;
  stepNumber: string;
  timeLabel: string;
  sourceLabel: string;
  title: string;
  detail: string;
  snippet?: string;
}

export const PHONE_TRACE_STEPS: PhoneTraceStep[] = [
  {
    id: 'pt-1-drive',
    stepNumber: '01',
    timeLabel: '02:14 AM · Ward 4B Waiting Room',
    sourceLabel: 'Old External Backup',
    title: 'Steven pulled the damaged 2018–2021 archive',
    detail:
      'While you were still under, Steven worried you would wake up remembering only the night he told you to leave. He brought an old USB backup holding your 2019 porch photos, the Route 9 voicemail, and the galaxy clip you both used to watch.',
  },
  {
    id: 'pt-2-python',
    stepNumber: '02',
    timeLabel: '03:08 AM · Laptop Terminal',
    sourceLabel: 'Python Recovery Script',
    title: 'He ran a quick Python script to merge the broken files',
    detail:
      'Because half the COVID-era message backups had stripped timestamps, Steven wrote a short Python script to stitch the media and text logs back together and push them over local sync—but missing EXIF dates shuffled 2018 fallout texts right next to 2020 arguments.',
    snippet:
      'for item in sorted(archive, key=lambda f: f.fallback_ts):\n    push_to_device(phone_id, item, tag="for_when_he_wakes")',
  },
  {
    id: 'pt-3-sync',
    stepNumber: '03',
    timeLabel: '04:17 AM · Bedside Wi-Fi Sync',
    sourceLabel: 'Hospital Network Auto-Sync',
    title: 'It dropped onto your phone while it sat charging by the bed',
    detail:
      'Your phone was still paired to the shared family cloud folder from 2019. As soon as Steven’s script finished uploading the bundle from the hallway, your phone downloaded the video and messages silently overnight.',
  },
  {
    id: 'pt-4-awake',
    stepNumber: '04',
    timeLabel: '07:40 AM · Present Moment',
    sourceLabel: 'Your Lock Screen',
    title: 'That is why it is sitting in your phone right now',
    detail:
      'Nobody hacked you—Steven tried to hand you proof that you became friends before the coma, and the scrambled COVID backup made the reel look like a riddle between brotherhood and fighting like children.',
  },
];

export const ENDINGS: Record<EndingId, EndingDefinition> = {
  'porch-still-stands': {
    id: 'porch-still-stands',
    title: 'The Porch Still Stands',
    subtitle: 'Friendship Reclaimed Beyond the Fog',
    openingLine:
      'When you curl your fingers around the taped key, the last two fragmented reels finally splice into the right order.',
    paragraphs: [
      'You remember why Steven told you to leave in 2018—and why neither of you hated the other for it. Moving out gave two stubborn brothers enough air to meet again as equals, and the friendship you built on those folding chairs in 2019 was never an illusion.',
      'COVID scrambled the signal and pushed both of you back into snapping like kids across locked doors. Sitting across from him in Ward 4B, laughing at how badly two grown men handled a pandemic, you know which truth belongs to the future.',
    ],
    stevenFinalLine:
      '“Good. Because I never threw those folding chairs out. Soon as they clear you, coffee’s on me—no speeches.”',
  },
  'two-brothers-in-static': {
    id: 'two-brothers-in-static',
    title: 'Two Brothers in the Static',
    subtitle: 'An Honest Truce Between Friendship and Old Habits',
    openingLine:
      'You do not pretend the amnesia suddenly vanished, and Steven does not pretend the lockdown fights were harmless.',
    paragraphs: [
      'Both versions stay on the table: the brother who showed up on Route 9 with burritos, and the brother who can still push every childhood button in ten seconds flat. COVID made it hard to remember which one was in charge, and waking up in a hospital bed only magnified the blur.',
      'Instead of arguing over who was right in 2020, you make a simpler agreement: stop rewinding the damaged tape, keep the porch key within reach, and figure out who you are to each other in real time.',
    ],
    stevenFinalLine:
      '“Deal. If we start sounding like twelve-year-olds again, either of us gets to call time-out.”',
  },
  'unclosed-door': {
    id: 'unclosed-door',
    title: 'The Unclosed Door',
    subtitle: 'Distance Lingers, Yet the Porch Light Stays On',
    openingLine:
      'The memory of being told to leave still sits too close to the surface, tangled with the sharp silence of the COVID years.',
    paragraphs: [
      'You can see the outline of the friendship you once had, like a photograph viewed through frosted glass, but your mind is not ready to trust it without flinching. Steven hears the hesitation in your voice and—for once—does not argue back like a child.',
      'He leaves the taped key beside the water pitcher, writes his number on the coffee sleeve anyway, and lets the door click softly behind him without rushing you. Even in the fog, the door is not locked anymore.',
    ],
    stevenFinalLine:
      '“Take all the time you need to sort the reel out. When you remember we’re friends, I’m ten minutes away.”',
  },
};
