// quests.js — the story of NORTHLIGHT: quest stages, dialog and objectives.
// One job: everything the player is asked to do, and everything anyone says.

export const QUEST_TITLE = 'Light the Long Night';

export const QUEST_STAGES = [
  { id: 'elder',   label: 'Talk to Elder Maren in Hearthholm' },
  { id: 'crystals',label: 'Gather ember crystals from the ice' },
  { id: 'braziers',label: 'Light the four aurora braziers' },
  { id: 'keeper',  label: 'Visit Keeper Finn at the lighthouse' },
  { id: 'summit',  label: 'Release the sky lanterns at the Summit Shrine' },
  { id: 'done',    label: 'The aurora is home — roam Frostmere freely' },
];

export const DIALOGS = {
  maren: {
    name: 'Elder Maren', role: 'Hearthholm elder',
    lines: [
      'You came over the pass in this dark? Then the Long Night chose well.',
      'Our aurora has thinned to a whisper. The four braziers around the fjord have gone cold.',
      'First, gather six ember crystals — they grow where the ice is oldest: the cave, the lake, the stones.',
      'Then light every brazier. Take my dog team, child. The sled is faster than sorrow.',
    ],
  },
  finn: {
    name: 'Keeper Finn', role: 'lighthouse keeper',
    lines: [
      'Well now. Four braziers burning — I counted the green come back over the water.',
      'The last of it is yours to finish. Take these sky lanterns, folded from sailcloth and wishes.',
      'Climb to the Summit Shrine, north past the frozen waterfall, and let them go all at once.',
      'Mind the ridge wind, musher. And give those dogs a fish from me.',
    ],
  },
  petra: {
    name: 'Petra', role: 'market baker',
    lines: ['Hot cardamom buns! Half price while the aurora is out — full price when it comes back, so hurry.'],
  },
  tomas: {
    name: 'Tomas', role: 'ice fisher',
    lines: ['The lake ice sings at night. Low notes near the fishing huts, high ones by the cracks. Mind the high ones.'],
  },
  sanna: {
    name: 'Sanna', role: 'reindeer herder',
    lines: ['My herd follows the old trail to Reindeer Meadow. If you ring a silver bell, they will look up. Every time.'],
  },
  bram: {
    name: 'Bram', role: 'sauna keeper',
    lines: ['Hot springs first, then roll in the snow. That is the whole religion of Frostmere, friend.'],
  },
  ilse: {
    name: 'Ilse', role: 'windmill warden',
    lines: ['The mill sails only turn when the aurora wind blows. Tonight they are still. Fix that, would you?'],
  },
  oskar: {
    name: 'Oskar', role: 'harbour hand',
    lines: ['Boats are locked in the ice till spring. The sleds rule the fjord now — yours loudest of all.'],
  },
};

// The single current objective: where the gold route leads and what it says.
export function objectiveFor(state) {
  const stage = state.quest;
  if (stage === 0) return { x: 950, y: 1985, text: 'Talk to Elder Maren in Hearthholm' };
  if (stage === 1) {
    const left = state.crystals.filter((c) => !c.taken);
    const near = left.slice().sort((a, b) =>
      Math.hypot(a.x - state.player.x, a.y - state.player.y) -
      Math.hypot(b.x - state.player.x, b.y - state.player.y))[0];
    return { x: near.x, y: near.y, text: `Gather ember crystals (${state.crystalCount}/6)` };
  }
  if (stage === 2) {
    const left = state.braziers.filter((b) => !b.lit);
    const near = left.slice().sort((a, b) =>
      Math.hypot(a.x - state.player.x, a.y - state.player.y) -
      Math.hypot(b.x - state.player.x, b.y - state.player.y))[0];
    return { x: near.x, y: near.y, text: `Light the braziers (${state.litCount}/4): ${near.name.replace(' Brazier', '')}` };
  }
  if (stage === 3) return { x: 4185, y: 2285, text: 'Visit Keeper Finn at the lighthouse' };
  if (stage === 4) return { x: 2300, y: 430, text: 'Release the sky lanterns at the Summit Shrine (hold E)' };
  return { x: state.player.x, y: state.player.y, text: 'Free roam — find the 24 silver bells' };
}

export function stageLabel(state) {
  return QUEST_STAGES[Math.min(state.quest, QUEST_STAGES.length - 1)].label;
}
