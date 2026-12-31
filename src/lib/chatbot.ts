import { FOREX_GLOSSARY } from '../data/glossary';
import { app, isFirebaseConfigured } from './firebase';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'ai' | 'kb';
  links?: Array<{ label: string; url: string }>;
}

export const QUICK_PROMPTS: string[] = [
  'Where is my saved receipt?',
  'What is margin vs max loss?',
  'How to report unauthorised forex?',
  'What is Reverse Position Sizer?',
  'Explain FOMO & cooling-off',
];

const HELPLINE_LINKS = [
  { label: 'SEBI SCORES (Grievance Portal)', url: 'https://scores.sebi.gov.in/' },
  { label: 'RBI Alert List (Unauthorised Platforms)', url: 'https://www.rbi.org.in/scripts/Bs_viewcontent.aspx?Id=4235' },
  { label: 'RBI Kehta Hai (Fraud Awareness)', url: 'https://rbikehtahai.rbi.org.in/' },
  { label: 'NSE Currency Derivatives', url: 'https://www.nseindia.com/products-services/currency-derivatives' },
];

interface KbAnswer {
  text: string;
  links?: Array<{ label: string; url: string }>;
}

export function matchBuiltInKnowledge(raw: string): KbAnswer {
  const q = raw.trim().toLowerCase();

  // 1. Trading advice / buy/sell refusal (highest safety priority!)
  if (
    q.includes('should i buy') ||
    q.includes('should i sell') ||
    q.includes('predict') ||
    q.includes('tip') ||
    q.includes('signal') ||
    q.includes('profit guarantee')
  ) {
    return {
      text: 'I cannot recommend buying/selling, predict prices, or promise profits. TradeShield AI is strictly for **investor education and paper trading**. Use the **Check** screen to calculate your planned INR loss, Reward : Risk ratio, and behavioural indicators before making any simulated decision.',
    };
  }

  // 2. Helpline / Complaint / Unauthorised / Fraud / Scam / Delta
  if (
    q.includes('helpline') ||
    q.includes('scam') ||
    q.includes('fraud') ||
    q.includes('unauthorised') ||
    q.includes('unauthorized') ||
    q.includes('complaint') ||
    q.includes('report') ||
    q.includes('scores') ||
    q.includes('alert list') ||
    q.includes('delta') ||
    q.includes('offshore') ||
    q.includes('support')
  ) {
    return {
      text: 'Under FEMA, Indian residents may undertake forex transactions only with RBI-authorised persons on authorised platforms or recognised stock exchanges. If you spot a suspicious tip channel, offshore forex/CFD app, or need grievance redressal against a SEBI-registered intermediary, use these official portals (remember: absence from the RBI Alert List does NOT prove authorisation):',
      links: HELPLINE_LINKS,
    };
  }

  // 3. Receipt / Journal / PDF support (no bare "where" trap!)
  if (q.includes('receipt') || q.includes('saved') || q.includes('kaha') || q.includes('pdf') || (q.includes('where') && q.includes('journal'))) {
    return {
      text: 'Your saved receipts appear immediately in the **Journal** tab (2nd tab on the sidebar/bottom bar). For signed-in accounts, they are stored in Cloud Firestore under `users/{uid}/receipts` and sync across devices. Tap **View receipt** or **PDF** on any card to re-download the PDF.',
    };
  }

  // 3. Reverse position sizer
  if (q.includes('reverse') || q.includes('sizer') || q.includes('budget') || q.includes('safe lot')) {
    return {
      text: 'On the **Check** screen, scroll to **Reverse Position Sizer (Risk → Safe Lots)**. Enter your entry, stop-loss, and maximum rupee risk budget (e.g., ₹500). TradeShield AI uses `Math.floor(budget ÷ lossPerLot)` to show the largest safe whole lot count, and tapping **Apply** fills it in automatically.',
    };
  }

  // 4. CSV import
  if (q.includes('csv') || q.includes('import') || q.includes('upload')) {
    return {
      text: 'You can import your own CSV in two places:\n1. **Journal → Import CSV**: imports trade rows (`timestamp,instrument,direction,entry,stop,target,lots,costsInr,emotion,outcome,realizedPnlInr,rationale`).\n2. **Check → Price & Levels Chart → CSV**: plots your own historical `time,price` series.',
    };
  }

  // 5. Simulator / drawdown / insights
  if (q.includes('simulator') || q.includes('streak') || q.includes('drawdown') || q.includes('gap') || q.includes('insight')) {
    return {
      text: 'Open the **Insights** tab to view Open Exposure by Pair, Paper Drawdown History, Behaviour Flags triggered, and the **What-If Gap & Losing-Streak Simulator** — adjust streak length, lots, stop distance, and extra slippage to see how losses stack against your daily limit.',
    };
  }

  // 6. Dark mode / theme / profile / cloud sync
  if (q.includes('dark') || q.includes('light') || q.includes('theme') || q.includes('sync') || q.includes('profile') || q.includes('login') || q.includes('sign out')) {
    return {
      text: 'Click **Profile** in the sidebar footer to view your live discipline stats (`Checks Logged`, `Limit-Safe Rate %`), change theme (`Light` / `Dark` / `System`), adjust daily loss/exposure limits, or toggle AI Explanations. All your data syncs in real time across devices via Cloud Firestore.',
    };
  }

  // 7. Playbook / Learn / Checklist / Glossary
  if (q.includes('learn') || q.includes('playbook') || q.includes('quiz') || q.includes('chapter') || q.includes('glossary') || q.includes('checklist')) {
    return {
      text: 'Open **Learn** for the 8-chapter Apple Books–style **Risk Playbook** (each chapter has key takeaways + a quick check quiz), an interactive **Pre-Trade Safety Checklist**, a searchable **108-term Forex Glossary**, and **18 official RBI/SEBI/NSE/NISM links**. Your progress syncs to Firestore automatically!',
    };
  }

  // 8. Margin vs max loss
  if (q.includes('margin') && (q.includes('loss') || q.includes('max') || q.includes('vs'))) {
    return {
      text: '**Margin is NOT your maximum possible loss.** Margin is only a deposit required to hold a derivative position. Actual loss depends on the full notional size, stop distance, costs, and any slippage or overnight gap. Always size trades by your planned rupee loss at stop-loss.',
    };
  }

  // 10. Direct match against the 108-term Forex Glossary!
  const glossaryMatches = FOREX_GLOSSARY.filter((g) => {
    const t = g.term.toLowerCase();
    return q.includes(t) || t.split(/[\s(/)-]+/).some((w) => w.length >= 4 && q.includes(w));
  });
  if (glossaryMatches.length > 0) {
    const top = glossaryMatches.slice(0, 2);
    return {
      text: top.map((g) => `**${g.term}** (${g.category}): ${g.definition}`).join('\n\n'),
    };
  }

  // Default helpful menu
  return {
    text: 'I am **ShieldBot**, your TradeShield AI help & education assistant! I can help you with:\n• Finding saved receipts & downloading PDFs\n• Explaining any of our **108+ forex terms** (e.g., Margin, Pip, FEMA, FOMO, Gap Risk)\n• Using the **Reverse Position Sizer**, **CSV Import**, **Risk Playbook**, or **What-If Simulator**\n• Official **RBI / SEBI SCORES** helpline & verification links\n\n*(Education & support only — no buy/sell advice or price predictions.)*',
    links: HELPLINE_LINKS.slice(0, 2),
  };
}

