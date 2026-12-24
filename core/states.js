// Things that look different as the game goes on: a flag that goes up, crates that get used up. A unit returns
// states: {'Name for the menu': ['names of the parts to hide'], ...}. The first one is how the unit is built
export function showState(u,name){const all=new Set(Object.values(u.states).flat()),hide=u.states[name]||[];for(const n of all)u.root.getObjectByName(n).visible=!hide.includes(n)}
