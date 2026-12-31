import type { BehaviourFlag, CalcSuccess, InstrumentConfig, TradeInput } from '../types/trade';
import { formatInr } from './calc';
import { app, isFirebaseConfigured } from './firebase';

export interface ExplanationResult {
  text: string;
  source: 'ai' | 'template';
  note?: string;
}

/**
 * Deterministic template explanation — always available offline, with AI off,
 * or if Firebase AI Logic returns an error or quota limit.
 */
export function buildTemplateExplanation(
  input: TradeInput,
  spec: InstrumentConfig,
  calc: CalcSuccess,
  flags: BehaviourFlag[],
): string {
  const parts: string[] = [];
  parts.push(
    `This ${input.direction} ${spec.code} paper-trade check covers ${input.lots} lot(s) (${calc.rawBaseUnits.toLocaleString('en-IN')} ${spec.base} notional base; ${formatInr(calc.notionalInr)} total notional exposure).`,
  );
  parts.push(
    `Under your stated stop-loss (${input.stop}) and target (${input.target}), estimated loss including simulated costs (${formatInr(calc.costsInr)}) is ${formatInr(calc.plannedLossInr)}, against a potential reward of ${formatInr(calc.plannedRewardInr)} (${calc.riskReward.toFixed(2)}:1 reward-to-risk).`,
  );
  if (flags.length === 0) {
    parts.push(
      'No behavioural or limit warning indicators were triggered for this check. Still verify your exit plan and remember that slippage or gaps can widen actual losses beyond your stop.',
    );
  } else {
    const names = flags.map((f) => f.title).join('; ');
    parts.push(
      `Caution — ${flags.length} indicator(s) triggered: ${names}. These are indicators, not diagnoses. Consider pausing to compare this setup with your written limits before taking any paper action.`,
    );
  }
  return parts.join(' ');
}

/**
 * Requests a plain-language explanation via Firebase AI Logic (Gemini Developer API).
 * Strictly read-only explainer: passes precomputed figures and never overrides limits.
 * Falls back cleanly to buildTemplateExplanation on any error, missing config, or when disabled.
 */
export async function generateRiskExplanation(
  input: TradeInput,
  spec: InstrumentConfig,
  calc: CalcSuccess,
  flags: BehaviourFlag[],
  aiEnabled: boolean,
): Promise<ExplanationResult> {
  const fallback = buildTemplateExplanation(input, spec, calc, flags);

  if (!aiEnabled) {
    return {
      text: fallback,
      source: 'template',
      note: 'AI explanations are turned off in Settings — showing built-in summary.',
    };
  }

  if (!isFirebaseConfigured || !app) {
    return {
      text: fallback,
      source: 'template',
      note: 'Firebase AI Logic not configured — showing built-in summary.',
    };
  }

  try {
    // Dynamic import keeps bundle light and avoids crashes if AI module isn't configured
    const { getAI, getGenerativeModel, GoogleAIBackend } = await import('firebase/ai');
    const ai = getAI(app, { backend: new GoogleAIBackend() });
    const modelName = (import.meta.env.VITE_FIREBASE_AI_MODEL as string | undefined) || 'gemini-2.5-flash';
    const model = getGenerativeModel(ai, { model: modelName });

    const flagSummary =
      flags.length === 0
        ? 'None'
        : flags.map((f) => `- [${f.severity.toUpperCase()}] ${f.title}: ${f.evidence}`).join('\n');

    const prompt = [
      'You are TradeShield AI, an investor-education assistant for Indian retail learners doing paper trading.',
      'Rules: Do NOT calculate new numbers, do NOT predict prices, do NOT recommend buying/selling, do NOT promise profits, and do NOT override user limits.',
      'Explain the following precomputed risk summary and behaviour indicators in 3-4 concise, calm, plain-English sentences.',
      `Instrument: ${spec.code} (${input.direction}), Lots: ${input.lots}, Data status: ${spec.dataStatus}`,
      `Entry: ${input.entry}, Stop: ${input.stop}, Target: ${input.target}`,
      `Precomputed Planned Loss: ${formatInr(calc.plannedLossInr)}, Potential Reward: ${formatInr(calc.plannedRewardInr)}, R:R: ${calc.riskReward.toFixed(2)}:1, Notional: ${formatInr(calc.notionalInr)}`,
      `Self-reported emotion: ${input.emotion}`,
      `Indicators:\n${flagSummary}`,
    ].join('\n');

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    if (!responseText) {
      return { text: fallback, source: 'template', note: 'Empty AI response — showing built-in summary.' };
    }
    return { text: responseText, source: 'ai' };
  } catch {
    return {
      text: fallback,
      source: 'template',
      note: 'AI unavailable or quota reached — showing built-in summary.',
    };
  }
}
