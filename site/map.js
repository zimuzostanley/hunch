// How the subjects are put together: the groups on the Skills page, and what each subject builds on.
/** Each group runs in the order to learn it. A subject whose book isn't in yet is left out by itself. */
export const GROUPS = [
  ['Maths', ['mental', 'words', 'trig', 'algebra', 'linear', 'chance', 'statistics']],
  ['Pure maths', ['proof', 'number-theory', 'abstract-algebra', 'real-analysis', 'topology', 'complex-analysis', 'manifolds', 'zeta']],
  ['Inside the machine', ['bits', 'cpp', 'linking', 'booting', 'languages', 'systems']],
  ['Algorithms and applications', ['algorithms', 'graphs', 'databases', 'networking', 'cryptography', 'signals', 'deep-learning']],
  ['Money and music', ['finance', 'music']],
];
/** What is worth knowing first. Nothing is locked: it is only said at the top of the subject. */
export const AFTER = {
  algebra: ['trig'], chance: ['algebra'], statistics: ['chance'],
  'number-theory': ['proof'], 'abstract-algebra': ['proof'], 'real-analysis': ['proof', 'algebra'], topology: ['real-analysis'], 'complex-analysis': ['real-analysis'], manifolds: ['linear', 'topology'], zeta: ['number-theory', 'complex-analysis'],
  cpp: ['bits'], linking: ['bits', 'cpp'], booting: ['bits'], languages: ['cpp'], systems: ['bits'],
  graphs: ['algorithms'], databases: ['algorithms'], signals: ['algebra', 'linear'], 'deep-learning': ['algebra', 'linear', 'chance'],
};
