export type MusicTrack = {
  readonly id: string;
  readonly title: string;
  readonly artist: string;
  readonly src: string;
  readonly mood: string;
};

/**
 * Soft, slow study music. The first track is the default.
 *
 * "Calm Horizon" comes from Pixabay Audio (Pixabay Content License).
 * All other tracks are by Kevin MacLeod (incompetech.com), licensed under
 * Creative Commons Attribution 4.0. See MUSIC_CREDITS below.
 */
export const STUDY_TRACKS: readonly MusicTrack[] = [
  {
    id: "calm-horizon",
    title: "Calm Horizon",
    artist: "Pixabay Audio",
    src: "https://cdn.pixabay.com/audio/2022/08/02/audio_884fe92c21.mp3",
    mood: "Warm & steady",
  },
  {
    id: "touching-story",
    title: "Touching Story",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Touching%20Story.mp3",
    mood: "Very slow piano",
  },
  {
    id: "fresh-air",
    title: "Fresh Air",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Fresh%20Air.mp3",
    mood: "Soft piano",
  },
  {
    id: "silver-blue-light",
    title: "Silver Blue Light",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Silver%20Blue%20Light.mp3",
    mood: "Quiet & airy",
  },
  {
    id: "senbazuru",
    title: "Senbazuru",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Senbazuru.mp3",
    mood: "Warm & gentle",
  },
  {
    id: "prelude-in-c",
    title: "Prelude in C (BWV 846)",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Prelude%20in%20C%20-%20BWV%20846.mp3",
    mood: "Calm piano",
  },
  {
    id: "eastminster",
    title: "Eastminster",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Eastminster.mp3",
    mood: "Rainy calm",
  },
  {
    id: "reminiscing",
    title: "Reminiscing",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Reminiscing.mp3",
    mood: "Simple piano",
  },
  {
    id: "reawakening",
    title: "Reawakening",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Reawakening.mp3",
    mood: "Tender theme",
  },
  {
    id: "swimmey-texture",
    title: "Swimmey Texture",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Swimmey%20Texture.mp3",
    mood: "Deep calm",
  },
  {
    id: "aretes",
    title: "Aretes",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Aretes.mp3",
    mood: "Rich soft piano",
  },
  {
    id: "simple-duet",
    title: "Simple Duet",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Simple%20Duet.mp3",
    mood: "Piano & violin",
  },
  {
    id: "facile",
    title: "Facile",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Facile.mp3",
    mood: "Slow piano",
  },
  {
    id: "morning",
    title: "Morning",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Morning.mp3",
    mood: "Harp & flute",
  },
  {
    id: "water-lily",
    title: "Water Lily",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Water%20Lily.mp3",
    mood: "Simple & elegant",
  },
  {
    id: "avec-soin",
    title: "Avec Soin",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Avec%20Soin.mp3",
    mood: "Easy-going",
  },
  {
    id: "clear-air",
    title: "Clear Air",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Clear%20Air.mp3",
    mood: "Soft guitar",
  },
  {
    id: "numinous-shine",
    title: "Numinous Shine",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Numinous%20Shine.mp3",
    mood: "Light synths",
  },
  {
    id: "deliberate-thought",
    title: "Deliberate Thought",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Deliberate%20Thought.mp3",
    mood: "Calm electronic",
  },
  {
    id: "dream-culture",
    title: "Dream Culture",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Dream%20Culture.mp3",
    mood: "Dreamy piano",
  },
  {
    id: "late-night-radio",
    title: "Late Night Radio",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Late%20Night%20Radio.mp3",
    mood: "Mellow keys",
  },
  {
    id: "thinking-of-you",
    title: "Thinking of You",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Thinking%20of%20You.mp3",
    mood: "Soft keys",
  },
  {
    id: "resignation",
    title: "Resignation",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Resignation.mp3",
    mood: "Quiet piano",
  },
  {
    id: "airship-serenity",
    title: "Airship Serenity",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Airship%20Serenity.mp3",
    mood: "Slow & gentle",
  },
  {
    id: "gymnopedie-1",
    title: "Gymnopédie No. 1",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Gymnopedie%20No%201.mp3",
    mood: "Soft piano",
  },
  {
    id: "two-together",
    title: "Two Together",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Two%20Together.mp3",
    mood: "Soft piano",
  },
  {
    id: "windswept",
    title: "Windswept",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Windswept.mp3",
    mood: "Relaxed guitar",
  },
  {
    id: "heartwarming",
    title: "Heartwarming",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Heartwarming.mp3",
    mood: "Warm piano",
  },
  {
    id: "winter-chimes",
    title: "Winter Chimes",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Winter%20Chimes.mp3",
    mood: "Gentle piano",
  },
  {
    id: "there-is-romance",
    title: "There Is Romance",
    artist: "Kevin MacLeod",
    src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/There%20is%20Romance.mp3",
    mood: "Slow & tender",
  },
] as const;

export const MUSIC_CREDITS = [
  {
    name: "Kevin MacLeod",
    source: "incompetech.com",
    sourceUrl: "https://incompetech.com/music/royalty-free/",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    name: "Pixabay Audio",
    source: "pixabay.com",
    sourceUrl: "https://pixabay.com/music/",
    license: "Pixabay Content License",
    licenseUrl: "https://pixabay.com/service/license-summary/",
  },
] as const;
