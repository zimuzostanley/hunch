// Skills added after a reader compared the book with its source, section by section and exercise by exercise.
import { int, pick, P, X, gb, round, num, nums, table, pickOf, fixed, zc, WHAT, sample, shuffle } from './kit.js';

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
      [1350, 50, (r) => { const k = int(r, 0, 3), n = int(r, 4, 90) * 10, d = int(r, 11, 45), cure = FIX.map((f) => f[0]); return pickOf(r, `${pick(r, CASES[k])(n, d)}. What would do most to reduce the bias?`, cure[k], cure.filter((_, i) => i !== k), [`This is ${BIAS[k].toLowerCase()}. ${BWHY[k]}`, 'More of the same data repeats the same mistake with greater confidence. The cure has to act at the point where the bias comes in.']); }],
    ] },
    { id: 'name-the-confounder', name: 'Finding the confounder', lesson: '5.2', rungs: [
      [1350, 70, (r) => {
        const S = pick(r, CONF), p1 = int(r, 40, 85), p2 = int(r, 5, 22), e = int(r, 65, 90), u = int(r, 10, 35), A = Math.round((e * p1 + (100 - e) * p2) / 100), B = Math.round((u * p1 + (100 - u) * p2) / 100), k = int(r, 0, 2), j = () => int(r, -1, 1), half = (v) => { const d = int(r, 1, 4); return [v + d, v - d]; };
        const O = ['Office that kept the record', ['Office 1', 'Office 2']], flat = (n, l) => { const a = half(A), b = half(B); return l.map((t, i) => [`${n}: ${t}`, `${a[i]}%`, `${b[i]}%`]); }, gone = (n, l) => l.map((t, i) => [`${n}: ${t}`, ...[0, 0].map(() => `${[p1, p2][i] + j()}%`)]);
        // The likely story is always one of the two splits, on either side, and the table may bear it out or not: the options alone say nothing.
        const story = [[S.z, S.lv], k === 2 ? flat : gone], other = [r() < 0.5 ? O : [S.w, S.wl], k === 1 ? gone : flat], front = r() < 0.5, [one, two] = (front ? [story, other] : [other, story]).map((v) => v[0]), parts = (front ? [story, other] : [other, story]).map(([v, how]) => how(...v)), tame = other[0][0];
        return fixed(`${S.c}. The table gives the share that ${S.out}: overall, and split by two other variables. Which of the two splits makes the link go away?`, [one[0], two[0], 'Each of them', 'Neither of them'], [front ? 0 : 1, 2, 3][k], [
          'If a third variable explains a link, the link vanishes among cases that agree on that variable.',
          k === 2 ? `Inside every part of the table the gap is still about ${A - B} points. So neither split accounts for it.` : k === 1 ? 'Inside every part of the table the two columns agree to within a point or two, whichever split you take.' : `Within each level of “${S.z}” the two columns agree to within a point or two. Within each level of “${tame}” the gap of about ${A - B} points is still there.`,
          k === 2 ? `“${S.z}” sounds like the reason, but in these figures it is not: cases alike in it still differ by as much. A good story must be checked against the table.` : k === 1 ? `The two splits must go together, and the table can’t say which one is behind the link. The story can: ${S.how}.` : `The story fits as well: ${S.how}.`,
        ], table(['', S.yes, S.no], [['Overall', `${A}%`, `${B}%`], ...parts[0], ...parts[1]]));
      }],
      [1450, 55, (r) => {
        const S = pick(r, CONF.filter((s) => s.x && s.by !== 'day' && s.by !== 'fire')), kind = int(r, 0, 2), is = /patrols/.test(S.x) ? 'are' : 'is';
        const n = kind === 2 ? int(r, 3, 9) * 10 : int(r, 4, 99) * 100, a = 10 * int(r, 3, 6), b = a - 10 * int(r, 1, 2), more = kind === 2 ? 40 : 10;
        const o = [`Decide by coin toss who gets ${S.x}, and compare`, `Compare only records that are alike in this: ${S.z[0].toLowerCase() + S.z.slice(1)}`, `Do the same again with ${gb(more * n)} instead of ${gb(n)}`, `Compare only records that are alike in this: ${S.w.toLowerCase()}`];
        const start = kind === 2 ? `A coin was tossed for each of ${n} cases to decide who gets ${S.x}. With it, ${a}% ${S.out}, without it ${b}%.` : `${S.c}: in ${gb(n)} records, ${a}% of those with ${S.x} ${S.out}, against ${b}% of the rest.`;
        return pickOf(r, `${start} ${kind === 1 ? `Nobody may be given ${S.x} or refused it, so only records can be used. What` : 'Cost and ethics aside, what'} would best show whether ${S.x} ${is} the cause?`, o[kind], o.filter((_, i) => i !== kind && !(kind === 2 && i === 0)), [
          [`The likely confounder is ${S.z.toLowerCase()}: ${S.how}. A coin takes no notice of it, so both groups get the same mix.`, `The likely confounder is ${S.z.toLowerCase()}: ${S.how}. Among records that agree on it, it can no longer make a difference.`, `The coin has already dealt with every confounder. What is left is luck: with ${n / 2} or so in each group, a gap of ${a - b} points can come about by chance.`][kind],
          kind === 2 ? 'Records that agree on some trait add nothing, since the coin has balanced it already. More cases shrink the luck.' : 'More records of the same kind only sharpen the same misleading gap.',
          'First ask what else could explain the gap: a confounder or luck. The two have different cures.',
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
      [1450, 70, (r) => {
        const n = int(r, 5, 60) * 20, three = sample(r, ['Phone type', 'Age group', 'Country', 'Weekday of sign-up', 'Past spending', 'Browser', 'Language'], 3), late = pick(r, ['Pages seen during the test', 'Time spent in the test', 'Clicks during the test']), gaps = shuffle(r, [int(r, 9, 20), int(r, 2, 5), int(r, 0, 1)]), low = three.map(() => int(r, 2, 9));
        const rows = shuffle(r, [...three.map((t, i) => [t, `${low[i]}%`, `${low[i] + gaps[i]}%`]), [late, '1%', `${int(r, 24, 40)}%`]]), best = three[gaps.indexOf(Math.max(...gaps))].toLowerCase(), say = (t) => `Split by ${t}, then toss coins inside each part`;
        return pickOf(r, `${n} users will join an experiment on conversion. The table shows how much conversion differs between levels of four traits. What is the best design?`, say(best), [...three.map((t) => t.toLowerCase()).filter((t) => t !== best), late.toLowerCase()].slice(-3).map(say), [
          `Block on a trait that matters for the outcome and is known beforehand. Among those, ${best} makes the largest difference.`,
          `${late} make${/^Time/.test(late) ? 's' : ''} an even larger one, but ${/^Time/.test(late) ? 'it is' : 'they are'} known only once the test is running, and the treatment may change ${/^Time/.test(late) ? 'it' : 'them'}.`,
          'Each block then has users alike in this trait on both sides. The coin inside each block takes care of everything unknown.',
        ], table(['Trait', 'Lowest', 'Highest'], rows));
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
      [1500, 65, (r) => {
        const k = int(r, 0, 4), full = r() < 0.5, n = int(r, 2, 90), g = int(r, 5, 30);
        const [hid, open, a, b, others, why, clear] = [
          [`After a redesign, average session length among daily users rises by ${g}%. ${n} thousand casual users have stopped coming`, `After a redesign, average session length rises by ${g}% over all ${n} thousand accounts that existed before it. Accounts that went quiet count as 0`, 'The light users may only have left the average', 'Time spent per account did rise', ['Daily users know the product best, so they are the right ones to ask', 'A median would settle whether people stay longer'], 'The filter “daily users” changed who is counted. Follow the same people before and after.', 'The same accounts are counted before and after, gone or not. Nobody can leave this average.'],
          [`Diagnostics from ${n} thousand users who switched on reporting show that ${g + 40}% use keyboard shortcuts`, `Diagnostics come from ${n} thousand installs drawn by lot, with reporting always on. They show that ${g + 40}% use keyboard shortcuts`, 'Those counted are probably keener than most users', `About ${g + 40}% of all users use shortcuts`, ['Reporting makes people use shortcuts more', `With ${n} thousand users, luck may still shift the share by 10 points`], 'Opt-in data describe those who opt in. Shortcuts are probably rarer among everyone else.', 'The lot decided who is in the data, and nobody could stay out. So the share carries over, give or take a very small error.'],
          [`A recommender is retrained on ${n} million clicks, all on items the last version chose to show. Some items now appear ${g}% more often`, `A recommender is retrained on ${n} million clicks from a trial that showed items at random. Some items now appear ${g}% more often`, 'It has learned in part what used to be shown', 'It has learned which items people click when shown', ['There are too few clicks to rank items by', 'More clicks of the same kind would change the ranking'], 'An item that was never shown had no chance to be clicked. The loop feeds on its own choices.', 'Every item had the same chance to be seen, so more clicks do mean that people picked it more.'],
          [`A fraud model is trained and tested on the ${n} thousand payments an old rule had flagged, since only those were checked. It catches ${69 + g}% of the fraud among them`, `A fraud model is trained and tested on ${n} thousand payments drawn at random, every one of them checked. It catches ${69 + g}% of the fraud among them`, 'It may catch much less of the fraud nobody looked at', `It should catch about ${69 + g}% of fraud in general`, ['Checking more payments of the same kind would raise the figure', 'The old rule can be switched off without a test'], 'Labels exist only where the old rule looked. The model inherits its blind spots. Check a random sample of unflagged payments too.', 'Payments were drawn without regard to the old rule, and all were checked. Nothing was hidden from the model.'],
          [`Server logs of ${n} million finished requests show that ${P(100 - g / 10)}% took under a second. Requests that time out write no log line`, `Server logs write a line when each of ${n} million requests starts, and count a request that times out as slow. They show that ${P(100 - g / 10)}% took under a second`, 'The slowest requests are missing from the figure', `Slow requests make up about ${P(g / 10)}% of all`, ['A log kept for longer would show another picture', 'An average would be the better proof of speed'], 'Only finished requests are counted, so the figure is a share of survivors. Log each attempt as well.', 'Each request is in the log from its start, so none can drop out by being slow.'],
        ][k];
        return pickOf(r, `${full ? open : hid}. What is the main thing to say about it?`, full ? b : a, [full ? a : b, ...others], [full ? clear : why, 'Ask of every table of data: what had to happen for a row to be here?']);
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
          `Share: $\\hat p = ${k}/${n} = ${X(p)}$.`, `Standard error: $\\sqrt{${X(p)} \\times ${X(1 - p)}/${n}} \\approx ${X(e, 5)}$. Margin: $${zc(lv)} \\times ${X(e, 5)} \\approx ${X(h, 4)}$.`, `So ${P(100 * (p - h), 1)}% to ${P(100 * (p + h), 1)}%.`, `This is the Wald interval. It is sound here because ${k} and ${n - k} are both 10 or more. With a handful of either, use Wilson.`,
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
