import {add as muster} from '../la/units.js';
import {army} from './forces.js';
export const add=ctx=>muster({...ctx,army});
