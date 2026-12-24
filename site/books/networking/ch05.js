// Chapter 5: what each kind of redundancy buys, and what it cannot catch.
import { int, pick, round } from '../kit.js';
import { n, N, F, P, X, hex, bin, sk } from './lib.js';

const CODES = [['Manchester', 1, 2], ['4B/5B', 4, 5], ['8B/10B', 8, 10], ['64B/66B', 64, 66]];
const ALWAYS = 'Always', NEVER = 'Never', MOST = 'Nearly always, but it is not guaranteed', HALF = 'About half the time';
const stuff = (bits) => { let run = 0, out = ''; for (const b of bits) { out += b; run = b === '1' ? run + 1 : 0; if (run === 5) { out += '0'; run = 0; } } return out; };

export default {
  n: 5,
  film: { crc: '5.2', 'internet-checksum': '5.2', stuffing: '5.1', hamming: '5', 'line-codes': '5.1', 'what-checks-catch': '5.2', 'resend-or-repair': '5' },
  more: {
    stuffing: [[1700, 120, (r) => {
      let data = ''; const len = int(r, 22, 30); while (data.length < len) data += r() < 0.45 ? '1'.repeat(int(r, 4, 8)) : pick(r, ['0', '0', '10', '00', '110']); data = `0${data.slice(0, len)}0`;
      const sent = stuff(data), extra = sent.length - data.length, wire = `01111110${sent}01111110`; if (!extra || wire.length > 60) return null;
      return F('A receiver using HDLC bit stuffing sees this run of bits, which holds exactly one frame between two flags (01111110). How many stuffed zeros does it remove, and how many data bits does the frame carry?', [['Stuffed zeros', extra], ['Data bits', data.length]],
        ['The first and last eight bits are the flags. Everything between them is stuffed data.', 'Scan the middle. After five 1s in a row the next bit is a stuffed 0: remove it and start counting again.', `That happens ${extra} time${extra > 1 ? 's' : ''}. The middle is ${sent.length} bits, so $${sent.length} - ${extra} = ${data.length}$ data bits.`, 'Six 1s in a row can therefore only ever be a flag.'], { show: { code: wire.match(/.{1,30}/g).join('\n') } });
    }]],
    hamming: [[1850, 110, (r) => {
      const k = int(r, 5, 9000); let c = 1; while (2 ** c < k + c + 1) c++;
      return F(`A code must correct any single flipped bit in a block of ${n(k)} data bits. The pattern of failed checks has to name the flipped position, or say that nothing flipped. What is the smallest number of check bits? What percentage of the block is then data (1 decimal place)?`, [['Check bits', c], ['Data share', (100 * k) / (k + c), 0.06, '%']],
        [`With $c$ check bits the block is $${k} + c$ bits long, and a flip can be in any of them, check bits included.`, `The $2^c$ patterns of pass and fail must cover $${k} + c$ positions and one more for no error: $2^c \\ge ${k} + c + 1$.`, `$c = ${c - 1}$ gives $${2 ** (c - 1)}$, short of $${k + c}$. $c = ${c}$ gives $${n(2 ** c)} \\ge ${n(k + c + 1)}$.`, `Data share: $${k} / ${k + c} = ${round((100 * k) / (k + c), 1)}\\%$. Long blocks are corrected almost for nothing, as long as errors come one at a time.`]);
    }]],
  },
  skills: [
    sk('line-codes', 'Clocks and line codes',
      [1250, 50, (r) => {
        const [name, k, m] = pick(r, CODES), R = 32 * int(r, 1, 1500), baud = (R * m) / k;
        return F(`A link carries ${n(R)} Mbps of data using ${name} coding, which puts ${m} signal elements on the wire for every ${k} data bit${k > 1 ? 's' : ''}. What is the signalling rate on the wire, in Mbaud? What is the overhead, as a percentage of the data (to the nearest 0.1)?`, [['Rate', baud, 0, 'Mbaud'], ['Overhead', (100 * (m - k)) / k, 0.06, '%']],
          [`Rate: $${R} \\times ${m}/${k} = ${n(baud)}$ Mbaud.`, `Overhead: ${m - k} extra for every ${k}, which is $${round((100 * (m - k)) / k, 1)}\\%$.`, name === 'Manchester' ? 'Manchester buys an edge in every bit by doubling the rate, which is why faster links moved to block codes.' : 'A block code only forbids the long runs with no edge, so it pays far less than Manchester for clock recovery.']);
      }],
      [1400, 70, (r) => {
        const t = pick(r, [10, 20, 25, 40, 50, 100, 125, 200, 250, 400, 500, 625, 1000, 1250, 2000, 2500]), gap = int(r, 3, 200), drift = (gap * 2 * t) / 1e4;
        return F(`Two clocks are each accurate to ${n(t)} parts per million, so they can differ by ${n(2 * t)}. The receiver corrects its timing at every edge. With no edges, after how many bit times has its sampling point slipped half a bit? If the code guarantees an edge at least every ${gap} bits, what is the worst slip, as a percentage of a bit?`, [['Bits', 250000 / t], ['Worst slip', drift, drift < 0.1 ? 0.0006 : 0.006, '%']],
          [`Each bit time the two clocks move apart by $${2 * t}/10^6$ of a bit.`, `Half a bit takes $0.5 \\times 10^6 / ${2 * t} = ${n(250000 / t)}$ bit times. After that the receiver is sampling in the wrong bit.`, `Over ${gap} bits: $${gap} \\times ${2 * t}/10^6 = ${drift}\\%$ of a bit.`, 'A line code does not need an edge in every bit. It only needs to rule out very long runs.']);
      }],
      [1550, 90, (r) => {
        const w = int(r, 0x100, 0xfffe), b = bin(w, 16), diff = [...b].slice(1).filter((c, i) => c !== b[i]).length;
        return F(`The 16 bits 0x${hex(w)} are sent first as NRZ (a level per bit) and then as Manchester (an edge in the middle of every bit, up for 1 and down for 0). Count the signal transitions inside the 16 bit times in each case. Ignore the two ends.`, [['NRZ', diff], ['Manchester', 16 + 15 - diff]],
          [`In binary: ${b.match(/..../g).join(' ')}.`, `NRZ changes level only between two neighbours that differ: ${diff} of the 15 boundaries.`, 'Manchester has 16 mid-bit edges whatever the data.', `Between two equal neighbours it also has to get back to its starting level, an extra edge at the boundary: $15 - ${diff} = ${15 - diff}$ of those.`, `$16 + ${15 - diff} = ${31 - diff}$. The two counts always add up to 31.`]);
      }]),
    sk('what-checks-catch', 'What each check can catch',
      [1500, 60, (r) => {
        const len = int(r, 40, 1500), crc = pick(r, [8, 16, 32]), odd = 2 * int(r, 0, 3) + 1, even = 2 * int(r, 1, 4), wa = hex(int(r, 0x1000, 0xffff)), wb = hex(int(r, 0x1000, 0xffff)), short = int(r, 2, crc), long = crc + int(r, 2, 40), d = int(r, 3, 9), e = int(r, 1, d - 1), delta = int(r, 1, 200);
        const [check, damage, right, why] = pick(r, [
          ['one even-parity bit', `${odd === 1 ? 'one bit is' : `${odd} bits are`} flipped`, ALWAYS, `An odd number of flips changes the count of 1s from even to odd.`],
          ['one even-parity bit', `${even} bits are flipped`, NEVER, 'An even number of flips leaves the count of 1s even, so the parity still agrees.'],
          ['one even-parity bit', `a burst of noise replaces ${int(r, 4, 60)} bits in a row with random bits`, HALF, 'A random run has an even number of 1s half the time and an odd number the other half. So the count of 1s changes parity with chance one half.'],
          ['the 16-bit Internet checksum', `the words 0x${wa} and 0x${wb} arrive in each other's places`, NEVER, 'Addition does not care about order, so the sum is unchanged.'],
          ['the 16-bit Internet checksum', `a single bit of the word 0x${wa} is flipped`, ALWAYS, 'One flipped bit changes one word by a power of two, and the sum changes with it.'],
          ['the 16-bit Internet checksum', `faulty memory adds ${delta} to one data word and takes ${delta} from another, with no carry or borrow out of either word`, NEVER, 'The two changes cancel in the sum.'],
          [`a ${crc}-bit CRC`, `a burst of noise damages bits within a span of ${short}`, ALWAYS, `The burst is a polynomial of degree under ${crc} times a power of $x$. A generator of degree ${crc} cannot divide it.`],
          [`a ${crc}-bit CRC`, `a burst of noise scrambles a span of ${long} bits at random`, MOST, `Bursts longer than the CRC slip through only when they happen to be a multiple of the generator: about 1 in $2^{${crc}}$.`],
          [`a ${crc}-bit CRC`, 'someone on the path changes the payload and fixes up the check field to suit', NEVER, 'Anyone can compute a CRC. It guards against accident, not against a person.'],
          [`a code whose codewords differ in at least ${d} places`, `${e} bit${e > 1 ? 's are' : ' is'} flipped`, ALWAYS, `Fewer than ${d} flips cannot turn one codeword into another.`],
        ]);
        return P(r, `A ${n(len)}-byte frame is protected by ${check}. On the way, ${damage}. How often does the receiver's check notice?`, right, [ALWAYS, NEVER, MOST, HALF].filter((x) => x !== right), [why, `${right}.`]);
      }],
      [1800, 130, (r) => {
        const c = pick(r, [4, 8, 12, 16, 24, 32]), b = int(r, 2, c), i = int(r, 0, 200);
        const lines = ['The sender chooses the check bits so that the whole frame $T(x)$ divides exactly by the generator $G(x)$.', 'The receiver holds $T(x) + E(x)$. Since $T$ leaves no remainder, the remainder it computes is that of the error $E(x)$ alone.', `A burst spanning ${b} bits that ends ${i} bits before the end of the frame is $E(x) = x^{${i}} B(x)$, where $B$ has degree ${b - 1} and a constant term of 1.`, `$G$ has degree ${c} and a constant term of 1, so $G$ and $x^{${i}}$ share no factor. $G$ divides $E$ only if it divides $B$.`, `$B$ is not zero and has degree ${b - 1}, less than ${c}, so $G$ cannot divide it. The remainder is not zero and the burst is caught.`];
        return X(r, `A CRC with ${c} check bits catches every burst that spans ${b} bits.`, lines, [
          { at: 1, line: 'The receiver holds $T(x) + E(x)$. The remainder it computes depends on both the frame $T$ and the error $E$.', why: 'Remainders add, and $T$ leaves none. Whether an error is caught depends only on the error, never on the data.' },
          { at: 2, line: `A burst spanning ${b} bits that ends ${i} bits before the end of the frame is $E(x) = x^{${i}} B(x)$, where $B$ has degree ${b} and a constant term of 1.`, why: `A span of ${b} bits runs from $x^{${b - 1}}$ down to $x^0$, so the degree is ${b - 1}.` },
          { at: 3, line: `$G$ has degree ${c}, so $G$ and $x^{${i}}$ share no factor. $G$ divides $E$ only if it divides $B$.`, why: 'The degree is not the reason. $G$ shares no factor with a power of $x$ because its constant term is 1.' },
          { at: 4, line: `$B$ is not zero and has degree ${b - 1}, less than ${c}, so $G$ divides it only when $B$ is a multiple of $G$, which is rare. The burst is nearly always caught.`, why: 'A polynomial that is not zero has no multiple of lower degree than itself. Never, not rarely.' },
        ], ['Division over bits has carries, so remainders do not add.', 'The burst must begin at the start of the frame for the argument to work.'], [`The argument needs the burst to be shorter than the generator: ${b} bits against ${c + 1}.`, `A burst of exactly ${c + 1} bits can be $G$ itself, and that one is missed.`], { data: { c, b } });
      }]),
    sk('resend-or-repair', 'Resend or repair',
      [1600, 90, (r) => {
        const d = pick(r, [int(r, 1, 9), 10 * int(r, 1, 30), 1000 * int(r, 1, 800)]), p = pick(r, [0.1, 0.5, 1, 2, 5, 10, 20]), f = pick(r, [3, 7, 12, 25, 33]), dead = pick(r, [2, 4, 5]) * d;
        const late = dead < 3 * d, right = late ? 'Repair: a resend cannot arrive in time' : p < f ? `Resend: it is in time and wastes ${p}% against ${f}%` : `Repair: a resend is in time but wastes ${p}% against ${f}%`;
        return P(r, `A link has a one-way delay of ${n(d)} ms and loses ${p}% of frames to errors. Resending costs one more copy of each lost frame. Repair codes would fix those errors but add ${f}% to every frame. Data is useless unless it arrives within ${n(dead)} ms of first being sent. Ignore timers and processing. Which design is better?`, right,
          ['Repair: a resend cannot arrive in time', `Resend: it is in time and wastes ${p}% against ${f}%`, `Repair: a resend is in time but wastes ${p}% against ${f}%`, 'Either: the two waste the same and both are in time'].filter((x) => x !== right),
          [`A resend needs three crossings: the frame, the bad news coming back, and the second copy. That is $3 \\times ${d} = ${n(3 * d)}$ ms.`, late ? `The limit is ${n(dead)} ms, so a resent frame is always too late. Only repair at the receiver works.` : `That is inside the ${n(dead)} ms allowed, so the choice is about waste.`, ...(late ? [] : [`Resending wastes about ${p}% of the link. Repair bits take ${f}% every time, whether or not anything went wrong.`]), `${right}.`]);
      }],
      [2050, 200, (r) => {
        const h = int(r, 20, 800), em = pick(r, [1, 2, 3, 5]), ex = pick(r, [4, 5, 6, 7]), e = em / 10 ** ex, q = -Math.log(1 - e), L = (-h + Math.sqrt(h * h + (4 * h) / q)) / 2;
        return N(`A frame has ${h} bits of header on top of $L$ data bits. Each bit is flipped independently with probability $e = ${em} \\times 10^{-${ex}}$, and a frame with any flipped bit is sent again. Which $L$, to the nearest bit, sends the most data per bit on the wire? Anything within 3% counts.`, L,
          [`A frame gets through with probability $(1-e)^{L+${h}}$, and then only $L/(L+${h})$ of it is data. Maximise the product.`, `Take logs and differentiate: $\\frac{1}{L} - \\frac{1}{L+${h}} = -\\ln(1-e) \\approx e$.`, `So $L(L + ${h}) = ${h}/e$.`, `Solve the quadratic: $L = \\sqrt{${h}^2/4 + ${h}/e} - ${h}/2 \\approx ${n(Math.round(L))}$. The short form $\\sqrt{${h}/e} = ${n(Math.round(Math.sqrt(h / e)))}$ is close only when errors are very rare.`, 'The best frame grows only as the square root of the header and of one over the error rate. Noisy radio links use short frames for this reason.'], { near: 0.03 * L });
      }]),
  ],
};
