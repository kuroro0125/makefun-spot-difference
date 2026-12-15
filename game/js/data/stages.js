// stages.js — the 14 gallery stages in three chapters, rising in density and differences.
export const STAGES = [
  { id: 'stage-1',  n: 1,  themeId: 'dawn-park',       title: 'First Light',        diffs: 3, density: 16, timeSec: 90,  hints: 3, brief: 'Three small lies in the morning park. Warm up your eyes.' },
  { id: 'stage-2',  n: 2,  themeId: 'kitchen-morning', title: 'Tea and Toast',      diffs: 3, density: 18, timeSec: 90,  hints: 3, brief: 'The kettle swears nothing has moved. Check anyway.' },
  { id: 'stage-3',  n: 3,  themeId: 'beach-day',       title: 'Umbrella Row',       diffs: 4, density: 20, timeSec: 100, hints: 3, brief: 'Sand, sails, and four things that were not there before.' },
  { id: 'stage-4',  n: 4,  themeId: 'rose-garden',     title: 'Among the Roses',    diffs: 4, density: 21, timeSec: 100, hints: 3, brief: 'The snails are judging. Do not embarrass yourself.' },
  { id: 'stage-5',  n: 5,  themeId: 'harbor-noon',     title: 'Harbor Inspection',  diffs: 5, density: 22, timeSec: 110, hints: 3, brief: 'Five discrepancies among the masts and buoys.' },
  { id: 'stage-6',  n: 6,  themeId: 'festival-night',  title: 'Lantern Festival',   diffs: 5, density: 24, timeSec: 110, hints: 2, brief: 'Lantern light hides as much as it reveals.' },
  { id: 'stage-7',  n: 7,  themeId: 'pine-forest',     title: 'Deep Shade',         diffs: 5, density: 25, timeSec: 115, hints: 2, brief: 'The pines whisper. Five of their whispers are wrong.' },
  { id: 'stage-8',  n: 8,  themeId: 'rainy-city',      title: 'Puddle City',        diffs: 6, density: 26, timeSec: 120, hints: 2, brief: 'Bright umbrellas, grey streets, six quiet changes.' },
  { id: 'stage-9',  n: 9,  themeId: 'desert-oasis',    title: 'The Blue Eye',       diffs: 6, density: 27, timeSec: 120, hints: 2, brief: 'Heat shimmer is no excuse. Six differences wait.' },
  { id: 'stage-10', n: 10, themeId: 'station-dusk',    title: 'Last Train',         diffs: 6, density: 28, timeSec: 125, hints: 2, brief: 'Catch every change before the last train leaves.' },
  { id: 'stage-11', n: 11, themeId: 'snow-village',    title: 'Under the Blanket',  diffs: 7, density: 30, timeSec: 130, hints: 2, brief: 'White on white is hard. Vivid on white is your friend.' },
  { id: 'stage-12', n: 12, themeId: 'night-market',    title: 'Cinnamon Alley',     diffs: 7, density: 31, timeSec: 135, hints: 2, brief: 'Steam and string lights; seven stalls have shifted.' },
  { id: 'stage-13', n: 13, themeId: 'autumn-hill',     title: 'Maple Summit',       diffs: 7, density: 32, timeSec: 140, hints: 2, brief: 'Every warm colour at once, and seven of them lying.' },
  { id: 'stage-14', n: 14, themeId: 'star-observatory', title: 'The Master Twin',   diffs: 8, density: 34, timeSec: 150, hints: 2, brief: 'The final pair. Eight differences under the Milky Way.' },
];
export const STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s]));
export const CHAPTERS = [
  { name: 'Chapter I — The Apprentice Wing', stageNs: [1, 2, 3, 4, 5] },
  { name: 'Chapter II — The Lantern Wing', stageNs: [6, 7, 8, 9, 10] },
  { name: 'Chapter III — The Master Wing', stageNs: [11, 12, 13, 14] },
];
