// Build-time glossary. The first use of each term in a post becomes a popover (components/mdx/Term.tsx,
// native HTML popover, no JavaScript). Definitions are general and deliberately short.

export interface GlossaryTerm {
  readonly id: string;
  readonly term: string;
  /** Exact spellings to match in post text. The first one is the display name. */
  readonly match: readonly string[];
  /** Match letter case exactly (for acronyms such as TDS). */
  readonly caseSensitive: boolean;
  readonly definition: string;
}

const t = (id: string, match: string[], caseSensitive: boolean, definition: string): GlossaryTerm => ({
  id,
  term: match[0] ?? id,
  match,
  caseSensitive,
  definition,
});

export const GLOSSARY: readonly GlossaryTerm[] = [
  t(
    'rera',
    ['RERA'],
    true,
    'Real Estate (Regulation and Development) Act, 2016. Each state has a RERA authority where builders must register projects and post progress reports.',
  ),
  t(
    'tds',
    ['TDS'],
    true,
    "Tax deducted at source: a payer cuts part of a payment and deposits it with the Income Tax Department against the receiver's PAN.",
  ),
  t(
    'ulpin',
    ['ULPIN'],
    true,
    'Unique Land Parcel Identification Number, also called Bhu-Aadhaar: a 14-character ID for a land parcel based on its geo-coordinates.',
  ),
  t(
    'svamitva',
    ['SVAMITVA'],
    true,
    'A central scheme that maps inhabited village land with drones and gives owners a property card.',
  ),
  t(
    'ror',
    ['Record of Rights'],
    false,
    'The state revenue record of who holds and cultivates a piece of land, with area and liabilities. It shows possession, not a guaranteed title.',
  ),
  t(
    'mutation',
    ['mutation'],
    false,
    "Updating the revenue record to the new holder's name after a sale, gift or inheritance. It does not by itself prove ownership.",
  ),
  t(
    'khata',
    ['khata'],
    false,
    "The municipal or panchayat property account, used for property tax, in the owner's name.",
  ),
  t(
    'ec',
    ['encumbrance certificate'],
    false,
    'A certificate from the sub-registrar listing registered transactions on a property, such as sales and mortgages, over a period.',
  ),
  t(
    'stamp-duty',
    ['stamp duty'],
    false,
    'A state tax on documents such as sale deeds and rent agreements, usually a percentage of the price or the government guidance value.',
  ),
  t(
    'sub-registrar',
    ['sub-registrar'],
    false,
    'The state office where property documents are registered under the Registration Act, 1908.',
  ),
  t(
    'carpet-area',
    ['carpet area'],
    false,
    'Under RERA, the net usable floor area of a flat inside its walls, without balconies and common areas.',
  ),
  t(
    'seven-twelve',
    ['7/12 extract'],
    false,
    "Maharashtra's land record extract (satbara) that shows the holder, area, crops and liabilities of a survey number.",
  ),
  t(
    'khatauni',
    ['khatauni'],
    false,
    'The land record of holders and holdings used in Uttar Pradesh and some other northern states.',
  ),
  t(
    'jamabandi',
    ['jamabandi'],
    false,
    'The record of rights for land used in Punjab, Haryana and Himachal Pradesh.',
  ),
  t(
    'patta',
    ['patta'],
    false,
    'A land revenue document in Tamil Nadu and some southern states that names the holder of the land.',
  ),
  t(
    'guntha',
    ['guntha'],
    false,
    'A land unit used in Maharashtra, Gujarat and Karnataka: 1,089 square feet, 40 to an acre.',
  ),
  t(
    'bigha',
    ['bigha'],
    false,
    'A traditional land unit whose size changes from state to state and sometimes district to district.',
  ),
  t(
    'na-conversion',
    ['NA conversion'],
    true,
    'Permission to use agricultural land for a non-agricultural purpose such as housing or a shop.',
  ),
  t(
    'msp',
    ['MSP'],
    true,
    'Minimum support price: the price at which government agencies offer to buy certain crops from farmers.',
  ),
  t(
    'kcc',
    ['Kisan Credit Card'],
    false,
    'A bank credit line for farmers for crop and allied costs, with interest support for prompt repayment.',
  ),
  t('pmfby', ['PMFBY'], true, 'Pradhan Mantri Fasal Bima Yojana, the central crop insurance scheme.'),
  t(
    'net-metering',
    ['net metering'],
    false,
    'Billing where the electricity company counts the solar power you export against the power you use.',
  ),
  t(
    'discom',
    ['DISCOM'],
    true,
    'Electricity distribution company: the utility that supplies power and bills your home.',
  ),
  t(
    'aqi',
    ['AQI'],
    true,
    "Air Quality Index: one number from pollutant readings such as PM2.5 and PM10. India's scale runs from good to severe.",
  ),
  t(
    'pm25',
    ['PM2.5'],
    true,
    'Fine particles of 2.5 micrometres or less that reach deep into the lungs. The main driver of bad air days in Indian cities.',
  ),
  t(
    'iseer',
    ['ISEER'],
    true,
    'Indian Seasonal Energy Efficiency Ratio, the measure behind BEE star ratings for air conditioners. Higher is more efficient.',
  ),
  t(
    'rcd',
    ['RCD'],
    true,
    'Residual current device: a switch that cuts power within milliseconds when current leaks to earth, which helps prevent electric shock.',
  ),
  t(
    'foir',
    ['FOIR'],
    true,
    'Fixed obligation to income ratio: the share of monthly income that goes to EMIs. Lenders use it to cap loan size.',
  ),
  t(
    'ltcg',
    ['long-term capital gains'],
    false,
    'Profit on selling an asset held longer than the set period (24 months for property), taxed at its own rates.',
  ),
  t(
    'indexation',
    ['indexation'],
    false,
    'Raising the purchase cost by an inflation index before working out a capital gain.',
  ),
  t(
    'reit',
    ['REIT'],
    true,
    'Real estate investment trust: a listed trust that owns rent-earning property and pays out most of its income.',
  ),
  t(
    'leave-licence',
    ['leave and licence'],
    false,
    'A permission to occupy property that does not create a tenancy interest; the usual form of rent agreement in Maharashtra.',
  ),
];

export function glossaryPattern(term: GlossaryTerm): RegExp {
  const escaped = term.match.map((value) => value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'));
  return new RegExp(
    `(?<![\\p{L}\\p{N}])(${escaped.join('|')})(?![\\p{L}\\p{N}])`,
    term.caseSensitive ? 'u' : 'iu',
  );
}

export function getTerm(id: string): GlossaryTerm | undefined {
  return GLOSSARY.find((term) => term.id === id);
}
