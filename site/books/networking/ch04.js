// Chapter 4: what limits a link, which upgrade is worth buying, and which medium suits the job.
import { int, pick, round } from '../kit.js';
import { n, N, F, P, tab, sk } from './lib.js';

const lg = Math.log2, one = (x) => n(x, 1);
const EYE = {
  swing: 'The swing is too small against the noise: add a repeater or use a better cable. A lower symbol rate would not help',
  spread: 'Pulses run into their neighbours: lower the symbol rate or equalise. More transmit power would not help',
  both: 'Both limits are broken: the signal is too weak and too smeared',
  none: 'Neither limit is broken: the fault is somewhere else, such as a bad connector',
};
const MEDIA = { copper: 'Copper twisted pair', mm: 'Multi-mode fibre', sm: 'Single-mode fibre', radio: 'Radio' };
const JOBS = [
  ['copper', (r) => `${pick(r, ['1 Gbps', '100 Mbps', '2.5 Gbps'])} over ${int(r, 2, 90)} m, between two machines in one office, at the lowest cost`, 'Under 100 m with nothing special about the place, copper is the cheapest thing that works.'],
  ['copper', (r) => `${pick(r, ['100 Mbps', '1 Gbps'])} over ${int(r, 10, 95)} m, to a camera that has no power socket near it`, 'Only copper can carry power along with the data, and the run is inside its 100 m reach.'],
  ['radio', (r) => `${pick(r, ['50 Mbps', '200 Mbps'])} over ${int(r, 5, 60)} m, to a handheld scanner that is carried round a warehouse`, 'Something that moves cannot trail a cable. Radio is the only medium that gives mobility.'],
  ['mm', (r) => `${pick(r, ['1 Gbps', '10 Gbps'])} over ${int(r, 20, 90)} m, past welding machines that swamp any electrical cable with interference, at the lowest cost`, 'Light in glass does not pick up electrical interference, and a short run needs only the cheaper multi-mode fibre.'],
  ['mm', (r) => `10 Gbps over ${10 * int(r, 15, 40)} m, between two buildings on one site, at the lowest cost`, 'Copper stops at about 100 m. A few hundred metres is what multi-mode fibre is for, with cheaper light sources than single-mode needs.'],
  ['sm', (r) => `${pick(r, ['10 Gbps', '100 Gbps'])} over ${int(r, 2, 80)} km, between two towns`, 'Only single-mode fibre reaches kilometres: one path for the light, so pulses do not smear.'],
];

