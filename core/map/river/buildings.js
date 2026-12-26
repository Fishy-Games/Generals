// The town at the bridge: the town map's buildings, on this map's plots
import {add as build} from '../buildings.js';
import {PLOTS,height} from './land.js';
export const add=ctx=>build({...ctx,later:true,plots:PLOTS.map(p=>({...p,y:height(p.x,p.z)}))});
