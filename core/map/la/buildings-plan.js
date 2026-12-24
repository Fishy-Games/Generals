// How tall each building on LOTS stands and what ground it covers. No drawing here, so orders and pathfinding can use it.
import {OWN_LOTS as LOTS} from './land.js';
export const HOME=3.2,OFFICE=3.8,DECK=3; // metres from floor to floor: homes, shops and offices, parking decks
export const storey=l=>l.kind==='tower'?Math.min(OFFICE,39.5/l.floors):l.kind==='offices'||l.kind==='shops'||l.kind==='strip'?OFFICE:l.kind==='garage'?DECK:l.kind==='warehouse'?5.2:HOME;
// height of the main walls, without tanks and huts on the roof
export const wallTop=l=>({gas:4,warehouse:5.2+(l.floors-1)*1.6,garage:l.floors*DECK,shops:l.floors*OFFICE+.6,strip:4.6,dingbat:2.7+(l.floors-1)*HOME+.4}[l.kind]??l.floors*storey(l));
export const FOOTPRINTS=LOTS.map(l=>({id:l.id,kind:l.kind,x:l.x,z:l.z,wide:l.wide,deep:l.deep,turn:l.turn,state:l.state,height:Math.round(wallTop(l)*(l.state==='ruined'?.45:1)*10)/10}));
