export interface LearnCard {
  id: string;
  category: 'Core Mechanics' | 'Risk & Costs' | 'Safety & Regulation' | 'Economic Events';
  title: string;
  summary: string;
  keyTakeaways: string[];
  example?: string;
}

export const LEARN_CARDS: LearnCard[] = [
  {
    id: 'leverage',
    category: 'Core Mechanics',
    title: 'Leverage magnifies both gains and losses',
    summary:
      'Leverage lets you control a large currency notional value with a much smaller margin deposit. Small exchange-rate moves create large percentage swings on your capital.',
    keyTakeaways: [
      'A 1% move in USD/INR (~₹0.86) on 10 lots (10,000 USD) equals ₹8,600 — far larger than a typical intraday margin percentage.',
      'Always size positions by your planned rupee loss at stop-loss, never by how much margin your account can afford.',
    ],
    example: '10 lots USD/INR ≈ ₹8,62,500 notional. A ₹0.25 move against you is ₹2,500 before costs.',
  },
  {
    id: 'margin',
    category: 'Core Mechanics',
    title: 'Margin is NOT your maximum possible loss',
    summary:
      'Margin is a good-faith deposit required to hold a derivative position, not a cap on how much you can lose. Sharp moves can exceed initial margin and trigger margin calls.',
    keyTakeaways: [
      'Stop-loss orders help plan exits, but do not guarantee exact execution prices during fast markets.',
      'Keep reserve liquidity and stick to personal daily loss limits.',
    ],
  },
  {
    id: 'spread',
    category: 'Risk & Costs',
    title: 'Bid–ask spread and transaction costs',
    summary:
      'Every trade pays the spread (difference between buy and sell quotes) plus brokerage, exchange charges, STT/stamp duty where applicable, and GST.',
    keyTakeaways: [
      'Frequent trading compounds costs even when your directional view is flat.',
      'Cross-currency pairs or illiquid expiries often have wider spreads than near-month USD/INR.',
    ],
  },
  {
    id: 'gap-risk',
    category: 'Risk & Costs',
    title: 'Slippage & overnight gap risk',
    summary:
      'Currency markets react to global news outside Indian exchange hours (09:00–17:00 IST for INR pairs). Prices can jump past your stop level at the next open.',
    keyTakeaways: [
      'A stop at 86.00 does not prevent a fill at 85.75 if the market gaps down overnight.',
      'Major central bank announcements increase the chance of slippage.',
    ],
  },
  {
    id: 'unauthorised-platforms',
    category: 'Safety & Regulation',
    title: 'Warning signs of unauthorised forex platforms',
    summary:
      'Under FEMA, Indian residents may undertake forex transactions only with RBI-authorised persons and for permitted purposes on authorised electronic trading platforms or recognised stock exchanges.',
    keyTakeaways: [
      'Red flag: Guaranteed profit claims, "no-risk" copy trading, or social-media tip channels.',
      'Red flag: Offshore apps offering 1:100 or 1:500 CFD leverage or asking for personal UPI/crypto deposits.',
      'Red flag: Absence from the RBI Alert List does NOT by itself prove a platform is authorised.',
    ],
  },
  {
    id: 'rbi-policy',
    category: 'Economic Events',
    title: 'RBI Monetary Policy (MPC) decisions',
    summary:
      'Interest rate decisions and guidance from the Reserve Bank of India influence INR yields, capital flows, and currency volatility.',
    keyTakeaways: [
      'Higher relative interest rates can support a currency, though market surprises drive sharper moves than expected decisions.',
      'Spreads often widen right before and immediately after the announcement.',
    ],
  },
  {
    id: 'us-fed-cpi',
    category: 'Economic Events',
    title: 'US Fed rates, CPI inflation & NFP jobs data',
    summary:
      'Global USD strength is heavily sensitive to US inflation (CPI), Non-Farm Payrolls (NFP), and Federal Reserve guidance — often impacting USD/INR, EUR/USD, and USD/JPY at the next Indian market open.',
    keyTakeaways: [
      'Check the economic calendar before holding overnight paper or real positions.',
      'Volatility spikes can trigger stop-losses in both directions before a trend settles.',
    ],
  },
];

export const OFFICIAL_RESOURCES = [
  {
    label: 'RBI — Foreign Exchange Transactions FAQs',
    url: 'https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=146',
    note: 'Permitted forex purposes and authorised routes under FEMA.',
  },
  {
    label: 'RBI — Forex Authorisation Information',
    url: 'https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=624',
    note: 'Check authorised electronic trading platforms (ETPs) and Alert List.',
  },
  {
    label: 'NSE — Currency Derivatives',
    url: 'https://www.nseindia.com/products-services/currency-derivatives',
    note: 'Official contract specifications, lot sizes, tick sizes, and trading hours.',
  },
  {
    label: 'NISM — Investor Education & Ideathon',
    url: 'https://www.nism.ac.in/ideathon/',
    note: 'Educational resources on informed investing and investor behaviour.',
  },
];
