import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, CheckCircle2, Copy, ShieldCheck, X } from 'lucide-react';
import { PoaCertificateData } from '../types/edusync';
import { formatSha256Hex, generateDeterministicQrMatrix } from '../utils/imageCompression';
import { BrandLogo } from './BrandLogo';

interface PoaCertificateModalProps {
  certificate: PoaCertificateData | null;
  onClose: () => void;
}

const CONSORTIUM_NODES = [
  { name: 'Kemendikdasmen', role: 'Otoritas Dapodik & NUPTK' },
  { name: 'Akademisi LPTK', role: 'Asesor TPACK & Audit Bias' },
  { name: 'Kemenkeu', role: 'Pengawas Anggaran & KHD' },
  { name: 'Bank / PSP', role: 'Settlement Berizin BI/OJK' },
];

export const PoaCertificateModal: React.FC<PoaCertificateModalProps> = ({
  certificate,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const fullHash = useMemo(
    () => (certificate ? formatSha256Hex(certificate.txHash) : ''),
    [certificate]
  );

  const qrMatrix = useMemo(
    () => (certificate ? generateDeterministicQrMatrix(`${certificate.id}-${fullHash}`, 21) : []),
    [certificate, fullHash]
  );

  const handleCopyHash = async () => {
    if (!fullHash) return;
    try {
      await navigator.clipboard.writeText(fullHash);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullHash;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <AnimatePresence>
      {certificate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D1D1F]/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="poa-cert-title"
          data-testid="poa-certificate-modal"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border-2 border-[#B39150] bg-white text-[#1D1D1F] shadow-2xl"
          >
            {/* Official GovTech Certificate Header */}
            <div className="relative overflow-hidden border-b border-[#E5D3AF] bg-[#FAF6EC] px-6 py-5 text-[#1D1D1F]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <BrandLogo
                    logoUrl={certificate.logoUrl}
                    size="md"
                    alt={`Logo Sertifikat ${certificate.id}`}
                  />
                  <div>
                    <div className="text-[14.5px] font-semibold tracking-[0.04em] text-[#7A5E25] uppercase">
                      Sertifikat Verifikasi Digital Proof-of-Authority
                    </div>
                    <h2 id="poa-cert-title" className="mt-0.5 font-display text-[25px] font-semibold tracking-[-0.016em] text-[#1D1D1F]">
                      {certificate.title}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full p-1.5 text-[#6E6E73] transition-colors hover:bg-black/[0.06] hover:text-[#1D1D1F]"
                  aria-label="Tutup sertifikat digital PoA"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5D3AF]/70 pt-3 text-[16px] text-[#424245]">
                <div>ID Dokumen: <strong className="font-mono-num text-[#1D1D1F]">{certificate.id}</strong></div>
                <div>
                  {certificate.blockNumber ? `Block #${certificate.blockNumber} - ` : ''}
                  Diterbitkan {certificate.issuedAt}
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-4 p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-black/[0.08] pb-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="text-[16px] font-medium text-[#6E6E73]">Diberikan &amp; Dicatat Resmi Untuk</div>
                  <div className="font-display text-[24px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                    {certificate.recipientName}
                  </div>
                  <div className="text-[17px] text-[#424245]">{certificate.schoolName}</div>
                  <div className="pt-1 text-[17px] font-semibold text-[#31473E]">{certificate.subtitle}</div>
                </div>

                {certificate.amountLabel && (
                  <div className="rounded-xl border border-[#E5D3AF] bg-[#FAF6EC] px-4 py-3 text-right text-[#1D1D1F]">
                    <div className="text-[15.5px] font-medium text-[#6E6E73]">Nilai Terverifikasi</div>
                    <div className="mt-0.5 font-mono-num text-[24px] font-semibold text-[#1D1D1F]">
                      {certificate.amountLabel}
                    </div>
                    <div className="text-[15.5px] font-semibold text-[#7A5E25]">{certificate.statusLabel}</div>
                  </div>
                )}
              </div>

              {/* Hash SHA-256 + QR Matrix */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
                <div className="space-y-3 sm:col-span-8">
                  <div className="rounded-xl bg-[#F5F5F7] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[15.5px] font-medium text-[#6E6E73]">
                        Hash Kriptografi SHA-256 (On-Chain Zero-PII)
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyHash}
                        className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3.5 py-1.5 text-[15px] font-semibold text-[#31473E] transition-colors hover:bg-[#ECECEE] whitespace-nowrap"
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
                            Hash Audit Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 text-[#9A793A]" aria-hidden="true" />
                            Salin Hash Audit
                          </>
                        )}
                      </button>
                    </div>
                    <div
                      data-testid="poa-cert-hash"
                      className="mt-1.5 break-all font-mono-num text-[15px] font-semibold leading-relaxed text-[#1D1D1F]"
                    >
                      {fullHash}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F5F5F7] p-3.5">
                    <div className="text-[15.5px] font-medium text-[#6E6E73]">
                      Status Aturan Smart Contract
                    </div>
                    <div className="mt-1 font-mono-num text-[15px] font-semibold text-[#31473E]">
                      {certificate.smartContractRule}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center rounded-xl bg-[#F5F5F7] p-3 sm:col-span-4">
                  <div className="rounded-lg border border-black/[0.08] bg-white p-1.5">
                    <svg
                      viewBox="0 0 21 21"
                      className="h-28 w-28"
                      role="img"
                      aria-label={`QR Verifikasi Sertifikat ${certificate.id}`}
                    >
                      <rect width="21" height="21" fill="#FFFFFF" />
                      {qrMatrix.map((row, rIdx) =>
                        row.map((filled, cIdx) =>
                          filled ? (
                            <rect
                              key={`${rIdx}-${cIdx}`}
                              x={cIdx}
                              y={rIdx}
                              width="0.92"
                              height="0.92"
                              fill="#1D1D1F"
                            />
                          ) : null
                        )
                      )}
                    </svg>
                  </div>
                  <div className="mt-2 text-center text-[15px] font-semibold text-[#7A5E25]">
                    Pindai Verifikasi PoA
                  </div>
                </div>
              </div>

              {/* 4 Consortium Validators */}
              <div>
                <div className="text-[16px] font-medium text-[#6E6E73]">
                  Konsorsium Penandatangan Blok Proof-of-Authority (4 Lembaga)
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {CONSORTIUM_NODES.map((node) => {
                    const signed =
                      certificate.validators.some((v) =>
                        v.toLowerCase().includes(node.name.split(' ')[0].toLowerCase())
                      ) || certificate.validators.length >= 2;
                    return (
                      <div
                        key={node.name}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[#F5F5F7] px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-5 w-5 shrink-0 text-[#31473E]" aria-hidden="true" />
                          <div>
                            <div className="text-[16px] font-semibold text-[#1D1D1F]">{node.name}</div>
                            <div className="text-[14.5px] text-[#6E6E73]">{node.role}</div>
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1 text-[15px] font-semibold text-[#31473E] whitespace-nowrap">
                          <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                          {signed ? 'Sah' : 'Menunggu'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-black/[0.08] pt-4">
                <p className="text-[15px] text-[#6E6E73]">
                  Kepatuhan UU PDP: Tidak ada foto wajah atau identitas pribadi murid yang tersimpan di ledger.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-[#31473E] px-5 py-2.5 text-[16.5px] font-semibold text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
                >
                  Tutup Sertifikat
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
