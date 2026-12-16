import React, { useState } from 'react';
import { CheckCircle2, FileBadge2, Search, ShieldCheck, X } from 'lucide-react';
import { BlockchainTransaction, PoaCertificateData, TeacherProfile } from '../types/edusync';
import { formatIdr, summarizeLedgerTotals } from '../utils/edusyncEngine';
import { LanguageMode, getAppCopy } from '../utils/languageTerms';
import { PoaChainTamperPanel } from './PoaChainTamperPanel';
import { PoaCertificateModal } from './PoaCertificateModal';
import { AnimatedNumber } from './AnimatedNumber';

interface LedgerViewProps {
  languageMode: LanguageMode;
  transactions: BlockchainTransaction[];
  profile: TeacherProfile;
}

export const LedgerView: React.FC<LedgerViewProps> = ({ languageMode, transactions, profile }) => {
  const copy = getAppCopy(languageMode).ledger;
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | BlockchainTransaction['category']>('Semua');
  const [selectedTx, setSelectedTx] = useState<BlockchainTransaction | null>(null);
  const [activeCertificate, setActiveCertificate] = useState<PoaCertificateData | null>(null);

  const openCertificateForTx = (tx: BlockchainTransaction) => {
    setActiveCertificate({
      id: tx.id,
      title: `${tx.category} - ${tx.id}`,
      subtitle: tx.description,
      recipientName: profile.name,
      schoolName: `${profile.school} - ${profile.region}`,
      issuedAt: tx.timestamp,
      blockNumber: tx.blockNumber,
      txHash: tx.txHash,
      validators: tx.validators,
      smartContractRule: tx.smartContractRule,
      amountLabel: tx.amountIdr > 0 ? formatIdr(tx.amountIdr) : 'Kredensial Non-Moneter',
      statusLabel: tx.status,
      logoUrl: profile.logoUrl,
    });
  };

  const filtered = transactions.filter((tx) => {
    const matchesCategory = categoryFilter === 'Semua' || tx.category === categoryFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      tx.id.toLowerCase().includes(q) ||
      tx.description.toLowerCase().includes(q) ||
      tx.txHash.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  const summary = summarizeLedgerTotals(transactions);

  return (
    <div className="space-y-5">
      {/* Validator Nodes Strip */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="text-[16px] font-semibold tracking-[0.02em] text-[#7A5E25]">{copy.kicker}</div>
            <h1 className="mt-1 font-display text-[30px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
              {copy.title}
            </h1>
            <p className="mt-1.5 text-[17.5px] leading-relaxed text-[#424245]">{copy.subtitle}</p>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-6 text-right">
            <div>
              <div className="text-[15.5px] font-medium text-[#6E6E73]">{copy.verifiedLabel}</div>
              <div className="mt-1 font-mono-num text-[32px] font-semibold text-[#1D1D1F]">
                <AnimatedNumber value={summary.verifiedCount} />
              </div>
            </div>
            <div>
              <div className="text-[15.5px] font-medium text-[#6E6E73]">{copy.volumeLabel}</div>
              <div className="mt-1 font-mono-num text-[32px] font-semibold text-[#31473E]">
                <AnimatedNumber
                  value={summary.totalVerifiedVolume}
                  formatter={(v) => formatIdr(Math.round(v))}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-black/[0.08] pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: 'Node Kemendikdasmen', role: 'Verifikasi Dapodik & NUPTK' },
            { name: 'Node Kemenkeu', role: 'Audit Alokasi APBN/APBD' },
            { name: 'Node Bank / PSP', role: 'Settlement BI & OJK' },
            { name: 'Node Akademisi LPTK', role: 'Validasi Skor TPACK' },
          ].map((node) => (
            <div key={node.name} className="rounded-xl bg-[#F5F5F7] p-3.5 text-[#1D1D1F]">
              <div className="flex items-center gap-1.5 text-[17px] font-semibold text-[#1D1D1F]">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#31473E]" aria-hidden="true" />
                {node.name}
              </div>
              <div className="mt-1 text-[15.5px] text-[#6E6E73]">{node.role}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Animated PoA Chain Ribbon & Tamper-Proof Hash Tester */}
      <PoaChainTamperPanel languageMode={languageMode} transactions={transactions} />

      {/* Search & Table */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-5 lg:p-6 text-[#1D1D1F]">
        <div className="flex flex-col justify-between gap-3 border-b border-black/[0.08] pb-3.5 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#F5F5F7] p-1">
            {(
              ['Semua', 'KHD Auto-Release', 'Merit Smart Contract', 'Restricted Spending'] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-4 py-2 text-[15.5px] transition-colors whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#31473E] font-semibold text-white'
                    : 'font-medium text-[#424245] hover:text-[#1D1D1F]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-84">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#86868B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari ID transaksi atau hash..."
              aria-label="Cari transaksi ledger"
              className="w-full rounded-full border border-black/[0.08] bg-[#F5F5F7] py-2.5 pr-4 pl-10 text-[16.5px] text-[#1D1D1F] placeholder:text-[#86868B] focus:border-[#31473E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center text-[17.5px] text-[#6E6E73]">
            Tidak ditemukan catatan transaksi yang cocok dengan filter pencarian.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] lg:min-w-0 text-left text-[16.5px]">
              <thead>
                <tr className="border-b border-black/[0.08] text-[15px] text-[#6E6E73]">
                  <th className="py-3 pr-2 font-semibold">ID &amp; Blok</th>
                  <th className="px-2 py-3 font-semibold">Tanggal</th>
                  <th className="px-2 py-3 font-semibold">Keterangan &amp; Kategori</th>
                  <th className="px-2 py-3 font-semibold">Status PoA</th>
                  <th className="px-2 py-3 text-right font-semibold">Nominal</th>
                  <th className="pl-2 py-3 text-right font-semibold">Sertifikat &amp; Blok</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F5F5F7]/70">
                    <td className="py-3.5 pr-2 whitespace-nowrap">
                      <div className="font-mono-num text-[16.5px] font-semibold text-[#1D1D1F]">{tx.id}</div>
                      <div className="font-mono-num text-[14.5px] text-[#6E6E73]">
                        Block #{tx.blockNumber}
                      </div>
                    </td>
                    <td className="px-2 py-3.5 text-[15.5px] text-[#424245] whitespace-nowrap">
                      {tx.timestamp}
                    </td>
                    <td className="px-2 py-3.5">
                      <div className="text-[17px] font-medium text-[#1D1D1F]">{tx.description}</div>
                      <div className="text-[15px] font-semibold text-[#7A5E25]">{tx.category}</div>
                    </td>
                    <td className="px-2 py-3.5">
                      <div className="inline-flex items-center gap-1.5 text-[15.5px] font-semibold text-[#31473E] whitespace-nowrap">
                        <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#31473E]" aria-hidden="true" />
                        {tx.status}
                      </div>
                    </td>
                    <td className="px-2 py-3.5 text-right font-mono-num text-[16.5px] font-semibold text-[#1D1D1F] whitespace-nowrap">
                      {formatIdr(tx.amountIdr)}
                    </td>
                    <td className="pl-2 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {tx.status === 'Terverifikasi PoA' && (
                          <button
                            type="button"
                            onClick={() => openCertificateForTx(tx)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#31473E] px-3 py-2 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
                          >
                            <FileBadge2 className="h-4 w-4 shrink-0 text-[#E3C992]" aria-hidden="true" />
                            Sertifikat PoA
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedTx(tx)}
                          className="rounded-full border border-black/[0.12] bg-white px-3 py-2 text-[14.5px] font-semibold text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] whitespace-nowrap"
                        >
                          Detail Blok
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Block Detail Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D1D1F]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="block-detail-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-black/[0.08] bg-white p-6 text-[#1D1D1F] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="block-detail-title" className="font-display text-[25px] font-semibold tracking-[-0.016em] text-[#1D1D1F]">
                  Bukti Audit Kriptografis - {selectedTx.id}
                </h2>
                <p className="mt-1 font-mono-num text-[16px] font-semibold text-[#7A5E25]">
                  Block #{selectedTx.blockNumber} - {selectedTx.timestamp}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="rounded-full p-1.5 text-[#6E6E73] transition-colors hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
                aria-label="Tutup detail blok"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-[17px]">
              <div className="rounded-xl bg-[#F5F5F7] p-3.5">
                <div className="text-[15.5px] text-[#6E6E73]">Transaction Hash (Zero PII On-Chain)</div>
                <div className="mt-1 break-all font-mono-num font-semibold text-[#1D1D1F]">
                  {selectedTx.txHash}
                </div>
              </div>

              <div className="rounded-xl bg-[#F5F5F7] p-3.5">
                <div className="text-[15.5px] text-[#6E6E73]">Logika Eksekusi Smart Contract</div>
                <div className="mt-1 font-mono-num font-semibold text-[#31473E]">{selectedTx.smartContractRule}</div>
              </div>

              <div className="rounded-xl bg-[#F5F5F7] p-3.5">
                <div className="text-[15.5px] text-[#6E6E73]">Konsorsium Validator PoA Penandatangan</div>
                <div className="mt-1 font-medium text-[#1D1D1F]">
                  {selectedTx.validators.join(' - ')}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const target = selectedTx;
                  setSelectedTx(null);
                  openCertificateForTx(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#31473E] px-5 py-2.5 text-[16.5px] font-semibold text-white transition-colors hover:bg-[#24372F]"
              >
                <FileBadge2 className="h-5 w-5 text-[#E3C992]" aria-hidden="true" />
                Lihat Sertifikat Digital PoA
              </button>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="rounded-full border border-black/[0.12] bg-white px-5 py-2.5 text-[16.5px] font-semibold text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <PoaCertificateModal
        certificate={activeCertificate}
        onClose={() => setActiveCertificate(null)}
      />
    </div>
  );
};
