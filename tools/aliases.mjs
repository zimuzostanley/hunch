// Names for the same thing. Text that uses one can be found by the others.
export const ALIASES = [
  ['c++', 'cpp'], ['max', 'maximum'], ['min', 'minimum'], ['quicksort', 'quick sort'], ['mergesort', 'merge sort'], ['heapsort', 'heap sort'], ['softmax', 'soft max'],
  ['SVD', 'singular value decomposition', 'singular values'], ['PCA', 'principal component analysis', 'principal components'], ['GCD', 'HCF', 'greatest common divisor', 'highest common factor'], ['LCM', 'least common multiple', 'lowest common multiple'],
  ['FFT', 'fast fourier transform'], ['DFT', 'discrete fourier transform'], ['STFT', 'short time fourier transform'], ['ODE', 'differential equation'], ['CLT', 'central limit theorem'], ['MLE', 'maximum likelihood'],
  ['TCP', 'transmission control protocol'], ['UDP', 'user datagram protocol'], ['DNS', 'domain name system'], ['NAT', 'network address translation'], ['BGP', 'border gateway protocol'], ['MVCC', 'multiversion concurrency control'], ['WAL', 'write ahead logging', 'write ahead log'],
  ['GOT', 'global offset table'], ['PLT', 'procedure linkage table'], ['RAII', 'resource acquisition is initialisation'], ['SIMD', 'vector instructions'], ['TLB', 'translation lookaside buffer'],
  ['DCF', 'discounted cash flow'], ['NPV', 'net present value'], ['IRR', 'internal rate of return'], ['NI', 'national insurance'], ['FX', 'foreign exchange'],
  ['MST', 'minimum spanning tree'], ['DP', 'dynamic programming'], ['BFS', 'breadth first'], ['DFS', 'depth first'], ['SCC', 'strongly connected components'], ['LCA', 'lowest common ancestor'], ['TSP', 'travelling salesman'],
  ['ECC', 'elliptic curve'], ['ZKP', 'zero knowledge'], ['MAC', 'message authentication code'], ['CRT', 'chinese remainder theorem'], ['PID', 'principal ideal domain'], ['UFD', 'unique factorisation domain'],
  ['PNT', 'prime number theorem'], ['RH', 'riemann hypothesis'], ['IVT', 'intermediate value theorem'], ['MVT', 'mean value theorem'], ['FTC', 'fundamental theorem of calculus'], ['PDE', 'partial differential equation'],
  ['factorise', 'factorize', 'factor'], ['optimisation', 'optimization'], ['normalise', 'normalize'], ['diagonalise', 'diagonalize'], ['minimise', 'minimize'], ['maximise', 'maximize'], ['colour', 'color'], ['neighbour', 'neighbor'], ['centre', 'center'], ['modelling', 'modeling'], ['serialisable', 'serializable'], ['quantisation', 'quantization'], ['generalise', 'generalize'], ['regularisation', 'regularization'],
  ['derivative', 'differentiation'], ['integral', 'integration', 'antiderivative'], ['slope', 'gradient'], ['bell curve', 'normal distribution', 'gaussian distribution'], ['hexadecimal', 'hex'], ['percent', 'percentage'], ['integrate', 'integration'], ['expected value', 'expectation'], ['bootloader', 'boot loader'],
];

// What people call a skill whose own name doesn't say it.
export const KNOWN_AS = {
  'number-theory/coin-amounts': 'Frobenius number, Frobenius coin problem, Chicken McNugget theorem', 'calculus/newton-trouble': 'when Newton diverges',
  door: 'Monty Hall', 'probability-book/switching-doors': 'Monty Hall', 'probability-book/monty-hall': 'Monty Hall', hats: 'derangements', ruin: 'gambler’s ruin', 'probability-book/gamblers-ruin': 'gambler’s ruin',
  slope: 'derivatives', value: 'sin and cos', geo: 'geometric series', series: 'arithmetic series', share: 'stars and bars', test: 'base rates, Bayes, false positives', birthday: 'birthday paradox', 'probability-book/birthday': 'birthday paradox',
  'cpp/unique-owner': 'smart pointers, unique_ptr', 'cpp/shared-count': 'smart pointers, shared_ptr', 'booting/table-walk': 'page table walk', 'booting/gpt-entry': 'GPT partition table', 'booting/level-of': 'exception levels',
  'deep-learning/softmax-by-hand': 'softmax', 'lesson:networking/21': 'three-way TCP handshake', 'lesson:real-analysis/2.6': 'Bolzano-Weierstrass', 'real-analysis/subsequential-limits': 'Bolzano-Weierstrass', 'lesson:topology/4.3': 'the Klein bottle', 'lesson:signals/18': 'aliasing',
  'chapter:abstract-algebra/1': 'group theory', 'chapter:probability-book/8': 'expected value', 'chapter:calculus/10': 'derivatives', 'chapter:music/5': 'time signatures', 'chapter:signals/18': 'sampling rate, aliasing', 'chapter:cryptography/19': 'public key encryption', 'chapter:networking/11': 'IP addresses', 'chapter:networking/12': 'IP addresses',
  'deep-learning/one-step-of-sgd': 'learning rate', 'algorithms/steep-and-flat': 'learning rate', 'real-analysis/lagrange-with-care': 'Lagrange multipliers', 'chapter:mental/2': 'times tables', 'subject:deep-learning': 'neural networks',
  'lesson:booting/2.2': 'bootloader', 'booting/fixed-anchor': 'bootloader', 'lesson:booting/4.2': 'bootloader', 'booting/relocation': 'bootloader',
  'subject:zeta': 'zeta function', 'subject:cpp': 'cpp',
};
