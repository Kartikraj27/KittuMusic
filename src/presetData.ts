import { Track, Playlist } from "./types";

// Dynamic high-contrast modern abstract cover art hotlinks
export const PRESET_COVERS = {
  lofi: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&auto=format&fit=crop&q=80",
  synthwave: "https://images.unsplash.com/photo-1515462277126-270d878326e5?w=400&auto=format&fit=crop&q=80",
  acoustic: "https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?w=400&auto=format&fit=crop&q=80",
  club: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&auto=format&fit=crop&q=80",
  deepFocus: "https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?w=400&auto=format&fit=crop&q=80",
  techno: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80",
  discoverWeekly: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80",
  likedSongs: "linear-gradient(135deg, #4433ff 0%, #33eedd 100%)",
  starboy: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&auto=format&fit=crop&q=80",
  industryBaby: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80",
  stay: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&auto=format&fit=crop&q=80",
  badHabits: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&auto=format&fit=crop&q=80",
  categories: {
    pop: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&auto=format&fit=crop&q=80",
    rock: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&auto=format&fit=crop&q=80",
    hiphop: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=400&auto=format&fit=crop&q=80",
    jazz: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&auto=format&fit=crop&q=80",
    indie: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=400&auto=format&fit=crop&q=80",
    electronic: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400&auto=format&fit=crop&q=80",
  }
};

export const PRESET_TRACKS: Track[] = [
  {
    id: "t1",
    title: "Midnight City",
    artist: "M83",
    album: "HURRYING UP",
    duration: "4:03",
    youtubeId: "dX3kSGco040",
    coverUrl: PRESET_COVERS.lofi
  },
  {
    id: "t2",
    title: "Starboy",
    artist: "The Weeknd",
    album: "Starboy",
    duration: "3:50",
    youtubeId: "34Na4j8AVgA",
    coverUrl: PRESET_COVERS.starboy
  },
  {
    id: "t3",
    title: "Midnight City Lights",
    artist: "Neon Dreams",
    album: "Synthwave Horizon",
    duration: "3:14",
    youtubeId: "pmT_HArV_6c",
    coverUrl: PRESET_COVERS.synthwave
  },
  {
    id: "t4",
    title: "Echoes of the Void",
    artist: "The Soundscape Architect",
    album: "Interstellar Space",
    duration: "4:45",
    youtubeId: "9S-69S_D2pM",
    coverUrl: "https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=400&auto=format&fit=crop&q=80"
  },
  {
    id: "t5",
    title: "Cybernetic Rhythm",
    artist: "Circuit Breaker",
    album: "Virtual Grid",
    duration: "3:58",
    youtubeId: "f0mG-l7_Usw",
    coverUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&auto=format&fit=crop&q=80"
  },
  {
    id: "t6",
    title: "Green Horizon",
    artist: "Nature's Pulse",
    album: "Eco Vibes",
    duration: "2:52",
    youtubeId: "5S7-H3v1YI0",
    coverUrl: PRESET_COVERS.deepFocus
  },
  {
    id: "t7",
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    duration: "3:20",
    youtubeId: "fHI8X4OXluQ",
    coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80"
  },
  {
    id: "t8",
    title: "Levitating",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    duration: "3:23",
    youtubeId: "TUVcZfQe-Kw",
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80"
  },
  {
    id: "t9",
    title: "Heat Waves",
    artist: "Glass Animals",
    album: "Dreamland",
    duration: "3:55",
    youtubeId: "mRD0-Gxo3HE",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80"
  },
  {
    id: "t10",
    title: "Industry Baby",
    artist: "Lil Nas X, Jack Harlow",
    album: "Montero",
    duration: "3:32",
    youtubeId: "UTHLKHL_ZHM",
    coverUrl: PRESET_COVERS.industryBaby
  },
  {
    id: "t11",
    title: "Stay",
    artist: "The Kid LAROI, Justin Bieber",
    album: "F*CK LOVE 3",
    duration: "2:21",
    youtubeId: "kTJczUoc26U",
    coverUrl: PRESET_COVERS.stay
  },
  {
    id: "t12",
    title: "Bad Habits",
    artist: "Ed Sheeran",
    album: "Equals",
    duration: "3:51",
    youtubeId: "orJSJGHjBLI",
    coverUrl: PRESET_COVERS.badHabits
  },
  {
    id: "t13",
    title: "Acoustic Morning",
    artist: "Various Artists",
    album: "Acoustic Session",
    duration: "4:12",
    youtubeId: "OkyrIRyrWPE",
    coverUrl: PRESET_COVERS.acoustic
  },
  {
    id: "t14",
    title: "Techno Energy",
    artist: "Editor's Pick",
    album: "Rave Classic",
    duration: "3:43",
    youtubeId: "y6120QOlsfU",
    coverUrl: PRESET_COVERS.techno
  },
  {
    id: "t15",
    title: "Synthwave Soul",
    artist: "Kittu Music",
    album: "Neon Nights",
    duration: "3:40",
    youtubeId: "aI_n4CgN30w",
    coverUrl: PRESET_COVERS.synthwave
  },
  {
    id: "t16",
    title: "Future Bass",
    artist: "Neon Lights",
    album: "Vapor Waves",
    duration: "3:15",
    youtubeId: "V5M2O48Uf9o",
    coverUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80"
  }
];

