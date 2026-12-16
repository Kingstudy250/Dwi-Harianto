import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Play,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { getSmartContractCircuitGates } from '../utils/ecosystemVisuals';

export type PaymentChannelId = 'khd-wallet' | 'qris-edu' | 'bank-transfer';

interface SmartContractSwitchVisualizerProps {
  dapodikActive: boolean;
  highestScore: number;
  approvedCount: number;
  meritClaimed: boolean;
  spendFeedback: { allowed: boolean; reason: string } | null;
}

const CHANNELS: {
  id: PaymentChannelId;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'khd-wallet', label: 'E-Wallet KHD', sub: 'Whitelist Edukasi', icon: Wallet },
  { id: 'qris-edu', label: 'QRIS Edukasi', sub: 'Merchant Terkurasi', icon: QrCode },
  { id: 'bank-transfer', label: 'Transfer Bank', sub: 'Settlement BI / OJK', icon: CreditCard },
];

export const SmartContractSwitchVisualizer: React.FC<SmartContractSwitchVisualizerProps> = ({
  dapodikActive,
  highestScore,
  approvedCount,
  meritClaimed,
  spendFeedback,
}) => {
  const [selectedChannel, setSelectedChannel] = useState<PaymentChannelId>('khd-wallet');
  const [litGateCount, setLitGateCount] = useState<number>(meritClaimed ? 4 : 0);
  const [isAnimatingCircuit, setIsAnimatingCircuit] = useState(false);

  const gates = getSmartContractCircuitGates({
    dapodikActive,
    highestScore,
    approvedCount,
    poolAvailable: true,
  });

  // Trigger sequential gate animation when merit is claimed or user clicks test circuit
  useEffect(() => {
    if (meritClaimed) {
      setIsAnimatingCircuit(true);
      setLitGateCount(0);
    }
  }, [meritClaimed]);

  useEffect(() => {
    if (!isAnimatingCircuit) return;
    const timer = window.setInterval(() => {
      setLitGateCount((prev) => {
        if (prev >= 4) {
          setIsAnimatingCircuit(false);
          return 4;
        }
        return prev + 1;
      });
    }, 450);
    return () => window.clearInterval(timer);
  }, [isAnimatingCircuit]);

  const isFirewallBlocked = spendFeedback !== null && !spendFeedback.allowed;
  const isChannelApproved = spendFeedback !== null && spendFeedback.allowed;

  return (
    <section
      data-testid="smart-contract-switch-visualizer"
      data-channel={selectedChannel}
      data-firewall-blocked={String(isFirewallBlocked)}
      data-lit-gates={String(litGateCount)}
      className="rounded-2xl border border-black/[0.08] bg-white p-5 text-[#1D1D1F] lg:p-6"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-black/[0.08] pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="text-[16px] font-semibold text-[#7A5E25]">
            Smart Contract IF-THEN State Machine &amp; Payment Firewall
          </div>
          <h2 className="mt-1 font-display text-[25px] font-semibold tracking-[-0.018em] text-[#1D1D1F] sm:text-[27px]">
            Sirkuit Logika Pencairan &amp; Sakelar Multi-Channel Pembayaran
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setLitGateCount(0);
            setIsAnimatingCircuit(true);
          }}
          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full bg-[#31473E] px-5 py-2.5 text-[15.5px] font-medium text-white transition-colors hover:bg-[#24372F] whitespace-nowrap lg:self-auto"
        >
          <Play className="h-4.5 w-4.5 text-[#E3C992]" aria-hidden="true" />
          Simulasikan Eksekusi Circuit
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: 4-Gate IF-THEN Logic Circuit */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between text-[17px]">
            <div className="font-semibold text-[#1D1D1F]">
              Rangkaian Verifikasi 4 Syarat Konsorsium PoA
            </div>
            <div className="font-mono-num font-semibold text-[#31473E]">
              {litGateCount}/4 Gerbang Aktif
            </div>
          </div>

          <div className="rounded-2xl bg-[#F5F5F7] p-3">
            <svg
              viewBox="0 0 772 174"
              className="h-auto w-full"
              role="img"
              aria-label="Diagram sirkuit logika 4 gerbang Smart Contract IF-THEN"
            >
              {/* Circuit trace lines */}
              {[0, 1, 2].map((idx) => {
                const x1 = 98 + idx * 192;
                const x2 = x1 + 192;
                const active = litGateCount > idx;
                return (
                  <g key={idx}>
                    <line
                      x1={x1}
                      y1={64}
                      x2={x2}
                      y2={64}
                      stroke={active ? '#31473E' : '#D2D2D7'}
                      strokeWidth={3.5}
                    />
                    {active && (
                      <line
                        x1={x1}
                        y1={64}
                        x2={x2}
                        y2={64}
                        stroke="#B39150"
                        strokeWidth={2.5}
                        className="animate-dash-flow"
                      />
                    )}
                  </g>
                );
              })}

              {gates.map((gate, idx) => {
                const cx = 98 + idx * 192;
                const isLit = litGateCount >= idx + 1 && gate.passed;
                return (
                  <g key={gate.id}>
                    {isLit && isAnimatingCircuit && litGateCount === idx + 1 && (
                      <circle
                        cx={cx}
                        cy={64}
                        r={34}
                        fill="none"
                        stroke="#9A793A"
                        strokeWidth={2.5}
                        className="animate-beacon-ring"
                      />
                    )}
                    <rect
                      x={cx - 90}
                      y={14}
                      width={180}
                      height={104}
                      rx={14}
                      fill={isLit ? '#31473E' : '#FFFFFF'}
                      stroke={isLit ? '#B39150' : '#D2D2D7'}
                      strokeWidth={isLit ? 2 : 1.3}
                    />
                    <text
                      x={cx}
                      y={41}
                      textAnchor="middle"
                      className={`font-mono-num text-[13.5px] font-semibold ${
                        isLit ? 'fill-[#E3C992]' : 'fill-[#6E6E73]'
                      }`}
                    >
                      GATE 0{idx + 1} - {isLit ? 'LOLOS' : 'SIAP'}
                    </text>
                    <text
                      x={cx}
                      y={68}
                      textAnchor="middle"
                      className={`text-[15px] font-semibold ${
                        isLit ? 'fill-white' : 'fill-[#1D1D1F]'
                      }`}
                    >
                      {gate.label}
                    </text>
                    <text
                      x={cx}
                      y={95}
                      textAnchor="middle"
                      className={`font-mono-num text-[13px] font-semibold ${
                        isLit ? 'fill-[#E3ECE7]' : 'fill-[#424245]'
                      }`}
                    >
                      {gate.rule}
                    </text>
                  </g>
                );
              })}

              <text x="386" y="152" textAnchor="middle" className="fill-[#6E6E73] text-[14.5px] font-medium">
                {litGateCount === 4
                  ? 'THEN: DISBURSE_MERIT() dieksekusi otomatis ke rekening guru'
                  : 'Klik "Simulasikan Eksekusi Circuit" atau cairkan merit untuk menyalakan gerbang'}
              </text>
            </svg>
          </div>
        </div>

        {/* Right: Multi-Channel Payment Switch + Firewall */}
        <div className="flex flex-col justify-between space-y-3 lg:col-span-5">
          <div className="text-[17px] font-semibold text-[#1D1D1F]">
            Sakelar Multi-Channel Payment Switch
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {CHANNELS.map((ch) => {
              const Icon = ch.icon;
              const isSelected = selectedChannel === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChannel(ch.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-start rounded-xl p-3 text-left transition-colors ${
                    isSelected
                      ? isFirewallBlocked
                        ? 'border border-red-300 bg-[#FEF2F2] text-[#7F1D1D]'
                        : 'bg-[#31473E] text-white'
                      : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#ECECEE]'
                  }`}
                >
                  <Icon
                    className={`h-4.5 w-4.5 ${
                      isSelected
                        ? isFirewallBlocked
                          ? 'text-[#991B1B]'
                          : 'text-[#E3C992]'
                        : 'text-[#31473E]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="mt-2 text-[17px] font-semibold leading-snug">{ch.label}</div>
                  <div
                    className={`mt-0.5 text-[14.5px] ${
                      isSelected
                        ? isFirewallBlocked
                          ? 'text-[#991B1B]'
                          : 'text-[#E3ECE7]'
                        : 'text-[#6E6E73]'
                    }`}
                  >
                    {ch.sub}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Firewall Status Box */}
          <div
            role="status"
            className={`rounded-xl p-4 text-[17px] transition-colors ${
              isFirewallBlocked
                ? 'border border-red-300 bg-[#FEF2F2] text-[#7F1D1D]'
                : 'bg-[#F5F5F7] text-[#1D1D1F]'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {isFirewallBlocked ? (
                <>
                  <ShieldAlert className="h-5 w-5 shrink-0 text-[#991B1B]" aria-hidden="true" />
                  FIREWALL AKTIF - TRANSAKSI NON-EDUKASI DIBLOKIR
                </>
              ) : isChannelApproved ? (
                <>
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#31473E]" aria-hidden="true" />
                  ROUTING DIIZINKAN VIA {CHANNELS.find((c) => c.id === selectedChannel)?.label}
                </>
              ) : (
                <>
                  <ShieldCheck className="h-5 w-5 shrink-0 text-[#31473E]" aria-hidden="true" />
                  Jalur Aktif: {CHANNELS.find((c) => c.id === selectedChannel)?.label} - Firewall KHD Siaga
                </>
              )}
            </div>
            <p
              className={`mt-1.5 text-[16px] leading-relaxed ${
                isFirewallBlocked ? 'text-[#7F1D1D]' : 'text-[#424245]'
              }`}
            >
              {isFirewallBlocked
                ? 'Smart Contract memutus aliran dana secara otomatis karena kode kategori merchant tidak termasuk daftar whitelist pendidikan.'
                : 'Uji transaksi pada formulir Restricted Spending di bawah untuk melihat respons firewall merah vs hijau.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
