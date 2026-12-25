// The working round of a crane: over to a stop, hook down, wait, hook up, on to the next one. Only numbers, no drawing. The viewer and the battle both use it.
// job: {carry, over, speed:{along,across,hook}, stops:[{along,across,hook,hold}]}. Every lever runs from 0 (parked) to 1. carry: where the hook has to be while the crane travels.
// over: the hook comes down right over the vehicle, so it is only for low ones. speed: how much of the way in a second. hold: seconds at a stop
const HOME={along:0,across:0,hook:0},EPS=1e-4;
// moves the levers in s for dt seconds. busy: false sends the crane home. True while anything moves or is still to come
export function crane(s,dt,job,busy){for(const k in HOME)s[k]??=0;const to=busy?job.stops[s.stop=(s.stop??0)%job.stops.length]:HOME;
  const step=(k,want)=>{const q=dt*job.speed[k],d=want-s[k];s[k]=Math.abs(d)<=q?want:s[k]+Math.sign(d)*q},off=k=>Math.abs(to[k]-s[k])>EPS;
  if(off('along')||off('across')){if(Math.abs(s.hook-job.carry)>EPS)step('hook',job.carry);else{step('along',to.along);step('across',to.across)}return true}
  if(off('hook')){step('hook',to.hook);return true}
  Object.assign(s,{along:to.along,across:to.across,hook:to.hook}); // exactly there, without the last rounding error
  if(!busy){s.stop=s.held=0;return false}s.held=(s.held||0)+dt;if(s.held>=to.hold){s.held=0;s.stop++}return true}
