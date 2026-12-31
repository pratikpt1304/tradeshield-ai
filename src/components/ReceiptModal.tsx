import React from 'react';
import { createPortal } from 'react-dom';
import { Download, X } from 'lucide-react';
import type { Receipt } from '../types/trade';
import { formatInr } from '../lib/calc';
import { downloadReceiptPdf } from '../lib/pdf';
import { FlagList } from './FlagList';

interface ReceiptModalProps {
  receipt: Receipt | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ receipt, onClose }) => {
  if (!receipt) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-surface rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider muted">
              Risk &amp; Behaviour Receipt
            </div>
            <h2 id="receipt-modal-title" className="text-xl font-bold mt-0.5">
              {receipt.direction} {receipt.instrument}
            </h2>
            <div className="text-xs muted mt-0.5 tabular-nums">
              {new Date(receipt.timestamp).toLocaleString('en-IN')} · Data: {receipt.dataStatus.toUpperCase()}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center border border-[var(--glass-outline)] cursor-pointer"
            aria-label="Close receipt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
            <div className="text-xs muted">Planned Loss (incl. costs)</div>
            <div className="text-lg font-bold tabular-nums mt-0.5">{formatInr(receipt.plannedLossInr)}</div>
          </div>
          <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
            <div className="text-xs muted">Potential Reward</div>
            <div className="text-lg font-bold tabular-nums mt-0.5">{formatInr(receipt.plannedRewardInr)}</div>
          </div>
          <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
            <div className="text-xs muted">Notional Exposure</div>
            <div className="font-semibold tabular-nums mt-0.5">{formatInr(receipt.notionalInr)}</div>
          </div>
          <div className="rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
            <div className="text-xs muted">Reward : Risk</div>
            <div className="font-semibold tabular-nums mt-0.5">{receipt.riskReward.toFixed(2)} : 1</div>
          </div>
        </div>

        <div className="text-xs tabular-nums flex flex-wrap gap-x-4 gap-y-1 muted px-1">
          <span>Entry: {receipt.entry}</span>
          <span>Stop: {receipt.stop}</span>
          <span>Target: {receipt.target}</span>
          <span>Lots: {receipt.lots}</span>
          <span>Emotion: {receipt.emotion}</span>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wide muted mb-1.5">Rationale</div>
          <p className="text-sm rounded-2xl p-3 border border-[var(--glass-outline)] bg-black/[0.02] dark:bg-white/[0.04]">
            {receipt.rationale || '(No rationale recorded)'}
          </p>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wide muted mb-1.5">
            Assumptions
          </div>
          <ul className="text-xs muted space-y-1 list-disc list-inside">
            {receipt.assumptions.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wide muted mb-1.5">
            Warnings at Time of Check
          </div>
          <FlagList flags={receipt.warnings} compact />
        </div>

        <div className="text-[11px] muted border-t border-[var(--glass-outline)] pt-3">
          Acknowledgement: {receipt.acknowledged ? 'Confirmed by user.' : 'Not confirmed.'} Records your decision process, not a guarantee of safety.
        </div>

        <div className="flex flex-wrap gap-2.5 justify-end">
          <button type="button" onClick={onClose} className="btn-ghost">
            Close
          </button>
          <button
            type="button"
            onClick={() => downloadReceiptPdf(receipt)}
            className="btn-primary"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