export const PRESET_PLAYLISTS: Playlist[] = [
  {
    id: "liked",
    name: "Liked Songs",
    description: "Your favorite soundscapes, saved for easy access.",
    coverUrl: PRESET_COVERS.likedSongs,
    createdBy: "Premium Member",
    songCount: 4,
    songs: [
      PRESET_TRACKS[2], // Midnight City Lights
      PRESET_TRACKS[3], // Echoes of the Void
      PRESET_TRACKS[4], // Cybernetic Rhythm
      PRESET_TRACKS[5], // Green Horizon
    ]
  },
  {
    id: "p1",
    name: "Late Night Vibes",
    description: "Soft ambient beats and late night melodies.",
    coverUrl: PRESET_COVERS.lofi,
    createdBy: "Kittu User",
    songCount: 3,
    songs: [
      PRESET_TRACKS[0], // Midnight City
      PRESET_TRACKS[1], // Starboy
      PRESET_TRACKS[6], // Blinding Lights
    ]
  },
  {
    id: "p2",
    name: "Acoustic Morning",
    description: "Start your day with warm acoustic guitars and soft vocal notes.",
    coverUrl: PRESET_COVERS.acoustic,
    createdBy: "Kittu User",
    songCount: 2,
    songs: [
      PRESET_TRACKS[12], // Acoustic Morning
      PRESET_TRACKS[5],  // Green Horizon (Nature's Pulse)
    ]
  },
  {
    id: "p3",
    name: "Techno Energy",
    description: "Pulsing synthesizers and high BPM electronic club hits.",
    coverUrl: PRESET_COVERS.techno,
    createdBy: "Editor's Pick",
    songCount: 3,
    songs: [
      PRESET_TRACKS[13], // Techno Energy
      PRESET_TRACKS[15], // Future Bass
      PRESET_TRACKS[4],  // Cybernetic Rhythm
    ]
  },
  {
    id: "p4",
    name: "Discover Weekly",
    description: "Your custom weekly mixtape of fresh sounds and undiscovered hits.",
    coverUrl: PRESET_COVERS.discoverWeekly,
    createdBy: "Kittu Music",
    songCount: 4,
    songs: [
      PRESET_TRACKS[8],  // Heat Waves
      PRESET_TRACKS[9],  // Industry Baby
      PRESET_TRACKS[10], // Stay
      PRESET_TRACKS[11], // Bad Habits
    ]
  }
];

export const CATEGORIES = [
  { id: "pop", name: "Pop", color: "from-green-500 to-emerald-600", image: PRESET_COVERS.categories.pop, songs: [PRESET_TRACKS[7], PRESET_TRACKS[8], PRESET_TRACKS[10]] },
  { id: "rock", name: "Rock", color: "from-red-500 to-rose-600", image: PRESET_COVERS.categories.rock, songs: [PRESET_TRACKS[11], PRESET_TRACKS[12]] },
  { id: "hiphop", name: "Hip-Hop", color: "from-blue-600 to-indigo-700", image: PRESET_COVERS.categories.hiphop, songs: [PRESET_TRACKS[9], PRESET_TRACKS[1]] },
  { id: "jazz", name: "Jazz", color: "from-amber-500 to-orange-600", image: PRESET_COVERS.categories.jazz, songs: [PRESET_TRACKS[5], PRESET_TRACKS[12]] },
  { id: "indie", name: "Indie", color: "from-teal-500 to-cyan-600", image: PRESET_COVERS.categories.indie, songs: [PRESET_TRACKS[0], PRESET_TRACKS[5]] },
  { id: "electronic", name: "Electronic", color: "from-purple-500 to-pink-600", image: PRESET_COVERS.categories.electronic, songs: [PRESET_TRACKS[2], PRESET_TRACKS[3], PRESET_TRACKS[4], PRESET_TRACKS[13], PRESET_TRACKS[14], PRESET_TRACKS[15]] }
];
