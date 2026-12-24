// Topology, from open sets to homology. One or two files per chapter in topology/; shared helpers in lib.js, spaces.js and table.js.
import a from './topology/c01.js'; import a2 from './topology/c01b.js';
import c02 from './topology/c02.js'; import c03 from './topology/c03.js'; import c04 from './topology/c04.js'; import c05 from './topology/c05.js'; import c06 from './topology/c06.js';
import c07 from './topology/c07.js'; import c08 from './topology/c08.js'; import c09 from './topology/c09.js';
import c10 from './topology/c10.js'; import c11 from './topology/c11.js';
export default { id: 'topology', name: 'Topology', chapters: [
  { n: 1, title: 'Topological spaces', skills: [...a, ...a2] }, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11,
] };