export async function askShieldBot(question: string, aiEnabled: boolean): Promise<ChatMessage> {
  const kb = matchBuiltInKnowledge(question);
  const id = `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (!aiEnabled || !isFirebaseConfigured || !app) {
    return { id, role: 'assistant', text: kb.text, source: 'kb', links: kb.links };
  }

  try {
    const { getAI, getGenerativeModel, GoogleAIBackend } = await import('firebase/ai');
    const ai = getAI(app, { backend: new GoogleAIBackend() });
    const modelName = (import.meta.env.VITE_FIREBASE_AI_MODEL as string | undefined) || 'gemini-2.5-flash';
    const model = getGenerativeModel(ai, { model: modelName });

    const prompt = [
      'You are ShieldBot, the in-app help, investor-education, and regulatory-awareness assistant for TradeShield AI (NISM Ideathon 2026).',
      'Hard rules: NEVER give buy/sell calls, NEVER predict prices, NEVER promise profits, NEVER recommend offshore forex/CFD apps or brokers, and NEVER perform critical money math (tell the user to use the deterministic Check screen calculator).',
      'Reply in 2-4 concise, helpful, calm sentences. If the user writes in Hindi/Hinglish, reply in simple Hinglish.',
      'App guide: Check (risk calculator, reverse position sizer, simulated chart, Save receipt), Journal (saved receipts, PDF export, CSV import, one-tap outcomes), Insights (exposure/drawdown charts, What-If Gap & Losing-Streak Simulator), Learn (8-chapter playbook, quizzes, 108-term glossary, 18 official links), Profile (theme, limits, AI toggle, sign out).',
      `User question: ${question}`,
    ].join('\n');

    const res = await model.generateContent(prompt);
    const text = res.response.text().trim();
    if (!text) {
      return { id, role: 'assistant', text: kb.text, source: 'kb', links: kb.links };
    }
    return { id, role: 'assistant', text, source: 'ai', links: kb.links };
  } catch {
    return { id, role: 'assistant', text: kb.text, source: 'kb', links: kb.links };
  }
}
