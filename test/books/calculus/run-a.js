// Chapters 1 to 9.
import { suite } from './kit.js'; import v1 from './v1.js'; import deep from './deep.js';
suite({ ...v1, ...deep }, 1, 9);