export default {
  n: 4,
  film: { 'channel-capacity': '4', 'symbol-rate': '4', 'power-or-bandwidth': '4.1', 'closing-eye': '4.2', 'media-choice': '4.2' },
  more: {
    'channel-capacity': [[1800, 130, (r) => {
      const k = int(r, 5, 14), B = int(r, 2, 60), db = pick(r, [20, 30, 40]), need = 10 * Math.log10(4 ** k - 1), real = Math.floor(lg(Math.sqrt(1 + 10 ** (db / 10))));
      return F(`A design sends ${2 ** k} signal levels through a ${B} kHz channel and claims the Nyquist rate of $2 \\times ${B} \\times ${k} = ${2 * B * k}$ kbit/s. Noise lets a receiver tell apart about $\\sqrt{1 + S/N}$ levels. What signal-to-noise ratio does the design need, to the nearest dB? How many whole bits per symbol can a real line with ${db} dB carry?`, [['Needed', need, 0.6, 'dB'], ['Bits per symbol', real]],
        [`$${2 ** k}$ levels need $\\sqrt{1 + S/N} = 2^{${k}}$, so $S/N = 2^{${2 * k}} - 1$.`, `In decibels that is $10\\log_{10}(2^{${2 * k}}) \\approx ${2 * k} \\times 3.01 = ${round(need, 0)}$ dB. Each bit per symbol costs about 6 dB.`, `The real line has $S/N = ${n(10 ** (db / 10))}$, so about $\\sqrt{${n(1 + 10 ** (db / 10))}} = ${round(Math.sqrt(1 + 10 ** (db / 10)), 1)}$ levels: ${real} whole bits per symbol.`, 'Nyquist says how fast symbols can change. Shannon says how many levels noise leaves you, and that is the bound that bites.']);
    }]],
  },
  skills: [
    sk('power-or-bandwidth', 'More power or more bandwidth',
      [1350, 70, (r) => {
        const k = int(r, 2, 9), B = int(r, 1, 600), u = 'MHz';
        return F(`A ${B} ${u} channel has $S/N = ${2 ** k - 1}$ and runs at the Shannon limit. Upgrade A raises the power until $S/N = ${2 ** (k + 1) - 1}$, about double. Upgrade B doubles the bandwidth and keeps $S/N = ${2 ** k - 1}$. What is the capacity now, after A alone, and after B alone, in Mbps?`, [['Now', B * k], ['After A', B * (k + 1)], ['After B', 2 * B * k]],
          [`$C = B\\log_2(1 + S/N) = ${B} \\times \\log_2 ${2 ** k} = ${B * k}$ Mbps.`, `A: $${B} \\times \\log_2 ${2 ** (k + 1)} = ${B * (k + 1)}$ Mbps. Doubling the power adds one bit per hertz, however strong the signal already is.`, `B: $${2 * B} \\times ${k} = ${2 * B * k}$ Mbps. Capacity is proportional to bandwidth.`, 'Power sits inside the logarithm and bandwidth outside it, which is why engineers reach for spectrum first.']);
      }],
      [1750, 120, (r) => {
        const x = pick(r, [1, 2, 3, 6, 14, 30, 62]), B = int(r, 1, 900), p = B * lg(1 + 2 * x), w = 2 * B * lg(1 + x / 2), now = B * lg(1 + x), band = w > p; if (Math.abs(w - p) < 0.08) return null;
        const say = (who, a, b) => `Doubling the ${who} wins, with ${one(a)} Mbps against ${one(b)}`;
        return P(r, `A radio link uses ${B} MHz and has $S/N = ${x}$, at the Shannon limit. Noise power is proportional to bandwidth, so the same transmitter spread over twice the band has half the $S/N$. Which single upgrade gives more capacity: doubling the transmit power, or doubling the bandwidth?`, band ? say('bandwidth', w, p) : say('power', p, w),
          [band ? say('power', p, w) : say('bandwidth', w, p), say('bandwidth', 2 * now, p), say('power', 2 * now, w), say('power', p, B * lg(1 + x / 2)), say('power', 2 * now, B * lg(1 + x / 2))].filter((s, i, a) => a.indexOf(s) === i),
          [`Now: $${B}\\log_2(1 + ${x}) = ${one(now)}$ Mbps.`, `Double the power: $S/N = ${2 * x}$, so $${B}\\log_2 ${1 + 2 * x} = ${one(p)}$ Mbps.`, `Double the band: twice the hertz but $S/N = ${x / 2}$, so $${2 * B}\\log_2 ${1 + x / 2} = ${one(w)}$ Mbps.`, band ? 'With a strong signal, halving $S/N$ costs only one bit per hertz, and there are twice as many hertz.' : 'With a weak signal, capacity is nearly proportional to $S/N$, so halving it undoes most of the doubling. Power is the better buy.', 'The two are equal at $S/N = 4$.'], { data: { x, B } });
      }],
      [1950, 170, (r) => {
        const a = int(r, 2, 10), B = int(r, 1, 400);
        return N(`A ${B} MHz link runs at the Shannon limit. Noise power is proportional to bandwidth. One upgrade multiplies the transmit power by ${a}. The other doubles the bandwidth with the same transmitter. At what value of $S/N$ (as a plain ratio, before either upgrade) do the two give the same capacity?`, 4 * (a - 1),
          [`Call the ratio $x$. More power gives $B\\log_2(1 + ${a}x)$.`, 'More bandwidth gives $2B\\log_2(1 + x/2)$, because the noise doubles with the band.', `Equal when $(1 + x/2)^2 = 1 + ${a}x$, that is $x + x^2/4 = ${a}x$.`, `So $x = 4(${a} - 1) = ${4 * (a - 1)}$. The bandwidth in the question does not matter.`, 'Below that ratio the link is starved of power and more power wins. Above it, more spectrum wins.']);
      }]),
    sk('closing-eye', 'Why a longer cable fails',
      [1350, 70, (r) => {
        const noise = pick(r, [10, 20, 25, 40, 50]), ratio = pick(r, [2, 2.5, 3, 3.5, 5, 6, 8]), spread = pick(r, [30, 35, 40, 45, 55, 60, 70]), L = [10 * int(r, 2, 4), 10 * int(r, 5, 7), 10 * int(r, 8, 12)], s3 = noise * ratio, weak = ratio < 4, smear = spread > 50;
        const rows = [[L[0], Math.round(s3 * pick(r, [2.6, 3, 3.4])), noise, Math.round(spread * 0.4)], [L[1], Math.round(s3 * pick(r, [1.5, 1.7, 1.9])), noise, Math.round(spread * 0.7)], [L[2], s3, noise, spread]]; if (rows[0][1] < 4.5 * noise || rows[1][1] < 4.2 * noise) return null;
        const right = weak && smear ? EYE.both : weak ? EYE.swing : smear ? EYE.spread : EYE.none;
        return P(r, `A link works at ${L[0]} m and ${L[1]} m of one kind of cable, and gives errors at ${L[2]} m. The receiver reads a bit correctly while the signal swing is at least 4 times the noise and each pulse spreads over less than 50% of a bit time. From the measurements, what is wrong at ${L[2]} m, and what would help?`, right, Object.values(EYE).filter((x) => x !== right),
          [`At ${L[2]} m the swing is ${s3} mV against ${noise} mV of noise: ${ratio} times, ${weak ? 'under the 4 that is needed' : 'which is enough'}.`, `The spread is ${spread}% of a bit time, ${smear ? 'over the 50% allowed, so each pulse runs into the next' : 'which is inside the limit'}.`, weak && !smear ? 'Attenuation closed the eye from top and bottom. The cure is more signal or less loss, not slower signalling.' : smear && !weak ? 'Dispersion closed the eye from the sides. The cure is longer bit times or an equaliser, not more power.' : weak ? 'The eye is closed both ways.' : 'Both margins hold, so the cable length is not the cause.', `${right}.`], { show: tab(['Length (m)', 'Swing (mV)', 'Noise (mV)', 'Spread (%)'], rows) });
      }]),
    sk('media-choice', 'Copper, glass or air',
      [1250, 45, (r) => { const [m, f, why] = pick(r, JOBS); return P(r, `A network for ${int(r, 2, 60)} people needs a link that carries ${f(r)}. Going by reach, interference, cost and what each medium can do, which is the natural choice?`, MEDIA[m], Object.values(MEDIA).filter((x) => x !== MEDIA[m]), ['Copper: cheap, carries power, about 100 m. Multi-mode fibre: hundreds of metres, immune to interference. Single-mode fibre: tens of kilometres. Radio: the only one that moves.', why, `${MEDIA[m]}.`]); }]),
  ],
};
