// Skills added after a reader compared the book with its source, section by section and exercise by exercise.
import { int, pick, P, X, gb, round, num, nums, table, pickOf, fixed, zc, WHAT } from './kit.js';

const RATES = [['runs of a test', 'failed'], ['emails', 'bounced'], ['parcels', 'arrived late'], ['patients', 'recovered'], ['uploads', 'timed out'], ['visitors', 'signed up'], ['seeds', 'germinated'], ['calls', 'were dropped']];
const BIAS = ['Selection bias', 'Nonresponse bias', 'Survivorship bias', 'Response bias'];
const BWHY = ['The way units enter the sample is tied to what is being measured, so some answers are over-represented before anyone is asked.', 'The right people were asked, but those who answered differ from those who did not.', 'Units that failed or left cannot be measured any more, and the ones that remain look better than the whole group did.', 'The right people answered, but the answers themselves are off: wording, embarrassment or a poor memory moved them.'];
const CASES = [
  [(n, k) => `A gym surveys ${n} of its members to learn how much the town's adults exercise`, (n, k) => `${n} people reading a cycling site are asked how often the public should cycle to work`, (n, k) => `A city estimates commuting time from ${n} people found in their offices at ${k % 3 + 7} a.m.`, (n, k) => `A town's taste in music is judged from ${n} people aged ${k} and over leaving a rock concert`],
  [(n, k) => `${n} customers drawn at random are sent a survey. ${k}% reply, and most of those are delighted`, (n, k) => `A random sample of ${n} households is telephoned in the afternoon. Only ${k}% pick up, mostly retired people`, (n, k) => `${n} staff drawn from the payroll get a form about workload. The busiest leave it unanswered, and ${k}% come back`, (n, k) => `All ${n} former pupils are written to about their income. ${k}% write back, and few of them are poor`],
  [(n, k) => `The habits of ${n} firms that have lasted ${k} years are listed as the secret of lasting`, (n, k) => `Reliability is judged from ${n} machines still running after ${k} years`, (n, k) => `Fund returns over ${k} years are averaged over the ${n} funds that still exist`, (n, k) => `Old houses are said to be better built, going by the ${n} standing after ${k + 60} years`],
  [(n, k) => `${n} adults drawn at random are asked by an interviewer how much they drink, and all of them answer`, (n, k) => `${n} users drawn at random are asked, "Don't you agree the new design is cleaner?" All of them reply`, (n, k) => `${n} randomly chosen people all answer how many hours they watched television ${k} days ago`, (n, k) => `${n} randomly chosen adults all say whether they voted ${k % 5 + 1} years ago. More say yes than the records show`],
];
const FIX = [['Draw at random from a list of the whole population', 'Send the same form to more people from the same place', 'Reword the question more neutrally', 'Chase the people who did not reply'], ['Chase those who did not reply, and report the response rate', 'Draw a larger random sample and send it the same form in the same way', 'Reword the question more neutrally', 'Weight every reply equally'], ['Start from everyone who was there at the beginning, gone or not', 'Study many more of those still there, over a longer time than before', 'Chase the people who did not reply', 'Ask those still there more careful questions'], ['Use neutral wording, or a record of what people did', 'Ask many more people the same question in the same words', 'Chase the people who did not reply', 'Draw the sample from a better list']];
const CONF = [
  { c: 'People who carry lighters have more lung cancer', yes: 'Lighter', no: 'No lighter', z: 'Smoking', lv: ['Smokers', 'Non-smokers'], w: 'Sex', wl: ['Men', 'Women'], how: 'smokers carry lighters, and smoking causes the cancer', x: 'a lighter', out: 'got lung cancer', by: 'person' },
  { c: 'Fires attended by more engines do more damage', yes: 'Many engines', no: 'Few engines', z: 'Size of the fire', lv: ['Large fires', 'Small fires'], w: 'Day', wl: ['Weekends', 'Weekdays'], how: 'large fires call out more engines and do more damage', x: 'extra engines', out: 'ended in heavy damage', by: 'fire' },
  { c: 'Children with bigger feet read better', yes: 'Big feet', no: 'Small feet', z: 'Age', lv: ['Ages 9 to 11', 'Ages 6 to 8'], w: 'Sex', wl: ['Girls', 'Boys'], how: 'older children have bigger feet and more years of reading', out: 'read fluently' },
  { c: 'On days with high ice cream sales, more people drown', yes: 'High sales', no: 'Low sales', z: 'Weather', lv: ['Hot days', 'Cool days'], w: 'Day', wl: ['Weekends', 'Weekdays'], how: 'heat sells ice cream and fills the beaches', x: 'an ice cream sale', out: 'saw a drowning', by: 'day' },
  { c: 'Users with dark mode on stay subscribed longer', yes: 'Dark mode', no: 'Light mode', z: 'Earlier use', lv: ['Heavy users', 'Light users'], w: 'Phone', wl: ['iPhone', 'Android'], how: 'heavy users find the setting, and heavy users stay', x: 'dark mode', out: 'stayed a year', by: 'user' },
  { c: 'Patients given the new drug die more often', yes: 'New drug', no: 'Old drug', z: 'State on arrival', lv: ['Severely ill', 'Mildly ill'], w: 'Sex', wl: ['Men', 'Women'], how: 'doctors give it to the most ill, and the most ill die more', x: 'the new drug', out: 'died within a year', by: 'patient' },
  { c: 'Students with tutors fail more often', yes: 'Tutor', no: 'No tutor', z: 'Marks last year', lv: ['Low marks', 'High marks'], w: 'Sex', wl: ['Boys', 'Girls'], how: 'those in trouble hire tutors, and trouble lowers marks', x: 'a tutor', out: 'failed', by: 'student' },
  { c: 'Streets with extra patrols have more burglaries', yes: 'Patrolled', no: 'Not patrolled', z: 'Burglaries the year before', lv: ['Many before', 'Few before'], w: 'Side of the river', wl: ['North', 'South'], how: 'patrols are sent where burglaries are common, and they tend to stay common there', x: 'extra patrols', out: 'had a burglary', by: 'street' },
];

