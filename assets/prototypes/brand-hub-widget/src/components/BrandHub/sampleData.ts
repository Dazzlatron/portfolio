import type { IBrand, IBrandCategory, IDocumentCategory, ILinkCategory } from '../../models/IBrand';

// Logo images live in src/assets/logos. Importing them gives back a URL string.
import costarGroupLogo from '../../assets/logos/brand-costargroup.svg';
import costarLogo from '../../assets/logos/brand-costar.png';
import loopnetLogo from '../../assets/logos/brand-loopnet.png';
import homesLogo from '../../assets/logos/brand-homes.png';
import apartmentsLogo from '../../assets/logos/brand-apartments.png';
import matterportLogo from '../../assets/logos/brand-matterport.png';
import domainLogo from '../../assets/logos/brand-domain.png';
import tenxLogo from '../../assets/logos/brand-tenx.png';
import strLogo from '../../assets/logos/brand-str.png';
import bizBuySellLogo from '../../assets/logos/brand-biz-buy-sell.svg';
import landLogo from '../../assets/logos/brand-land-com.svg';
import cremLogo from '../../assets/logos/brand-CREM.svg';
import thomasDailyLogo from '../../assets/logos/brand-thomasdaily.png';
import bureauxLogo from '../../assets/logos/brand-bureaux.png';
import businessImmoLogo from '../../assets/logos/brand-businessimmo.png';
import onTheMarketLogo from '../../assets/logos/brand-onthemarket.png';
import visualLeaseLogo from '../../assets/logos/brand-visual-lease.svg';
import zondaLogo from '../../assets/logos/brand-zonda.svg';

const marketing: IDocumentCategory = {
  kind: 'documents',
  id: 'marketing',
  label: 'Marketing Assets',
  description: 'Logos, Teams backgrounds, Social imagery, Canva',
  documents: [
    { id: 'm1', name: 'Brand-Guidelines-2026.pdf', fileType: 'pdf',
      sizeBytes: 76000000, modified: '2026-10-14T10:00:00Z', url: '#' },
    { id: 'm2', name: 'Pitch-Deck.ppt', fileType: 'ppt',
      sizeBytes: 1600000, modified: '2026-11-20T09:00:00Z', url: '#' },
    { id: 'm3', name: 'Logos', fileType: 'folder',
      modified: '2026-09-02T14:30:00Z', url: '#' },
    { id: 'm4', name: 'Teams Background', fileType: 'image',
      sizeBytes: 1600000, modified: '2026-11-02T11:15:00Z', url: '#' },
    { id: 'm5', name: 'Social-Templates.doc', fileType: 'doc',
      sizeBytes: 540000, modified: '2026-08-19T16:45:00Z', url: '#' },
  ],
};

const sales: IDocumentCategory = {
  kind: 'documents',
  id: 'sales',
  label: 'Sales Enablement',
  description: 'Pitch decks, one-pagers, talk tracks',
  documents: [
    { id: 's1', name: 'Sales-One-Pager.pdf', fileType: 'pdf',
      sizeBytes: 820000, modified: '2026-11-10T08:30:00Z', url: '#' },
    { id: 's2', name: 'Talk-Track-Q4.doc', fileType: 'doc',
      sizeBytes: 240000, modified: '2026-10-28T15:00:00Z', url: '#' },
  ],
};

const research: IDocumentCategory = {
  kind: 'documents',
  id: 'research',
  label: 'Research',
  description: 'Market reports, analytics, data sheets',
  documents: [
    { id: 'r1', name: 'Market-Report-Q3.pdf', fileType: 'pdf',
      sizeBytes: 3200000, modified: '2026-10-05T09:00:00Z', url: '#' },
    { id: 'r2', name: 'Vacancy-Data.xls', fileType: 'xls',
      sizeBytes: 450000, modified: '2026-11-12T13:20:00Z', url: '#' },
    { id: 'r3', name: 'Trends Dashboard', fileType: 'analytics',
      modified: '2026-11-25T10:00:00Z', url: '#' },
  ],
};

const hub = (name: string): ILinkCategory => ({
  kind: 'link',
  id: 'hub',
  label: `${name} Hub`,
  description: `Everything ${name}`,
  url: '#',
});

// Small helper so each brand below stays on one line
const brand = (
  id: string,
  name: string,
  logoUrl: string,
  categories: IBrandCategory[]
): IBrand => ({ id, name, logoUrl, categories });

// The 18 brands from the design, with a deliberate mix of shapes:
// three cards, two, one, link only, and empty.
export const sampleBrands: IBrand[] = [
  brand('costar-group', 'CoStar Group', costarGroupLogo, [marketing, sales, hub('CoStar Group')]),
  brand('costar', 'CoStar', costarLogo, [marketing, sales, research, hub('CoStar')]),
  brand('loopnet', 'LoopNet', loopnetLogo, [marketing, sales, hub('LoopNet')]),
  brand('homes', 'Homes.com', homesLogo, [hub('Homes.com')]),
  brand('apartments', 'Apartments.com', apartmentsLogo, [marketing, sales,  hub('Apartments.com')]),
  brand('matterport', 'Matterport', matterportLogo, [marketing, hub('Matterport')]),
  brand('domain', 'Domain', domainLogo, [marketing, hub('Domain')]),
  brand('tenx', 'Ten-X', tenxLogo, [sales, hub('Ten-X')]),
  brand('str', 'STR', strLogo, [marketing, sales, hub('STR')]),
  brand('bizbuysell', 'BizBuySell', bizBuySellLogo, [marketing, hub('BizBuySell')]),
  brand('land', 'Land.com', landLogo, [marketing, sales, hub('Land.com')]),
  brand('costar-rem', 'CoStar Real Estate Manager', cremLogo, [sales, hub('CoStar REM')]),
  brand('thomas-daily', 'Thomas Daily', thomasDailyLogo, [marketing, hub('THOMAS DAILY')]),
  brand('bureaux-locaux', 'Bureaux Locaux', bureauxLogo, [marketing, sales, hub('BureauxLocaux')]),
  brand('business-immo', 'Business Immo', businessImmoLogo, [sales, hub('Business Immo')]),
  brand('onthemarket', 'OnTheMarket', onTheMarketLogo, [marketing, sales, hub('OnTheMarket')]),
  brand('visual-lease', 'Visual Lease', visualLeaseLogo, [marketing, sales, hub('Visual Lease')]),
  brand('zonda', 'Zonda', zondaLogo, [marketing, hub('Zonda')]),
];