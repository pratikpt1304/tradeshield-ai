export interface ChapterQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PlaybookChapter {
  id: string;
  number: string;
  category: 'Core Mechanics' | 'Risk & Costs' | 'Safety & Regulation' | 'Economic Events';
  readMinutes: number;
  title: string;
  subtitle: string;
  gradient: string;
  summary: string;
  paragraphs: string[];
  keyTakeaways: string[];
  example?: string;
  quiz: ChapterQuiz;
}

export const PLAYBOOK_CHAPTERS: PlaybookChapter[] = [
  {
    id: 'leverage-margin',
    number: '01',
    category: 'Core Mechanics',
    readMinutes: 3,
    title: 'Leverage & Margin Basics',
    subtitle: 'Why margin is never your maximum loss',
    gradient: 'linear-gradient(145deg, #0EA5E9 0%, #0A6CFF 55%, #1E3A8A 100%)',
    summary:
      'Leverage lets you control a large currency notional value with a much smaller margin deposit — magnifying both gains and losses.',
    paragraphs: [
      'Margin is a good-faith deposit required to open or hold a derivative contract. It is NOT a cap on how much you can lose.',
      'Beginners often size trades by asking "how many lots can my margin buy?" Instead, calculate your rupee loss if the market reaches your stop-loss, and size strictly from that risk budget.',
    ],
    keyTakeaways: [
      'A 1% move in USD/INR (~₹0.86) on 10 lots (10,000 USD) equals ₹8,600 — far larger than typical intraday margin percentage.',
      'Sharp market moves can exceed initial margin and trigger margin calls.',
    ],
    example: '10 lots USD/INR ≈ ₹8,62,500 notional. A ₹0.25 move against you is ₹2,500 before costs.',
    quiz: {
      question: 'If you deposit ₹5,000 margin to control ₹1,72,500 notional exposure, what is your maximum possible loss?',
      options: [
        'Strictly capped at ₹5,000',
        'It can exceed ₹5,000 if the market moves sharply',
        'Always ₹0 if you use leverage',
      ],
      correctIndex: 1,
      explanation: 'Margin is only a deposit — not a loss cap. Losses scale with the full notional size.',
    },
  },
  {
    id: 'spread-costs',
    number: '02',
    category: 'Risk & Costs',
    readMinutes: 2,
    title: 'Spreads, Slippage & Costs',
    subtitle: 'The silent drag on frequent trading',
    gradient: 'linear-gradient(145deg, #14B8A6 0%, #0284C7 60%, #0F172A 100%)',
    summary:
      'Every entry and exit pays the bid–ask spread plus brokerage, exchange charges, statutory levies, and GST.',
    paragraphs: [
      'Even when the market ends flat, round-trip costs chip away at your capital. The smaller your target move, the larger those costs are as a percentage of potential reward.',
      'Cross-currency pairs and far-month expiries typically carry wider spreads than liquid near-month USD/INR contracts.',
    ],
    keyTakeaways: [
      'Always include round-trip costs inside both Planned Loss and Potential Reward.',
      'Overtrading compounds costs faster than most beginners expect.',
    ],
    example: 'Paying ₹90 round-trip costs on a ₹250 gross target consumes 36% of your reward immediately.',
    quiz: {
      question: 'What happens to your true Reward : Risk ratio when you forget to include brokerage and spread costs?',
      options: [
        'It looks artificially better than reality',
        'It looks worse than reality',
        'Costs do not affect Reward : Risk',
      ],
      correctIndex: 0,
      explanation: 'Costs add to planned loss and subtract from reward, so ignoring them overstates Reward : Risk.',
    },
  },
  {
    id: 'gap-risk',
    number: '03',
    category: 'Risk & Costs',
    readMinutes: 3,
    title: 'Gap Risk & Market Hours',
    subtitle: 'Why stop-loss orders can slip overnight',
    gradient: 'linear-gradient(145deg, #6366F1 0%, #4338CA 58%, #1E1B4B 100%)',
    summary:
      'Currency markets react globally outside Indian exchange hours (09:00–17:00 IST for INR pairs). Prices can jump straight past your stop at the next open.',
    paragraphs: [
      'A stop-loss marks the price where you plan to exit — it is NOT a guarantee of the exact fill price during fast news moves or overnight gaps.',
      'Major US or European data releases often occur late in the evening IST, impacting USD/INR and cross pairs before the morning session opens.',
    ],
    keyTakeaways: [
      'A stop at 86.00 does not prevent a fill at 85.75 if the market gaps down overnight.',
      'Cross-currency pairs trade until 19:30 IST, while INR pairs close at 17:00 IST.',
    ],
    example: 'A 0.25 overnight gap on 4 lots USD/INR adds ₹1,000 extra loss beyond your planned stop.',
    quiz: {
      question: 'You hold a BUY USD/INR position overnight with a stop at 86.00. It opens at 85.70. What happens?',
      options: [
        'The exchange guarantees a fill at 86.00',
        'You may be filled around 85.70 (larger loss than planned)',
        'The trade is automatically cancelled',
      ],
      correctIndex: 1,
      explanation: 'During a gap open, stop orders execute at the next available market price, increasing actual loss.',
    },
  },
  {
    id: 'behaviour-biases',
    number: '04',
    category: 'Core Mechanics',
    readMinutes: 3,
    title: 'Behavioural Biases',
    subtitle: 'Spotting FOMO, urgency & revenge sizing',
    gradient: 'linear-gradient(145deg, #F59E0B 0%, #D97706 55%, #7C2D12 100%)',
    summary:
      'Most large retail drawdowns come from emotional decisions after a loss or sudden price spike — not from a single bad chart reading.',
    paragraphs: [
      'Increasing lot size immediately after a loss ("revenge sizing") tries to recover quickly, but dramatically amplifies drawdown risk when emotions are high.',
      'TradeShield AI flags patterns like FOMO tags, rapid entries within your cooling-off window, and size-ups after losses. These are objective indicators, never clinical diagnoses.',
    ],
    keyTakeaways: [
      'Writing a one-line rationale before saving a receipt forces calm System-2 thinking.',
      'Respecting a 20–30 minute cooling-off window breaks impulsive streaks.',
    ],
    example: 'Doubling from 1 lot to 2 lots after a loss means one more loss wipes out twice as much capital.',
    quiz: {
      question: 'Why does increasing position size right after a losing trade increase risk?',
      options: [
        'It guarantees you recover faster',
        'It compounds drawdowns while decision quality may be emotional',
        'It reduces brokerage fees to zero',
      ],
      correctIndex: 1,
      explanation: 'Sizing up after a loss magnifies variance and emotional stress during losing streaks.',
    },
  },
  {
    id: 'unauthorised-platforms',
    number: '05',
    category: 'Safety & Regulation',
    readMinutes: 3,
    title: 'Unauthorised Platform Red Flags',
    subtitle: 'Stay FEMA-safe and verify before trusting',
    gradient: 'linear-gradient(145deg, #EF4444 0%, #DC2626 55%, #450A0A 100%)',
    summary:
      'Under FEMA, Indian residents may undertake forex transactions only with RBI-authorised persons for permitted purposes on authorised platforms or recognised exchanges.',
    paragraphs: [
      'Online ads and social-media groups often blur the line between regulated Indian exchange currency derivatives and unauthorised offshore leveraged forex/CFD apps.',
      'Always verify directly via official RBI and recognised exchange resources. Remember: absence from the RBI Alert List does NOT by itself prove a platform is authorised.',
    ],
    keyTakeaways: [
      'Red flag: Guaranteed profit promises, "risk-free" copy trading, or Telegram tip channels.',
      'Red flag: Offshore apps offering 1:100 or 1:500 CFD leverage or asking for personal UPI/crypto deposits.',
    ],
    quiz: {
      question: 'If a foreign forex app is NOT listed on the RBI Alert List, is it automatically authorised in India?',
      options: [
        'Yes — unlisted means safe and approved',
        'No — absence from the Alert List does not prove authorisation',
        'Only if it offers high leverage',
      ],
      correctIndex: 1,
      explanation: 'RBI explicitly warns that absence from the Alert List does not prove a platform is authorised under FEMA.',
    },
  },
  {
    id: 'macro-events',
    number: '06',
    category: 'Economic Events',
    readMinutes: 3,
    title: 'Economic Events Playbook',
    subtitle: 'RBI MPC, US Fed, CPI & NFP releases',
    gradient: 'linear-gradient(145deg, #8B5CF6 0%, #6D28D9 58%, #2E1065 100%)',
    summary:
      'Interest rate decisions, inflation prints, and jobs reports can widen spreads and drive sudden two-way volatility in currency pairs.',
    paragraphs: [
      'RBI Monetary Policy (MPC) announcements directly influence INR yields and expectations around domestic growth and inflation.',
      'Global USD strength responds sharply to US CPI inflation, Non-Farm Payrolls (NFP), and Federal Reserve guidance — often impacting USD/INR, EUR/USD, and USD/JPY.',
    ],
    keyTakeaways: [
      'Surprises versus market consensus drive larger moves than expected headlines.',
      'Checking the economic calendar before holding overnight reduces avoidable gap surprises.',
    ],
    quiz: {
      question: 'What commonly happens to bid–ask spreads right before a major central bank announcement?',
      options: [
        'They disappear completely',
        'They often widen as liquidity thins out',
        'They remain guaranteed fixed forever',
      ],
      correctIndex: 1,
      explanation: 'Market makers widen spreads ahead of high-impact news to account for sudden price jumps.',
    },
  },
  {
    id: 'position-sizing',
    number: '07',
    category: 'Core Mechanics',
    readMinutes: 3,
    title: 'Position Sizing & the 1% Rule',
    subtitle: 'Decide risk first, let that pick your lots',
    gradient: 'linear-gradient(145deg, #06B6D4 0%, #0284C7 58%, #0C4A6E 100%)',
    summary:
      'Disciplined traders never start by guessing lot size — they start by choosing the maximum rupee loss they can tolerate on one idea.',
    paragraphs: [
      'A classic educational rule of thumb is risking only a small fixed fraction (such as 0.5% to 1%) of learning capital on a single paper trade. That way even a string of 5 losses leaves your account intact.',
      'Once you know your stop distance in rupees per lot (including estimated costs), dividing your risk budget by per-lot risk tells you the largest lot count that fits your plan.',
    ],
    keyTakeaways: [
      'Lots ≈ Risk Budget ÷ (Stop Distance × Units × FX Rate + Per-Lot Costs).',
      'Smaller size keeps emotions calm and makes following a stop-loss far easier.',
    ],
    example: 'Risk budget ₹600 with ₹300 planned loss per lot → maximum 2 lots.',
    quiz: {
      question: 'With a ₹1,000 max risk budget and ₹500 loss per lot (incl. costs), how many lots fit your plan?',
      options: ['2 lots', '5 lots', '10 lots'],
      correctIndex: 0,
      explanation: '₹1,000 ÷ ₹500 per lot = 2 lots maximum to stay within your planned risk budget.',
    },
  },
  {
    id: 'trading-plan',
    number: '08',
    category: 'Safety & Regulation',
    readMinutes: 2,
    title: 'Writing a Decision Plan',
    subtitle: 'How Risk Receipts turn habits into data',
    gradient: 'linear-gradient(145deg, #10B981 0%, #059669 58%, #064E3B 100%)',
    summary:
      'A good trade is measured by whether you followed your written rules — not solely by whether it ended in a win or loss.',
    paragraphs: [
      'Before entering any simulation, write down three essentials: why you are taking it, where you will exit if wrong (stop), and what emotional state you are in.',
      'Comparing saved Risk & Behaviour Receipts with actual outcomes in your Journal reveals patterns you would never notice from memory alone.',
    ],
    keyTakeaways: [
      'A losing trade that followed your rules is still a disciplined decision.',
      'A winning trade entered on FOMO reinforces dangerous habits.',
    ],
    quiz: {
      question: 'What is the main purpose of saving a Risk & Behaviour Receipt before acting?',
      options: [
        'To guarantee the trade makes a profit',
        'To record your rationale, assumptions, loss estimate, and warnings for honest review',
        'To replace a regulated broker or adviser',
      ],
      correctIndex: 1,
      explanation: 'Receipts measure decision quality and rule adherence, never guaranteeing safety or profit.',
    },
  },
];