export const extra = {
  5: [
    { id: 'name-the-bias', name: 'Naming the bias, and the cure', lesson: '5.5', rungs: [
      [1150, 45, (r) => { const k = int(r, 0, 3), n = int(r, 4, 90) * 10, d = int(r, 11, 45); return pickOf(r, `${pick(r, CASES[k])(n, d)}. Which name fits the main worry most exactly?`, BIAS[k], BIAS.filter((_, i) => i !== k), [BWHY[k], 'Follow a unit from the population to the final table and ask where it could be lost or changed: on the way in, by not replying, by not lasting, or in the answer itself.']); }],
      [1350, 50, (r) => { const k = int(r, 0, 3), n = int(r, 4, 90) * 10, d = int(r, 11, 45); return pickOf(r, `${pick(r, CASES[k])(n, d)}. What would do most to reduce the bias?`, FIX[k][0], FIX[k].slice(1), [`This is ${BIAS[k].toLowerCase()}. ${BWHY[k]}`, 'More of the same data repeats the same mistake with greater confidence. The cure has to act at the point where the bias comes in.']); }],
    ] },
    { id: 'name-the-confounder', name: 'Finding the confounder', lesson: '5.2', rungs: [
      [1350, 70, (r) => {
        const S = pick(r, CONF), p1 = int(r, 40, 85), p2 = int(r, 5, 22), e = int(r, 65, 90), u = int(r, 10, 35), A = Math.round((e * p1 + (100 - e) * p2) / 100), B = Math.round((u * p1 + (100 - u) * p2) / 100), none = r() < 0.25, j = () => int(r, -1, 1), half = (v) => { const d = int(r, 1, 4); return [v + d, v - d]; }, other = ['Office that kept the record', ['Office 1', 'Office 2']];
        const flat = (n, l) => { const a = half(A), b = half(B); return l.map((t, i) => [`${n}: ${t}`, `${a[i]}%`, `${b[i]}%`]); }, key = none ? flat(...other) : [[`${S.z}: ${S.lv[0]}`, `${p1 + j()}%`, `${p1 + j()}%`], [`${S.z}: ${S.lv[1]}`, `${p2 + j()}%`, `${p2 + j()}%`]], z = none ? other[0] : S.z;
        return fixed(`${S.c}. The table gives the share that ${S.out}: overall, and split by two other variables. Which of the two could explain the link?`, [z, S.w, 'Either of them', 'Neither of them'], none ? 3 : 0, [
          'If a third variable explains a link, the link should vanish among cases that agree on that variable.',
          none ? `Inside every part of the table the gap is still about ${A - B} points. So neither split accounts for it; the explanation must be sought elsewhere.` : `Within each level of "${S.z}" the two columns agree to within a point or two. Within each level of "${S.w}" the gap of about ${A - B} points is still there.`,
          none ? `A likely candidate that is not in the table: ${S.z.toLowerCase()}. In the end, ${S.how}.` : `The story fits as well: ${S.how}.`,
        ], table(['', S.yes, S.no], [['Overall', `${A}%`, `${B}%`], ...key, ...flat(S.w, S.wl)]));
      }],
      [1450, 55, (r) => {
        const S = pick(r, CONF.filter((s) => s.x && s.by !== 'day' && s.by !== 'fire')), n = int(r, 4, 99) * 100, a = int(r, 20, 60), b = a - int(r, 4, 15);
        const start = `${S.c}: in ${gb(n)} records, ${a}% of those with ${S.x} ${S.out}, against ${b}% of the rest.`, is = /patrols/.test(S.x) ? 'are' : 'is', W = [`Collect ${gb(n * 10)} more records of the same kind, to be surer of the gap`, `Compare only records that are alike in this: ${S.w.toLowerCase()}`, `Match the two groups in size, with ${gb(n / 2)} records in each`];
        if (r() < 0.45) return pickOf(r, `${start} Nobody may be given ${S.x} or refused it, so only the records are left. Which use of them would best show whether ${S.x} ${is} the cause?`, `Compare only records that are alike in this: ${S.z[0].toLowerCase() + S.z.slice(1)}`, [...W, 'Toss a coin for each record, and compare the heads with the tails'], [
          `The likely confounder is ${S.z.toLowerCase()}: ${S.how}. Among records that agree on it, it can no longer make a difference.`,
          'More records sharpen the same misleading gap. Equal sizes do not make the groups alike. A coin tossed after the event assigns nothing: it only splits the records into two piles that mean nothing.',
          `This removes one confounder, the one that was named. A coin toss before the event would have dealt with them all.`,
        ]);
        return pickOf(r, `${start} Setting cost and ethics aside, which study would best show whether ${S.x} ${is} the cause?`, `Decide by coin toss who gets ${S.x}, then compare`, W, [
          `The likely confounder is ${S.z.toLowerCase()}: ${S.how}. A coin takes no notice of it, so both groups get the same mix.`,
          'More records sharpen the same misleading comparison, and equal group sizes do not make the groups alike. Only assignment by chance breaks the link with everything else, including what nobody thought of.',
          'When a coin toss is impossible, compare cases that agree on the confounder, and see whether the link remains.',
        ]);
      }],
      [1600, 80, (r) => {
        const S = pick(r, CONF.filter((s) => s.x && s.by !== 'day' && s.by !== 'fire')), k = int(r, 0, 2), g = int(r, 8, 20), b = int(r, 20, 40), se = int(r, 5, 15) / 10, q = int(r, 25, 45), t = round([(r() - 0.5) * 2 * se, g + (r() - 0.5) * 2 * se, -(3.2 + 2 * r()) * se][k], 1), n = Math.round((2 * q * (100 - q)) / (se * se) / 10) * 10;
        return fixed(`${S.c}: ${b + g}% against ${b}% ${S.out} in the records. Then ${gb(2 * n)} cases are split by coin toss. Of those given ${S.x}, ${P(q + t)}% ${S.out}; of the others, ${q}% (standard error of the gap: ${P(se)} points). What do the two together suggest?`, ['No sign of an effect: the link in the records is confounding', 'The link in the records is mostly cause and effect', 'The effect is real, but opposite to what the records suggest'], k, [
          `The coin toss makes the groups alike, so its gap measures the effect: ${P(t)} points, or ${P(t / se, 1)} standard errors.`,
          [`That is well within chance of 0 and far from ${g}. The records' gap must come from who had it in the first place.`, `That is close to the ${g} points in the records, so little of the link was due to who had it.`, `That is clearly below 0, while the records show +${g}. Who had it hid an effect in the other direction.`][k],
          k === 1 ? 'Records can be right about cause. It took the coin toss to show it.' : `The suspect to check in the records: ${S.z.toLowerCase()}. In the story, ${S.how}.`,
        ]);
      }],
    ] },
    { id: 'experiment-parts', name: 'What an experiment is missing', lesson: '5.8', rungs: [
      [1300, 50, (r) => {
        const n = int(r, 4, 60) * 10, w = int(r, 5, 40), k = int(r, 0, 4), [t, o] = pick(r, [['a new headache pill', 'how much pain they report'], ['a sleep app', 'how well they say they slept'], ['a new breakfast', 'how alert they feel'], ['a memory drink', 'how sharp they feel'], ['a posture belt', 'how much their back hurts']]);
        const [text, right, why] = [
          [`${n} people start ${t}. After ${w} days they are better off than before, judging by ${o}`, 'A control group', 'Things change by themselves over time. Without a group that did not get it, there is nothing to compare the change with.'],
          [`${n} people choose whether to use ${t}. After ${w} days users and non-users are compared on ${o}`, 'Random assignment', 'Those who choose it differ from those who do not. A comparison group is there, but the coin toss that makes it fair is missing.'],
          [`Two people are assigned by coin toss, one to ${t} and one to a look-alike. After ${w} days they are compared on ${o}`, 'Replication', 'One person per group cannot separate the treatment from the person. The method is right, the numbers are far too small.'],
          [`${n} people are assigned by coin toss to ${t} or to nothing, and know which. After ${w} days they are compared on ${o}`, 'A placebo, so that people do not know what they got', 'Those who know they are being treated feel and report differently. The two groups differ in treatment and in expectation.'],
          [`${n} people are assigned by coin toss to ${t} or a look-alike and do not know which. The researcher does, and rates each by interview`, 'Blinding of the person who rates them', 'A rater who knows the answer leans towards it, without meaning to. Both sides should be blind: double-blind.'],
        ][k];
        return pickOf(r, `${text}. What is the main thing missing?`, right, ['A control group', 'Random assignment', 'Replication', 'A placebo, so that people do not know what they got', 'Blinding of the person who rates them'].filter((v) => v !== right && !(k === 0 && /placebo|Random|Blinding/.test(v)) && !(k === 1 && /placebo|Blinding/.test(v)) && !(k === 2 && /Blinding|placebo/.test(v))).concat(k < 3 ? ['A larger list of outcomes', 'A more precise clock'] : []), [why, 'The parts in order: something to compare with, a coin toss to make it fair, enough units, and nobody\'s expectations in the way.']);
      }],
    ] },
    { id: 'blocking', name: 'Blocking', lesson: '5.7', rungs: [
      [1400, 60, (r) => {
        const a = int(r, 12, 30), b = int(r, 2, 8), n = int(r, 5, 60) * 20, [x, y, z] = pick(r, [['phone type', 'the weekday they signed up', 'their user number'], ['age group', 'the first letter of their name', 'their screen brightness'], ['country', 'whether their birthday is even', 'their user number'], ['past spending', 'the weekday they signed up', 'the length of their email address']]);
        return pickOf(r, `${gb(n)} users join an experiment on conversion. Rates differ between levels of ${x} from ${b}% to ${a}%; they are the same whatever ${y} or ${z}. What is the best design?`, `Split users by ${x}, then toss coins inside each part`, [`Split users by ${y}, then toss coins inside each part`, `Give A to one level of ${x} and B to the others`, `Toss coins for everyone, then swap users until A looks right`], [
          `Block on a trait that is known beforehand and matters for the outcome. Here that is ${x}. A part with ${a}% and a part with ${b}% then contribute equally to both arms.`,
          `Blocking on ${y} would be harmless and useless. Giving one level all of A would make the level and the treatment impossible to tell apart.`,
          'Block what you can, randomise what you cannot: the coin inside each block still takes care of everything unknown.',
        ]);
      }],
      [1700, 110, (r) => {
        const w = pick(r, [20, 25, 30, 40, 50]), n = pick(r, [200, 400, 800, 1000, 2000, 4000]), p1 = int(r, 10, 40), p2 = int(r, 2, 8), k = int(r, 2, 9), a1 = (n * w) / 200, tot = n / 2, d1 = Math.round((a1 * (4 + k)) / 100), lop = (100 * d1 * (p1 - p2)) / 100 / tot;
        if (d1 < 1) return null;
        return nums(`${gb(n)} users are split into A and B, ${gb(tot)} each. ${w}% are on phone X and convert at ${p1}%; the rest convert at ${p2}%. The design does nothing. By bad luck A gets ${a1 + d1} of the X users and B gets ${a1 - d1}. What gap, in points, should this luck alone produce (2 decimal places)? And what gap if X users and others had each been split in half?`, [['With the unlucky split', 2 * lop, 0.006], ['With blocking', 0]], [
          `A has ${2 * d1} more X users than B, each worth ${p1 - p2} points more than another user. Spread over ${gb(tot)} users: $${2 * d1} \\times ${p1 - p2}/${tot} = ${X(2 * lop, 2)}$ points.`,
          'With each kind split in half, both arms have the same mix, so the gap between kinds cancels exactly.',
          'Coin tossing makes such luck cancel on average, but it still adds noise to each single experiment. Blocking takes out the part that could be seen coming.',
        ]);
      }],
    ] },
    { id: 'hidden-selection', name: 'Selection hiding in product data', lesson: '5.6', rungs: [
      [1450, 60, (r) => {
        const k = int(r, 0, 4), n = int(r, 2, 90), g = int(r, 5, 30);
        const [text, right, why] = [
          [`After a redesign, average session length among daily users rises by ${g}%. ${n} thousand casual users have stopped coming`, 'The light users left the average; nobody need have stayed longer', 'The filter "daily users" changed who is counted. Follow the same people before and after, or count everyone who was there at the start.'],
          [`Diagnostics from ${n} thousand users who switched on reporting show that ${g + 40}% use keyboard shortcuts`, 'People who opt in to reporting are keener than the rest', 'Opt-in data describe those who opt in: power users and developers. Shortcuts are probably rarer among everyone else.'],
          [`A recommender is retrained on ${n} million clicks, all on items the last version chose to show. It now shows those items ${g}% more often`, 'It learns what was shown, not what people like', 'An item that was never shown had no chance to be clicked. The loop feeds on its own choices unless some items are shown at random.'],
          [`A fraud model is trained on the ${n} thousand payments an old rule had flagged, since only those were checked. It catches ${69 + g}% of the fraud among them`, 'Fraud the old rule missed is absent, and will look safe', 'The labels exist only where the old rule looked. The model inherits its blind spots. Check a random sample of unflagged payments too.'],
          [`Server logs of ${n} million finished requests show that ${100 - g / 10}% took under a second. Requests that time out write no log line`, 'The slowest requests never reach the log', 'Only finished requests are counted, so the figure is a share of survivors. Log each attempt as well as its outcome.'],
        ][k], gen = [["The redesign made each daily user stay longer","Daily users are the right group, since they know the product best","A median would show whether people now stay longer"],["Most users know the shortcuts","Switching on reporting makes people use shortcuts more","The share is right, give or take a small sampling error"],["People have come to like those items more","More clicks of the same kind would correct the ranking","There are too few clicks to rank by"],["It will catch about the same share of all fraud","Checking more flagged payments would show what is missing","The old rule can now be switched off safely"],["Nearly all requests were fast","A log kept for longer would show the slow ones","The figure is right, give or take a small sampling error"]][k];
        return pickOf(r, `${text}. What is the main thing to say about it?`, right, gen, [why, 'Ask of every table of data: what had to happen for a row to be here?']);
      }],
    ] },
  ],
  7: [
    { id: 'basic-intervals', name: 'The basic intervals, start to finish', lesson: '7', rungs: [
      [1200, 70, (r) => {
        const lv = pick(r, [90, 95, 99]), s = int(r, 4, 60), n = pick(r, [16, 25, 36, 49, 64, 100, 144, 225, 400]), m = int(r, 40, 400), e = s / Math.sqrt(n), h = zc(lv) * e, [what, unit, things] = pick(r, WHAT);
        return nums(`${what[0].toUpperCase()}${what.slice(1)} has a known SD of ${s} ${unit}. A random sample of ${n} ${things} averages ${m}. Find the ${lv}% interval for the mean, with $z = ${zc(lv)}$ (2 decimal places).`, [['Lower', m - h, 0.011], ['Upper', m + h, 0.011]], [
          `Standard error: $${s}/\\sqrt{${n}} = ${X(e)}$.`, `Margin: $${zc(lv)} \\times ${X(e)} = ${X(h, 3)}$. So ${P(m - h, 2)} to ${P(m + h, 2)}.`, `The method catches the true mean in ${lv}% of samples. This one either has it or has not.`,
        ]);
      }],
      [1350, 90, (r) => {
        const lv = pick(r, [90, 95, 99]), n = int(r, 8, 90) * 10, k = int(r, Math.ceil(n * 0.15), Math.floor(n * 0.85)), p = k / n, e = Math.sqrt((p * (1 - p)) / n), h = zc(lv) * e, [things, did] = pick(r, RATES);
        return nums(`${k} of ${n} ${things} ${did}. Find the ${lv}% interval for the true share, as share ± ${zc(lv)} estimated standard errors. Give percentages to 1 decimal place.`, [['Lower, %', 100 * (p - h), 0.06], ['Upper, %', 100 * (p + h), 0.06]], [
          `Share: $\\hat p = ${k}/${n} = ${X(p)}$.`, `Standard error: $\\sqrt{${X(p)} \\times ${X(1 - p)}/${n}} = ${X(e)}$. Margin: $${zc(lv)} \\times ${X(e)} = ${X(h)}$.`, `So ${P(100 * (p - h), 1)}% to ${P(100 * (p + h), 1)}%.`, `This is the Wald interval. It is sound here because ${k} and ${n - k} are both 10 or more. With a handful of either, use Wilson.`,
        ]);
      }],
      [1500, 70, (r) => {
        const lv = pick(r, [90, 95, 99]), E = int(r, 8, 80) / 10, z = zc(lv), raw = (z / (2 * (E / 100))) ** 2, [things, did] = pick(r, RATES);
        return num(`What share of ${things} ${did}? You want to know it to within ±${P(E)} points with ${lv}% confidence, and have no idea beforehand. With $z = ${z}$, what sample size is enough whatever the true share?`, Math.ceil(raw - 1e-9), [
          `The margin is $${z}\\sqrt{p(1 - p)/n}$, and $p(1 - p)$ is largest at a half, where it is $\\frac14$.`, `So $${z}/(2\\sqrt n) \\le ${X(E / 100)}$, giving $n \\ge (${z}/${X((2 * E) / 100)})^2 = ${X(raw, 1)}$. Round up: ${gb(Math.ceil(raw - 1e-9))}.`, 'If the share is far from a half this is more than needed. A rough guess at it beforehand can save a lot.',
        ]);
      }],
      [1650, 90, (r) => {
        const [what, unit, things] = pick(r, WHAT), n = int(r, 6, 40) * 10, s = int(r, 5, 50), k = pick(r, [2, 3, 4]), m = int(r, 60, 300), e = s / Math.sqrt(n), A = [m - 1.96 * e, m + 1.96 * e].map((v) => P(v, 1)).join(' to '), W = [[m - 1.96 * s, m + 1.96 * s], [m - e, m + e], [Math.round(m - s * 0.1) - 1.96 * e, Math.round(m - s * 0.1) + 1.96 * e], [m - 1.96 * s / Math.sqrt(n / k), m + 1.96 * s / Math.sqrt(n / k)]].map((v) => v.map((u) => P(u, 1)).join(' to '));
        return pickOf(r, `The table summarises ${n} independent ${things}. Which is the 95% interval for the population mean of ${what}, in ${unit}?`, A, W, [
          `Standard error: $${s}/\\sqrt{${n}} = ${X(e, 2)}$. The margin is 1.96 of those: ${P(1.96 * e, 1)}.`, `Using the SD itself in place of the standard error would describe where single ${things} fall, not where the mean lies.`, `Half the ${things} lie under the median, and none of the quartiles is needed for this interval.`,
        ], table(['Summary', 'Value'], [['n', n], ['Mean', m], ['Median', Math.round(m - s * 0.1)], ['SD', s], ['Quartiles', `${Math.round(m - 0.7 * s)}, ${Math.round(m + 0.6 * s)}`]]));
      }],
    ] },
  ],
};
