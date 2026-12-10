// Hub taxonomy from the 2026-12-10 research (blog16/taxonomy.md, option A: 8 categories).
// Listing URLs: /blog/home/<category>/ and /blog/home/<category>/<subcategory>/.

export interface Subcategory {
  readonly slug: string;
  readonly title: string;
}

export interface Category {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly subcategories: readonly Subcategory[];
}

const WORDS: Record<string, string> = {
  rera: 'RERA',
  nri: 'NRI',
  pg: 'PG',
  na: 'NA',
  msp: 'MSP',
  ulpin: 'ULPIN',
  svamitva: 'SVAMITVA',
  and: 'and',
  by: 'by',
};

/** Turns a slug into a heading: `rera-and-builders` -> `RERA and builders`. */
export function titleFromSlug(slug: string): string {
  return slug
    .split('-')
    .map((word, index) => {
      const known = WORDS[word];
      if (known) return known;
      return index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word;
    })
    .join(' ');
}

function subs(...slugs: string[]): Subcategory[] {
  return slugs.map((slug) => ({ slug, title: titleFromSlug(slug) }));
}

export const CATEGORIES: readonly Category[] = [
  {
    slug: 'buying-selling',
    title: 'Buying and selling property',
    description: 'Budgets, home loans, RERA, title checks, stamp duty, registration and property tax.',
    subcategories: subs(
      'home-buying-process',
      'home-loans',
      'stamp-duty-registration',
      'rera-and-builders',
      'resale-and-selling',
      'property-tax-capital-gains',
      'nri-property',
      'property-abroad',
    ),
  },
  {
    slug: 'renting-societies',
    title: 'Renting, PGs and housing societies',
    description: 'Rent agreements, tenant and landlord rights, rental yield, societies and redevelopment.',
    subcategories: subs(
      'rent-agreements',
      'tenant-guides',
      'landlord-guides',
      'pg-and-co-living',
      'housing-societies',
      'redevelopment',
      'moving-house',
    ),
  },
  {
    slug: 'land-records',
    title: 'Land, plots and land records',
    description: 'Record of Rights, mutation, khata, land units, NA conversion, ULPIN and SVAMITVA.',
    subcategories: subs(
      'land-units',
      'land-records-by-state',
      'mutation-and-khata',
      'plots-and-na-conversion',
      'surveys-svamitva-ulpin',
      'land-acquisition',
      'agricultural-land-rules',
    ),
  },
  {
    slug: 'home-improvement',
    title: 'Home improvement, repair and power',
    description: 'Renovation costs, waterproofing, wiring safety, appliances, insurance and pest control.',
    subcategories: subs(
      'renovation-costs',
      'construction-know-how',
      'plumbing-and-waterproofing',
      'electrical-and-inverters',
      'appliances',
      'smart-home',
      'home-safety',
      'pest-control',
    ),
  },
  {
    slug: 'interiors-decor',
    title: 'Interiors, decor and Vastu',
    description: 'Interior design, small homes, budget decor, cleaning, and Vastu as a traditional practice.',
    subcategories: subs(
      'interior-design',
      'room-by-room-ideas',
      'small-homes-and-storage',
      'budget-decor',
      'vastu-and-feng-shui',
      'cleaning-and-organising',
    ),
  },
  {
    slug: 'gardening',
    title: 'Gardening: terrace, balcony and kitchen garden',
    description: 'Terrace and balcony gardens, vegetables, houseplants, compost and plant problems.',
    subcategories: subs(
      'terrace-and-balcony',
      'vegetables-and-herbs',
      'houseplants',
      'flowers-and-ornamentals',
      'soil-and-composting',
      'pests-and-plant-problems',
      'monthly-calendar-by-region',
    ),
  },
  {
    slug: 'farming',
    title: 'Farming, mandi and rural life',
    description: 'Farm schemes, MSP and mandi prices, soil health, farm credit and crop insurance.',
    subcategories: subs(
      'farm-schemes',
      'mandi-prices-and-msp',
      'crops-and-crop-care',
      'seeds-fertiliser-soil-health',
      'animal-husbandry-and-dairy',
      'farm-machinery-and-tech',
      'farm-credit-and-crop-insurance',
      'rural-jobs-and-livelihood',
    ),
  },
  {
    slug: 'environment',
    title: 'Environment, energy and climate',
    description: 'Air quality, rooftop solar, rainwater, waste, heat and floods, and green homes.',
    subcategories: subs(
      'air-quality',
      'rooftop-solar-and-energy',
      'water-and-rainwater',
      'waste-and-recycling',
      'heat-floods-and-disasters',
      'green-homes',
      'climate-policy',
      'nature-and-wildlife',
    ),
  },
];

export const CATEGORY_SLUGS: readonly string[] = CATEGORIES.map((category) => category.slug);

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

export function getSubcategory(categorySlug: string, subSlug: string): Subcategory | undefined {
  return getCategory(categorySlug)?.subcategories.find((sub) => sub.slug === subSlug);
}
