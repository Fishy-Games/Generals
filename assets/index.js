// Every unit in the game. Add one line per unit; the id must match its folder name and meta.id.
export const UNITS={
  'm1a2-abrams':()=>import('./usa/m1a2-abrams/unit.js'),
  'army-ranger':()=>import('./usa/army-ranger/unit.js'),
  'uh-60-black-hawk':()=>import('./usa/uh-60-black-hawk/unit.js'),
};
