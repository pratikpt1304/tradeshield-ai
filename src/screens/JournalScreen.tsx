import React, { useRef, useState } from 'react';
import {
  Download,
  FileText,
  Trash2,
  Upload,
} from 'lucide-react';
import type { EmotionTag, Receipt, TradeOutcome } from '../types/trade';
import { formatInr } from '../lib/calc';
import { parseJournalCsv } from '../lib/csv';
import { downloadReceiptPdf } from '../lib/pdf';
import { ReceiptModal } from '../components/ReceiptModal';

interface JournalScreenProps {
  receipts: Receipt[];
  onPatchReceipt: (
    receiptId: string,
    updates: Partial<Pick<Receipt, 'outcome' | 'emotion' | 'realizedPnlInr' | 'planFollowed'>>,
  ) => Promise<void>;
  onDeleteReceipt: (receiptId: string) => Promise<void>;
  onImportReceipts: (newReceipts: Receipt[]) => Promise<void>;
}

const OUTCOMES: TradeOutcome[] = ['open', 'win', 'loss', 'breakeven', 'skipped'];
const EMOTIONS: EmotionTag[] = ['calm', 'confident', 'anxious', 'urgent', 'fomo'];

export const JournalScreen: React.FC<JournalScreenProps> = ({
  receipts,
  onPatchReceipt,
  onDeleteReceipt,
  onImportReceipts,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [selected, setSelected] = useState<Receipt | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  const handleAnimatedDelete = (receiptId: string) => {
    setDeletingIds((prev) => (prev.includes(receiptId) ? prev : [...prev, receiptId]));
    setTimeout(() => {
      void onDeleteReceipt(receiptId);
      setDeletingIds((prev) => prev.filter((id) => id !== receiptId));
    }, 280);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const res = parseJournalCsv(text);
    setImportErrors(res.errors);
    if (res.imported.length > 0) {
      await onImportReceipts(res.imported);
      setImportStatus(
        `Imported ${res.imported.length} trade(s)${res.skipped > 0 ? `, skipped ${res.skipped}` : ''}.`,
      );
    } else {
      setImportStatus('No valid rows found in CSV.');
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleOutcomeTap = async (r: Receipt, outcome: TradeOutcome) => {
    let realizedPnlInr = r.realizedPnlInr;
    if (outcome === 'win' && (realizedPnlInr === null || realizedPnlInr <= 0)) {
      realizedPnlInr = r.plannedRewardInr;
    } else if (outcome === 'loss' && (realizedPnlInr === null || realizedPnlInr >= 0)) {
      realizedPnlInr = -r.plannedLossInr;
    } else if (outcome === 'breakeven' || outcome === 'skipped') {
      realizedPnlInr = 0;
    } else if (outcome === 'open') {
      realizedPnlInr = null;
    }
    await onPatchReceipt(r.id, { outcome, realizedPnlInr });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Trading Journal</h1>
          <p className="text-xs sm:text-sm muted mt-1">
            Review your saved receipts, log outcomes &amp; emotions in one tap, or import your own CSV.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
            aria-label="Import CSV file"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-primary icon-move-upload"
          >
            <Upload className="w-4 h-4" />
            Import CSV
          </button>
        </div>
      </div>

      {importStatus && (
        <div className="glass-card p-3.5 text-sm flex flex-col gap-1" role="status">
          <div className="font-medium">{importStatus}</div>
          {importErrors.length > 0 && (
            <ul className="text-xs text-[#B91C1C] dark:text-[#FCA5A5] list-disc list-inside">
              {importErrors.slice(0, 5).map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {receipts.length === 0 ? (
        <div className="glass-card p-8 text-center flex flex-col items-center gap-3">
          <FileText className="w-8 h-8 muted" />
          <h2 className="text-lg font-semibold">No receipts saved yet</h2>
          <p className="text-sm muted max-w-md">
            Your journal is clean. Run a trade check on the Check screen and tap <strong>Save receipt</strong>, or import your own CSV file above.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {receipts.map((r) => (
            <article
              key={r.id}
              className={`receipt-row glass-card p-4 sm:p-5 flex flex-col gap-3 ${
                deletingIds.includes(r.id) ? 'receipt-row-deleting' : ''
              }`}
              aria-label={`${r.direction} ${r.instrument} receipt`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-base">
                      {r.direction} {r.instrument}
                    </span>
                    <span
                      className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                        r.direction === 'BUY' ? 'badge-ok' : 'badge-breach'
                      }`}
                    >
                      {r.lots} lot{r.lots === 1 ? '' : 's'}
                    </span>
                    <span className="text-[11px] uppercase px-2 py-0.5 rounded-full border border-[var(--glass-outline)] muted">
                      {r.dataStatus}
                    </span>
                    {r.warnings.length > 0 && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full badge-caution">
                        {r.warnings.length} flag{r.warnings.length === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>
                  <div className="text-xs muted mt-1 tabular-nums">
                    {new Date(r.timestamp).toLocaleString('en-IN')} · Entry {r.entry} · Stop {r.stop} · Target {r.target}
                  </div>
                </div>

                <div className="text-right tabular-nums">
                  <div className="text-xs muted">Planned Loss / Reward</div>
                  <div className="text-sm font-semibold">
                    <span className="text-[#B91C1C] dark:text-[#FCA5A5]">{formatInr(r.plannedLossInr)}</span>
                    {' / '}
                    <span className="text-[#15803D] dark:text-[#86EFAC]">{formatInr(r.plannedRewardInr)}</span>
                  </div>
                </div>
              </div>

              <p className="text-sm muted line-clamp-2">{r.rationale}</p>

              {/* One-tap outcome & emotion */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--glass-outline)]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium muted mr-1">Outcome:</span>
                  {OUTCOMES.map((o) => {
                    const active = r.outcome === o;
                    return (
                      <button
                        key={o}
                        type="button"
                        onClick={() => void handleOutcomeTap(r, o)}
                        className={`min-h-[36px] px-2.5 rounded-xl text-xs font-medium capitalize border cursor-pointer transition-colors ${
                          active
                            ? o === 'win'
                              ? 'badge-ok font-semibold'
                              : o === 'loss'
                                ? 'badge-breach font-semibold'
                                : 'bg-[var(--accent)] text-white border-[var(--accent)]'
                            : 'bg-[var(--glass-bg-strong)] border-[var(--glass-outline)]'
                        }`}
                        aria-pressed={active}
                      >
                        {o}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <label className="text-xs muted whitespace-nowrap">Emotion:</label>
                  <select
                    value={r.emotion}
                    onChange={(e) => void onPatchReceipt(r.id, { emotion: e.target.value as EmotionTag })}
                    className="h-9 px-2.5 py-0 leading-9 rounded-xl text-xs bg-[var(--glass-bg-strong)] border border-[var(--glass-outline)] text-[var(--text)] capitalize"
                    aria-label={`Emotion for ${r.instrument}`}
                  >
                    {EMOTIONS.map((em) => (
                      <option key={em} value={em}>
                        {em}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="text-xs tabular-nums">
                  {r.realizedPnlInr !== null ? (
                    <span
                      className={`font-semibold ${
                        r.realizedPnlInr >= 0
                          ? 'text-[#15803D] dark:text-[#86EFAC]'
                          : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                      }`}
                    >
                      Recorded paper P&amp;L: {formatInr(r.realizedPnlInr, true)}
                    </span>
                  ) : (
                    <span className="muted">Paper P&amp;L pending outcome</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(r)}
                    className="btn-ghost min-h-[36px] text-xs px-3"
                  >
                    View receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadReceiptPdf(r)}
                    className="btn-ghost icon-move-download min-h-[36px] text-xs px-3"
                    aria-label={`Download PDF for ${r.instrument}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnimatedDelete(r.id)}
                    className="icon-move-delete min-w-[36px] min-h-[36px] rounded-xl border border-[var(--glass-outline)] flex items-center justify-center text-[#B91C1C] dark:text-[#FCA5A5] cursor-pointer"
                    aria-label={`Delete receipt ${r.instrument}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ReceiptModal receipt={selected} onClose={() => setSelected(null)} />
    </div>
  );
};
