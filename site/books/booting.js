// How a machine boots: from the first instruction after reset to the hand-offs between firmware, kernel and cores. One file per chapter in booting/.
import c1 from './booting/c1.js';
import c2 from './booting/c2.js';
import c3 from './booting/c3.js';
import c4 from './booting/c4.js';
import c5 from './booting/c5.js';
import c6 from './booting/c6.js';
import c7 from './booting/c7.js';
export default { id: 'booting', name: 'How a machine boots', chapters: [c1, c2, c3, c4, c5, c6, c7] };
