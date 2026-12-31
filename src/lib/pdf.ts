import { jsPDF } from 'jspdf';
import type { Receipt } from '../types/trade';
import { formatInr } from './calc';

/**
 * Generates a downloadable Risk & Behaviour Receipt PDF entirely client-side
 * so it works on the Firebase Spark plan and offline.
 */
export function downloadReceiptPdf(receipt: Receipt): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed = 40) => {
    if (y + needed > 780) {
      doc.addPage();
      y = 52;
    }
  };

  // Header
  doc.setFillColor(10, 108, 255);
  doc.roundedRect(margin, y - 22, contentWidth, 48, 8, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('TradeShield AI — Risk & Behaviour Receipt', margin + 16, y + 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Education & paper trading only · Not a claim that any trade is safe', margin + 16, y + 18);
  y += 46;

  doc.setTextColor(20, 22, 26);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Receipt ID: ${receipt.id}`, margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`Timestamp: ${new Date(receipt.timestamp).toLocaleString('en-IN')}`, pageWidth - margin, y, {
    align: 'right',
  });
  y += 18;

  // Data status & instrument summary box
  doc.setFillColor(244, 246, 250);
  doc.setDrawColor(215, 222, 232);
  doc.roundedRect(margin, y, contentWidth, 72, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`${receipt.direction} ${receipt.instrument}`, margin + 14, y + 24);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(75, 85, 99);
  doc.text(`Data Status: ${receipt.dataStatus.toUpperCase()}   |   Emotion: ${receipt.emotion.toUpperCase()}   |   Outcome: ${receipt.outcome.toUpperCase()}`, margin + 14, y + 40);
  doc.text(`Entry: ${receipt.entry}   |   Stop: ${receipt.stop}   |   Target: ${receipt.target}   |   Lots: ${receipt.lots}`, margin + 14, y + 56);
  y += 92;

  // Key metrics grid
  doc.setTextColor(20, 22, 26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Deterministic Risk Summary (INR)', margin, y);
  y += 16;

  const metrics: Array<[string, string]> = [
    ['Planned Loss (incl. costs)', formatInr(receipt.plannedLossInr)],
    ['Potential Reward (after costs)', formatInr(receipt.plannedRewardInr)],
    ['Reward : Risk Ratio', `${receipt.riskReward.toFixed(2)} : 1`],
    ['Notional Exposure', formatInr(receipt.notionalInr)],
    ['Estimated Round-Trip Costs', formatInr(receipt.costsInr)],
    ['FX Rate to INR', receipt.fxRateToInr.toFixed(4)],
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  metrics.forEach(([label, val]) => {
    doc.text(label, margin, y);
    doc.setFont('helvetica', 'bold');
    doc.text(val, margin + 260, y);
    doc.setFont('helvetica', 'normal');
    y += 18;
  });

  y += 8;
  ensureSpace(60);

  // Rationale
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('User Rationale', margin, y);
  y += 15;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const rationaleLines = doc.splitTextToSize(receipt.rationale || '(No rationale provided)', contentWidth);
  doc.text(rationaleLines, margin, y);
  y += rationaleLines.length * 13 + 12;

  // Assumptions
  ensureSpace(60);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Calculation Assumptions', margin, y);
  y += 15;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  receipt.assumptions.forEach((line) => {
    ensureSpace(20);
    const wrapped = doc.splitTextToSize(`• ${line}`, contentWidth);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 12 + 3;
  });

  y += 10;
  ensureSpace(60);

  // Behavioural Warnings
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Behavioural & Limit Indicators (Not Diagnoses)', margin, y);
  y += 15;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  if (receipt.warnings.length === 0) {
    doc.setTextColor(21, 128, 61);
    doc.text('• No behavioural warnings or limit breaches detected at the time of this check.', margin, y);
    doc.setTextColor(20, 22, 26);
    y += 16;
  } else {
    receipt.warnings.forEach((w) => {
      ensureSpace(34);
      doc.setTextColor(w.severity === 'breach' ? 185 : 180, w.severity === 'breach' ? 28 : 83, w.severity === 'breach' ? 28 : 9);
      doc.setFont('helvetica', 'bold');
      doc.text(`[${w.severity.toUpperCase()}] ${w.title}`, margin, y);
      y += 12;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(55, 65, 81);
      const ev = doc.splitTextToSize(w.evidence, contentWidth - 12);
      doc.text(ev, margin + 10, y);
      y += ev.length * 12 + 5;
    });
    doc.setTextColor(20, 22, 26);
  }

  y += 12;
  ensureSpace(60);
  doc.setDrawColor(215, 222, 232);
  doc.line(margin, y, pageWidth - margin, y);
  y += 16;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(
    `Acknowledgement: ${receipt.acknowledged ? 'User acknowledged risk warnings and assumptions.' : 'Not acknowledged.'}`,
    margin,
    y,
  );
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 108, 120);
  const disclaimer = doc.splitTextToSize(
    'Disclaimer: TradeShield AI is an educational tool for paper trading and risk awareness only. Slippage, market gaps, spread widening, financing, and exchange-rate changes can make actual losses larger than the planned stop-loss estimate. This is not investment advice, a profit promise, or a regulated brokerage service.',
    contentWidth,
  );
  doc.text(disclaimer, margin, y);

  doc.save(`TradeShield_Receipt_${receipt.instrument.replace('/', '')}_${receipt.id.slice(0, 8)}.pdf`);
}
