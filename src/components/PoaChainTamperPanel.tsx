import React, { useEffect, useState } from 'react';
import { AlertTriangle, Link2, RotateCcw, ShieldCheck } from 'lucide-react';
import { BlockchainTransaction } from '../types/edusync';
import { formatIdr } from '../utils/edusyncEngine';
import { verifyBlockIntegrity } from '../utils/ecosystemVisuals';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';

interface PoaChainTamperPanelProps {
  languageMode: LanguageMode;
  transactions: BlockchainTransaction[];
}

export const PoaChainTamperPanel: React.FC<PoaChainTamperPanelProps> = ({
  languageMode,
  transactions,
}) => {
  const copy = getAppCopy(languageMode).ledger;
  const chainBlocks = transactions.slice(0, 5);
  const [selectedTxId, setSelectedTxId] = useState<string>(chainBlocks[0]?.id ?? '');
  const selectedTx =
    chainBlocks.find((t) => t.id === selectedTxId) ?? transactions[0];

  const [inspectedAmountStr, setInspectedAmountStr] = useState<string>(
    String(selectedTx?.amountIdr ?? 0)
  );

  // Sync inspected amount when user picks a different block
  useEffect(() => {
    if (selectedTx) {
      setInspectedAmountStr(String(selectedTx.amountIdr));
    }
  }, [selectedTxId, selectedTx?.amountIdr]);

  if (!selectedTx) return null;

  const parsedInspectedAmount = Number(inspectedAmountStr);
  const safeInspectedAmount = Number.isNaN(parsedInspectedAmount) ? 0 : parsedInspectedAmount;

  const integrity = verifyBlockIntegrity({
    blockNumber: selectedTx.blockNumber,
    txId: selectedTx.id,
    canonicalAmountIdr: selectedTx.amountIdr,
    inspectedAmountIdr: safeInspectedAmount,
    canonicalHash: selectedTx.txHash,
  });

  return (
    <section
      data-testid="poa-chain-tamper-panel"
      data-integrity-valid={String(integrity.isValid)}
      data-selected-block={String(selectedTx.blockNumber)}
      className="space-y-5 rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F]"
    >
      {/* Animated PoA Block Chain Ribbon */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] pb-3.5">
          <div>
            <div className="text-[16px] font-semibold tracking-[0.02em] text-[#31473E]">{copy.ribbonKicker}</div>
            <h2 className="mt-0.5 font-display text-[24px] font-semibold tracking-[-0.016em] text-[#1D1D1F]">
              {copy.ribbonTitle}
            </h2>
          </div>
          <div className="font-mono-num text-[16px] text-[#6E6E73]">
            Terhubung: {chainBlocks.length} Blok Terbaru
          </div>
        </div>

        <div className="mt-4 overflow-x-auto pb-2">
          <div className="flex min-w-[880px] items-center gap-2">
            {chainBlocks.map((tx, idx) => {
              const isSelected = tx.id === selectedTx.id;
              const isTampered = isSelected && !integrity.isValid;
              return (
                <React.Fragment key={tx.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedTxId(tx.id)}
                    aria-pressed={isSelected}
                    className={`flex min-w-[205px] flex-1 flex-col rounded-xl border p-4 text-left transition-colors ${
                      isTampered
                        ? 'border-red-300 bg-[#FEF2F2] text-[#7F1D1D]'
                        : isSelected
                        ? 'border-[#31473E] bg-[#31473E] text-white'
                        : 'border-black/[0.08] bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#ECECEE]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between font-mono-num text-[15.5px] font-semibold">
                      <div>#{tx.blockNumber}</div>
                      <div
                        className={
                          isTampered
                            ? 'text-[#DC2626]'
                            : isSelected
                            ? 'text-[#E3C992]'
                            : 'text-[#31473E]'
                        }
                      >
                        {isTampered ? 'RUSAK' : 'VALID'}
                      </div>
                    </div>
                    <div
                      className={`mt-1.5 truncate text-[17px] font-semibold ${
                        isTampered ? 'text-[#7F1D1D]' : isSelected ? 'text-white' : 'text-[#1D1D1F]'
                      }`}
                    >
                      {tx.category}
                    </div>
                    <div
                      className={`mt-1 truncate font-mono-num text-[15px] ${
                        isTampered
                          ? 'text-[#991B1B]'
                          : isSelected
                          ? 'font-medium text-white/90'
                          : 'text-[#6E6E73]'
                      }`}
                    >
                      {tx.txHash}
                    </div>
                    <div
                      className={`mt-2 font-mono-num text-[18px] font-semibold ${
                        isTampered ? 'text-[#7F1D1D]' : isSelected ? 'text-white' : 'text-[#1D1D1F]'
                      }`}
                    >
                      {formatIdr(tx.amountIdr)}
                    </div>
                  </button>

                  {idx < chainBlocks.length - 1 && (
                    <div className="flex shrink-0 items-center" aria-hidden="true">
                      <svg width="38" height="18" viewBox="0 0 38 18">
                        <line
                          x1="2"
                          y1="9"
                          x2="36"
                          y2="9"
                          stroke={
                            isTampered || (chainBlocks[idx + 1]?.id === selectedTx.id && !integrity.isValid)
                              ? '#DC2626'
                              : '#31473E'
                          }
                          strokeWidth="3"
                          className="animate-dash-flow"
                        />
                      </svg>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tamper-Proof Hash Integrity Tester */}
      <div className="grid grid-cols-1 gap-5 border-t border-black/[0.08] pt-4 lg:grid-cols-12 lg:items-center">
        <div className="space-y-3 lg:col-span-6">
          <div className="flex items-center gap-2 text-[17px] font-semibold text-[#1D1D1F]">
            <Link2 className="h-5 w-5 text-[#31473E]" aria-hidden="true" />
            {copy.tamperTitle}
            {selectedTx.blockNumber}
          </div>

          <div className="flex flex-wrap items-end gap-2.5">
            <div className="min-w-[200px] flex-1">
              <label htmlFor="tamper-amount-input" className="block text-[16px] font-medium text-[#424245]">
                Simulasi Manipulasi Nominal Blok (IDR)
              </label>
              <input
                id="tamper-amount-input"
                type="number"
                min={0}
                step={50000}
                value={inspectedAmountStr}
                onChange={(e) => setInspectedAmountStr(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-3.5 py-2.5 font-mono-num text-[17px] text-[#1D1D1F] focus:border-[#31473E] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setInspectedAmountStr(String(selectedTx.amountIdr + 500000))}
              className="rounded-full bg-[#DC2626] px-4 py-2.5 text-[15.5px] font-semibold text-white transition-colors hover:bg-[#B91C1C] whitespace-nowrap"
            >
              Ubah Nominal (+Rp500 rb)
            </button>

            <button
              type="button"
              onClick={() => setInspectedAmountStr(String(selectedTx.amountIdr))}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-4 py-2.5 text-[15.5px] font-semibold text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] whitespace-nowrap"
            >
              <RotateCcw className="h-4.5 w-4.5 text-[#9A793A]" aria-hidden="true" />
              Pulihkan Asli
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            role="status"
            className={`rounded-xl border p-4 text-[17px] transition-colors ${
              integrity.isValid
                ? 'border-black/[0.08] bg-[#F5F5F7] text-[#1D1D1F]'
                : 'border-red-200 bg-[#FEF2F2] text-[#7F1D1D]'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {integrity.isValid ? (
                <>
                  <ShieldCheck className="h-5 w-5 shrink-0 text-[#31473E]" aria-hidden="true" />
                  HASH KONSORSIUM VALID &amp; TIDAK TERMANIPULASI
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />
                  PERINGATAN MANIPULASI BLOK (TAMPER-PROOF ALERT)
                </>
              )}
            </div>

            <p className={`mt-1.5 leading-relaxed ${integrity.isValid ? 'text-[#424245]' : 'text-[#991B1B]'}`}>
              {integrity.statusMessage}
            </p>

            <div className="mt-3 grid grid-cols-1 gap-2.5 font-mono-num text-[15px] sm:grid-cols-2">
              <div className="rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-[#1D1D1F]">
                <div className="text-[#6E6E73]">Hash Kanonik PoA</div>
                <div className="truncate font-semibold text-[#1D1D1F]">{selectedTx.txHash}</div>
              </div>
              <div className="rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-[#1D1D1F]">
                <div className="text-[#6E6E73]">Hash Hitung Ulang</div>
                <div
                  className={`truncate font-semibold ${
                    integrity.isValid ? 'text-[#31473E]' : 'text-[#DC2626]'
                  }`}
                >
                  {integrity.recomputedHash}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
