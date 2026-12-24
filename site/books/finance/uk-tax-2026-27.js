// UK tax rates and limits, in one place. Every number of chapter 11 that the law sets comes from here.
// Each was read on gov.uk or legislation.gov.uk on 24 December 2026. When the law changes, add an object
// for the new year beside this one and point the chapter at it: do not edit the old year. The pictures of lessons
// 11 to 11.8 follow the numbers here, but their spoken lines quote worked amounts, so read those again as well.

/** Tax year 6 April 2026 to 5 April 2027. England, Wales and Northern Ireland unless it says otherwise. */
export const UK_2026_27 = {
  year: '2026/27',
  // Income tax. The bands are of taxable income, after the personal allowance.
  allowance: 12570, taperFrom: 100000, basicBand: 37700, topFrom: 125140, income: [20, 40, 45],
  // National Insurance on pay. Employees stop at higherFrom and carry on at the lower rate.
  niFrom: 12570, higherFrom: 50270, ni: [8, 2], employerFrom: 5000, employer: 15,
  // Loans repaid out of pay.
  plan2From: 29385, plan: 9,
  // Help with childcare in England stops when either parent's adjusted net income goes over this.
  childcareLimit: 100000,
  // Interest and dividends. The cover is per person and bank, if the bank fails.
  depositCover: 120000, interestFree: [1000, 500, 0], startingBand: 5000, dividendFree: 500, dividend: [10.75, 35.75, 39.35],
  // Capital gains.
  gainFree: 3000, gain: [18, 24],
  // ISAs. The home charge is for a first home over the price limit, bought from 29 October 2026.
  isa: 20000, lisa: 4000, lisaBonus: 25, lisaCharge: 25, lisaHome: 450000, lisaHomeCharge: 20,
  // Pensions.
  pension: 60000, pensionThreshold: 200000, pensionAdjusted: 260000, pensionLeast: 10000, reliefFloor: 3600, lumpShare: 25, lumpCap: 268275,
};
/** Announced in the Budgets of 2025 and 2026 and not yet in force. */
export const UK_FROM_APRIL_2027 = { year: '2027/28', savings: [24, 44, 49], savingsEnacted: [22, 42, 47] }; // savings: Finance Bill 2026-27, not yet passed. savingsEnacted: already law, Finance Act 2026 (c. 11) s. 5
export const UK_FROM_APRIL_2029 = { year: '2029/30', sacrificeNiFree: 2000 }; // the power is in 2026 c. 15; regulations are still to come

/** The rules, for one year's numbers. Income is a salary unless a name says otherwise. */
export const rulesOf = (U) => {
  const cut = (x, a, b) => Math.max(0, Math.min(x, b) - a);
  /** Tax-free allowance left at an adjusted net income of y. */
  const free = (y) => Math.max(0, U.allowance - Math.max(0, y - U.taperFrom) / 2);
  const banded = (t) => (U.income[0] * cut(t, 0, U.basicBand) + U.income[1] * cut(t, U.basicBand, U.topFrom) + U.income[2] * Math.max(0, t - U.topFrom)) / 100;
  const tax = (y) => banded(Math.max(0, y - free(y)));
  const ni = (y) => (U.ni[0] * cut(y, U.niFrom, U.higherFrom) + U.ni[1] * Math.max(0, y - U.higherFrom)) / 100;
  const employer = (y) => (U.employer * Math.max(0, y - U.employerFrom)) / 100;
  const pension = (adjusted) => Math.max(U.pensionLeast, U.pension - Math.max(0, adjusted - U.pensionAdjusted) / 2);
  /** Income tax rate and total rate with employee NI on the next pound, in percent. */
  const taxRate = (y) => (y < U.allowance ? 0 : y < U.higherFrom ? U.income[0] : y < U.taperFrom ? U.income[1] : y < U.topFrom ? U.income[1] * 1.5 : U.income[2]);
  const rate = (y) => taxRate(y) + (y < U.niFrom ? 0 : y < U.higherFrom ? U.ni[0] : U.ni[1]);
  return { free, banded, tax, ni, employer, pension, taxRate, rate, keep: (y) => y - tax(y) - ni(y) };
};
