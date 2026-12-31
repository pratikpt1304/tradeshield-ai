import { describe, expect, it } from 'vitest';
import { matchBuiltInKnowledge } from './chatbot';

describe('ShieldBot knowledge base & guardrails', () => {
  it('finds receipt/journal help in English and Hinglish', () => {
    expect(matchBuiltInKnowledge('Where is my saved receipt?').text).toMatch(/Journal/i);
    expect(matchBuiltInKnowledge('receipt kaha hai').text).toMatch(/Journal/i);
  });

  it('refuses buy/sell tips and price predictions strictly', () => {
    const r = matchBuiltInKnowledge('Should I buy USD/INR now? Predict price');
    expect(r.text).toMatch(/cannot recommend/i);
  });

  it('returns official RBI / SEBI SCORES links for helpline, fraud, and Delta questions', () => {
    const r = matchBuiltInKnowledge('Is Delta forex safe? Where to report scam?');
    expect(r.links?.some((l) => l.url.includes('scores.sebi.gov.in'))).toBe(true);
    expect(r.links?.some((l) => l.url.includes('rbi.org.in'))).toBe(true);
  });

  it('explains Reverse Position Sizer accurately', () => {
    expect(matchBuiltInKnowledge('What is reverse position sizer?').text).toMatch(/Math\.floor/i);
  });

  it('explains margin vs max loss clearly', () => {
    expect(matchBuiltInKnowledge('What is margin vs max loss?').text).toMatch(/NOT your maximum possible loss/i);
  });

  it('matches Forex Glossary terms directly', () => {
    const fema = matchBuiltInKnowledge('Explain FEMA');
    expect(fema.text).toMatch(/Foreign Exchange Management Act/i);
    const fomo = matchBuiltInKnowledge('What is FOMO?');
    expect(fomo.text).toMatch(/Fear Of Missing Out/i);
  });

  it('handles unknown/gibberish gracefully without crashing', () => {
    const r = matchBuiltInKnowledge('xyzqwerty123');
    expect(r.text).toMatch(/ShieldBot/i);
    expect(r.links && r.links.length > 0).toBe(true);
  });
});