export interface OfficialResource {
  label: string;
  url: string;
  note: string;
  group: 'RBI & FEMA' | 'SEBI & NISM' | 'Exchanges & Benchmarks' | 'Global & Education';
}

export const OFFICIAL_RESOURCES: OfficialResource[] = [
  // RBI & FEMA
  {
    group: 'RBI & FEMA',
    label: 'RBI — Foreign Exchange Transactions FAQs',
    url: 'https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=146',
    note: 'Permitted forex purposes and authorised routes under FEMA.',
  },
  {
    group: 'RBI & FEMA',
    label: 'RBI — Forex Authorisation Information',
    url: 'https://www.rbi.org.in/scripts/bs_viewcontent.aspx?Id=624',
    note: 'Check authorised electronic trading platforms (ETPs) and guidance.',
  },
  {
    group: 'RBI & FEMA',
    label: 'RBI — Alert List (Unauthorised Forex Platforms)',
    url: 'https://www.rbi.org.in/scripts/Bs_viewcontent.aspx?Id=4235',
    note: 'Public alert list — absence from this list does NOT prove authorisation.',
  },
  {
    group: 'RBI & FEMA',
    label: 'RBI — Monetary Policy Committee (MPC)',
    url: 'https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx',
    note: 'Official repo rate statements, policy rationale, and press releases.',
  },
  {
    group: 'RBI & FEMA',
    label: 'RBI — Reference Rates & Market Data',
    url: 'https://www.rbi.org.in/scripts/ReferenceRateArchive.aspx',
    note: 'Historical official reference exchange-rate archive.',
  },
  {
    group: 'RBI & FEMA',
    label: 'RBI — Kehta Hai (Financial Awareness)',
    url: 'https://rbikehtahai.rbi.org.in/',
    note: 'Public awareness portal warning against frauds and unauthorised schemes.',
  },

  // SEBI & NISM
  {
    group: 'SEBI & NISM',
    label: 'NISM — Ideathon 2026',
    url: 'https://www.nism.ac.in/ideathon/',
    note: 'Official competition portal for informed investing and investor behaviour.',
  },
  {
    group: 'SEBI & NISM',
    label: 'NISM — Investor Education & Certification',
    url: 'https://www.nism.ac.in/',
    note: 'National Institute of Securities Markets learning modules and courses.',
  },
  {
    group: 'SEBI & NISM',
    label: 'SEBI — Official Website',
    url: 'https://www.sebi.gov.in/',
    note: 'Circulars, regulations, market updates, and investor protection notices.',
  },
  {
    group: 'SEBI & NISM',
    label: 'SEBI — Investor Education Portal',
    url: 'https://investor.sebi.gov.in/',
    note: 'Beginner guides on derivatives, risk disclosures, and safe investing.',
  },
  {
    group: 'SEBI & NISM',
    label: 'SEBI — SCORES Grievance Redressal',
    url: 'https://scores.sebi.gov.in/',
    note: 'Official portal to lodge complaints against SEBI-registered intermediaries.',
  },
  {
    group: 'SEBI & NISM',
    label: 'SEBI — Recognised Intermediaries Check',
    url: 'https://www.sebi.gov.in/intermediaries.html',
    note: 'Verify whether a broker or adviser holds active SEBI registration.',
  },

  // Exchanges & Benchmarks
  {
    group: 'Exchanges & Benchmarks',
    label: 'NSE — Currency Derivatives',
    url: 'https://www.nseindia.com/products-services/currency-derivatives',
    note: 'Official contract specifications, lot sizes, tick sizes, and trading hours.',
  },
  {
    group: 'Exchanges & Benchmarks',
    label: 'NSE — Investor Education (NCFM)',
    url: 'https://www.nseindia.com/learn/self-study-ncfm-modules',
    note: 'Structured self-study modules on currency and derivatives risk.',
  },
  {
    group: 'Exchanges & Benchmarks',
    label: 'BSE — Currency Derivatives',
    url: 'https://www.bseindia.com/markets/currencyDerivatives/CurrencyDerivatives.aspx',
    note: 'Recognised exchange specifications for INR and cross-currency contracts.',
  },
  {
    group: 'Exchanges & Benchmarks',
    label: 'FBIL — Financial Benchmarks India',
    url: 'https://www.fbil.org.in/',
    note: 'Independent administrator for Indian reference exchange rates (USD/INR, EUR/INR, GBP/INR, JPY/INR).',
  },

  // Global & Education
  {
    group: 'Global & Education',
    label: 'BIS — Triennial FX Market Survey',
    url: 'https://www.bis.org/statistics/rpfx22.htm',
    note: 'Global central bank research on FX liquidity, spreads, and turnover.',
  },
  {
    group: 'Global & Education',
    label: 'US Federal Reserve — Monetary Policy',
    url: 'https://www.federalreserve.gov/monetarypolicy.htm',
    note: 'FOMC decisions and statements driving global USD volatility.',
  },
];

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export const FOREX_GLOSSARY: GlossaryTerm[] = [
  {
    term: 'Lot Size',
    definition: 'Standardised contract quantity per lot (e.g., 1,000 USD for USD/INR, or 100,000 JPY for JPY/INR).',
  },
  {
    term: 'Tick Size',
    definition: 'Minimum allowed price movement for a contract (₹0.0025 for INR pairs, 0.0001 USD for EUR/USD).',
  },
  {
    term: 'Quote Unit',
    definition: 'Number of base-currency units a price represents (1 for most pairs; 100 for JPY/INR).',
  },
  {
    term: 'Notional Exposure',
    definition: 'Full market value controlled by your position (Entry × Units × FX rate to INR).',
  },
  {
    term: 'Margin',
    definition: 'Deposit required to hold a derivative position — NOT your maximum possible loss.',
  },
  {
    term: 'Spread',
    definition: 'Gap between buy (ask) and sell (bid) quotes; an immediate built-in cost on entry/exit.',
  },
  {
    term: 'Slippage',
    definition: 'Difference between your expected stop/entry price and the actual executed price.',
  },
  {
    term: 'Gap Risk',
    definition: 'Risk that price jumps past your stop-loss between market close and next open.',
  },
  {
    term: 'Reward : Risk (R:R)',
    definition: 'Potential net reward divided by planned net loss after estimated costs.',
  },
  {
    term: 'Drawdown',
    definition: 'Peak-to-trough drop in cumulative paper P&L; measures downside pain during losing streaks.',
  },
  {
    term: 'FEMA',
    definition: 'Foreign Exchange Management Act — governs permitted forex transactions for Indian residents.',
  },
  {
    term: 'ETP',
    definition: 'Electronic Trading Platform — must be RBI-authorised for permitted OTC forex transactions.',
  },
];

export const SAFETY_CHECKLIST: string[] = [
  'I verified this instrument and platform are permitted under Indian rules.',
  'I set my stop-loss and calculated exact INR loss BEFORE thinking about reward.',
  'My planned loss fits comfortably inside my personal daily loss limit.',
  'I am NOT acting on urgency, FOMO, a social-media tip, or trying to recover a recent loss.',
  'I checked for upcoming RBI / US Fed / CPI / NFP news that could widen spreads or gap price.',
];
