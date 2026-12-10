// Maps <ToolLink app="..." tool="..." /> tags in MDX posts to titles, descriptions and oriz.in URLs.
import { ORIGIN } from './site';

export interface ToolInfo {
  readonly app: string;
  readonly tool: string;
  readonly title: string;
  readonly description: string;
  readonly href: string;
}

const KNOWN: Record<string, { title: string; description: string; path: string }> = {
  'money:rent-vs-buy': {
    title: 'Rent vs buy calculator',
    description: 'Compare the total cost of renting and buying over 10 to 20 years.',
    path: '/money/rent-vs-buy/',
  },
  'money:emi': {
    title: 'Home loan EMI calculator',
    description: 'Check monthly EMI, total interest and prepayment savings.',
    path: '/money/emi/',
  },
  'money:income-tax': {
    title: 'Income tax calculator (2025 Act)',
    description: 'Compare old and new tax regimes with house property deductions.',
    path: '/money/income-tax/',
  },
  'money:hra': {
    title: 'HRA exemption calculator',
    description: 'Work out your exempt House Rent Allowance from rent, basic pay and city.',
    path: '/money/hra/',
  },
  'money:capital-gains': {
    title: 'Property capital gains calculator',
    description: 'Compare 12.5% without indexation against 20% with indexation.',
    path: '/money/capital-gains/',
  },
  'money:solar-payback': {
    title: 'Rooftop solar payback calculator',
    description: 'Estimate PM Surya Ghar subsidy, net cost and payback years.',
    path: '/money/solar-payback/',
  },
  'documents:pdf-merge': {
    title: 'Merge PDF (in your browser)',
    description: 'Combine deeds, tax receipts and ID scans into one PDF without uploading files.',
    path: '/pdf/merge/',
  },
  'documents:ocr': {
    title: 'Extract text from PDF (OCR)',
    description: 'Pull searchable text out of scanned land records and agreements on your device.',
    path: '/pdf/extract-text/',
  },
  'dev-tools:unit-converter': {
    title: 'Unit and land area converter',
    description: 'Convert square feet, square metres, acres, hectares, guntha and cent.',
    path: '/dev-tools/unit-converter/',
  },
  'data:mandi': {
    title: 'Mandi prices and MSP data',
    description: 'Browse crop MSP and mandi prices on oriz.in/data.',
    path: '/data/mandi/',
  },
};

function labelFromSlug(slug: string): string {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function resolveToolLink(app: string, tool: string): ToolInfo {
  const key = `${app}:${tool}`;
  const found = KNOWN[key];
  if (found) {
    return {
      app,
      tool,
      title: found.title,
      description: found.description,
      href: `${ORIGIN}${found.path}`,
    };
  }
  const safeApp = app.replace(/[^a-z0-9-]/gi, '');
  const safeTool = tool.replace(/[^a-z0-9-]/gi, '');
  return {
    app,
    tool,
    title: labelFromSlug(tool),
    description: `Open the ${labelFromSlug(tool).toLowerCase()} tool on oriz.in.`,
    href: `${ORIGIN}/${safeApp}/${safeTool}/`,
  };
}
