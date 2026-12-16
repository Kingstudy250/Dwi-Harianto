import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  Film,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  SIM_DURATION_SEC,
  SimFrameState,
  computeSimulationFrame,
  getChaptersForPreset,
} from '../utils/classroomSimulation';

import { SchoolCondition } from '../types/edusync';

interface SmartClassroomVideoPlayerProps {
  presetId: string;
  presetLabel: string;
  schoolCondition: SchoolCondition;
  studentAttendance: number;
  studentCapacity: number;
  isLiveTelemetry: boolean;
  onSyncTelemetryTick?: (sample: {
    visualAttentionPct: number;
    studentTalkRatioPct: number;
    boardInteractionsDelta: number;
    ambientTempC: number;
    co2Ppm: number;
    illuminanceLux: number;
  }) => void;
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `00:${String(s).padStart(2, '0')}`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSmartBoardContent(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  frame: SimFrameState
) {
  ctx.fillStyle = '#01261A';
  drawRoundedRect(ctx, bx, by, bw, bh, 8);
  ctx.fill();

  ctx.fillStyle = '#024731';
  drawRoundedRect(ctx, bx + 8, by + 8, bw - 16, 26, 5);
  ctx.fill();

  ctx.fillStyle = '#DFC298';
  ctx.font = '700 12px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
  const boardHeader =
    frame.presetId === 'ipas-air'
      ? 'IPAS FASE B - SIMULASI SIKLUS AIR'
      : frame.presetId === 'literasi-cerita'
      ? 'BAHASA INDONESIA - PETA CERITA'
      : 'MATEMATIKA - PECAHAN SENILAI';
  ctx.fillText(boardHeader, bx + 16, by + 25);

  const cx = bx + 14;
  const cy = by + 42;
  const cw = bw - 28;
  const ch = bh - 52;

  if (frame.presetId === 'ipas-air') {
    ctx.fillStyle = '#0369A1';
    drawRoundedRect(ctx, cx, cy + ch - 26, cw, 24, 4);
    ctx.fill();

    const sunRadius = 12 + Math.sin(frame.timeSec * 2.5) * 1.5;
    ctx.fillStyle = '#DFC298';
    ctx.beginPath();
    ctx.arc(cx + 28, cy + 20, sunRadius, 0, Math.PI * 2);
    ctx.fill();

    const evapOffset = (frame.timeSec * 20) % 26;
    ctx.strokeStyle = '#84C9B8';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      const ax = cx + 44 + i * 30;
      const ay = cy + ch - 30 - evapOffset;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax, ay - 14);
      ctx.stroke();
    }

    const cloudX = cx + cw * 0.54 + Math.sin(frame.timeSec * 0.9) * 14;
    ctx.fillStyle = frame.boardStep >= 1 ? '#D2E3D8' : '#F7F5EE';
    ctx.beginPath();
    ctx.arc(cloudX, cy + 24, 14, 0, Math.PI * 2);
    ctx.arc(cloudX + 15, cy + 20, 16, 0, Math.PI * 2);
    ctx.arc(cloudX + 30, cy + 24, 13, 0, Math.PI * 2);
    ctx.fill();

    if (frame.boardStep >= 1) {
      ctx.fillStyle = '#84C9B8';
      for (let r = 0; r < 5; r++) {
        const dropY = cy + 40 + ((frame.timeSec * 45 + r * 11) % (ch - 66));
        ctx.fillRect(cloudX + r * 8, dropY, 2.5, 8);
      }
    }

    ctx.fillStyle = '#F7F5EE';
    ctx.font = '700 12px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(
      frame.boardStep === 0
        ? '1. Evaporasi (Air Laut Menguap)'
        : frame.boardStep === 1
        ? '2. Kondensasi (Awan Terbentuk)'
        : '3. Presipitasi & Infiltrasi',
      cx + 8,
      cy + ch - 10
    );
  } else if (frame.presetId === 'literasi-cerita') {
    const stages = ['Orientasi', 'Konflik', 'Amanat'];
    const cardW = (cw - 16) / 3;
    stages.forEach((stage, idx) => {
      const isActive = idx <= frame.boardStep;
      const cardX = cx + idx * (cardW + 8);
      const lift = idx === frame.boardStep ? -3 * Math.abs(Math.sin(frame.timeSec * 2)) : 0;
      ctx.fillStyle = isActive ? '#5E7237' : '#023826';
      drawRoundedRect(ctx, cardX, cy + 4 + lift, cardW, ch - 40, 6);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 12px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(stage, cardX + 8, cy + 24 + lift);
      ctx.fillStyle = isActive ? '#EFF4E3' : 'rgba(247,245,238,0.8)';
      ctx.font = '500 10.5px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(isActive ? 'Terpetakan' : 'Menunggu', cardX + 8, cy + 42 + lift);
    });

    const akmPct = Math.round(64 + frame.normalizedProgress * 22);
    ctx.fillStyle = '#023826';
    drawRoundedRect(ctx, cx, cy + ch - 24, cw, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#DFC298';
    drawRoundedRect(ctx, cx, cy + ch - 24, (cw * akmPct) / 100, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#01261A';
    ctx.font = '700 11.5px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(`Ketuntasan AKM: ${akmPct}%`, cx + 10, cy + ch - 10);
  } else {
    const barW = cw - 20;
    const blockH = 24;

    ctx.fillStyle = '#023826';
    drawRoundedRect(ctx, cx + 10, cy + 4, barW, blockH, 4);
    ctx.fill();
    ctx.fillStyle = '#95AC67';
    drawRoundedRect(ctx, cx + 10, cy + 4, barW * 0.5, blockH, 4);
    ctx.fill();
    ctx.fillStyle = '#01261A';
    ctx.font = '700 12.5px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('1/2', cx + 18, cy + 20);

    const slideProgress =
      frame.boardStep === 0 ? 0.2 : frame.boardStep === 1 ? Math.min(1, 0.25 + frame.boardAnimProgress * 0.85) : 1;
    ctx.fillStyle = '#023826';
    drawRoundedRect(ctx, cx + 10, cy + 35, barW, blockH, 4);
    ctx.fill();
    const qX = cx + 10 + (barW * 0.5) * slideProgress;
    ctx.fillStyle = '#DFC298';
    drawRoundedRect(ctx, qX, cy + 35, barW * 0.25, blockH, 4);
    ctx.fill();
    ctx.fillStyle = '#01261A';
    ctx.fillText('1/4', qX + 10, cy + 51);

    const resultRatio = frame.boardStep === 0 ? 0.5 : frame.boardStep === 1 ? 0.5 + 0.25 * slideProgress : 0.75;
    ctx.fillStyle = '#023826';
    drawRoundedRect(ctx, cx + 10, cy + 66, barW, blockH, 4);
    ctx.fill();
    ctx.fillStyle = '#95AC67';
    drawRoundedRect(ctx, cx + 10, cy + 66, barW * resultRatio, blockH, 4);
    ctx.fill();
    ctx.fillStyle = '#01261A';
    ctx.fillText(
      resultRatio >= 0.72 ? 'Hasil: 3/4 (Senilai)' : 'Gabungkan blok...',
      cx + 18,
      cy + 82
    );
  }

  if (frame.boardTouchFlash > 0.05) {
    const touchX = bx + bw * 0.52;
    const touchY = by + bh * 0.62;
    ctx.strokeStyle = `rgba(223, 194, 152, ${frame.boardTouchFlash.toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(touchX, touchY, 10 + (1 - frame.boardTouchFlash) * 16, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawRuralChalkboardContent(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  frame: SimFrameState
) {
  // Traditional Green Hideaway chalkboard
  ctx.fillStyle = '#024731';
  drawRoundedRect(ctx, bx, by, bw, bh, 4);
  ctx.fill();

  // Chalkboard header strip
  ctx.fillStyle = 'rgba(247,245,238,0.12)';
  drawRoundedRect(ctx, bx + 8, by + 8, bw - 16, 24, 3);
  ctx.fill();

  ctx.fillStyle = '#F5E6CE';
  ctx.font = '700 11.5px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
  const boardHeader =
    frame.presetId === 'ipas-air'
      ? 'PAPAN TULIS - ALAT PERAGA SIKLUS AIR'
      : frame.presetId === 'literasi-cerita'
      ? 'PAPAN TULIS - KARTU CERITA RAKYAT'
      : 'PAPAN TULIS - KERTAS LIPAT PECAHAN';
  ctx.fillText(boardHeader, bx + 14, by + 24);

  const cx = bx + 14;
  const cy = by + 35;
  const cw = bw - 28;
  const ch = bh - 42;

  if (frame.presetId === 'ipas-air') {
    // Handmade paper-cutout water cycle pinned to green chalkboard
    ctx.fillStyle = '#84C9B8';
    drawRoundedRect(ctx, cx, cy + ch - 24, cw, 22, 3);
    ctx.fill();

    // Sun craft cutout
    ctx.fillStyle = '#DFC298';
    ctx.beginPath();
    ctx.arc(cx + 28, cy + 20, 12 + Math.sin(frame.timeSec * 2) * 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Olive paper hill on right
    ctx.fillStyle = '#95AC67';
    ctx.beginPath();
    ctx.moveTo(cx + cw * 0.52, cy + ch - 24);
    ctx.quadraticCurveTo(cx + cw * 0.72, cy + 16, cx + cw, cy + ch - 24);
    ctx.closePath();
    ctx.fill();

    // Cotton/paper cloud
    const cloudX = cx + cw * 0.44 + Math.sin(frame.timeSec * 0.9) * 10;
    ctx.fillStyle = '#F7F5EE';
    ctx.beginPath();
    ctx.arc(cloudX, cy + 22, 12, 0, Math.PI * 2);
    ctx.arc(cloudX + 14, cy + 18, 14, 0, Math.PI * 2);
    ctx.arc(cloudX + 27, cy + 22, 11, 0, Math.PI * 2);
    ctx.fill();

    // Chalk dashed rain lines
    if (frame.boardStep >= 1) {
      ctx.fillStyle = '#E6F4F1';
      for (let r = 0; r < 5; r++) {
        const dropY = cy + 36 + ((frame.timeSec * 40 + r * 10) % (ch - 60));
        ctx.fillRect(cloudX + r * 7, dropY, 2.5, 7);
      }
    }

    ctx.fillStyle = '#01261A';
    ctx.font = '700 11.5px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(
      frame.boardStep === 0
        ? 'Kertas Peraga 1: Air Menguap'
        : frame.boardStep === 1
        ? 'Kertas Peraga 2: Jadi Awan'
        : 'Kertas Peraga 3: Turun Hujan',
      cx + 8,
      cy + ch - 8
    );
  } else if (frame.presetId === 'literasi-cerita') {
    const cards = ['Awal Cerita', 'Masalah', 'Pesan Baik'];
    const cardW = (cw - 16) / 3;
    cards.forEach((c, idx) => {
      const cardX = cx + idx * (cardW + 8);
      const isActive = idx <= frame.boardStep;
      ctx.fillStyle = isActive ? '#F5E6CE' : '#EFF4E3';
      drawRoundedRect(ctx, cardX, cy + 4, cardW, ch - 18, 4);
      ctx.fill();
      // Red push-pin
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(cardX + cardW / 2, cy + 10, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#01261A';
      ctx.font = '700 11px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(c, cardX + 8, cy + 30);
      ctx.fillStyle = '#4A5B2A';
      ctx.font = '700 10px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(isActive ? 'Ditempel' : 'Siap', cardX + 8, cy + 45);
    });
  } else {
    // Origami folded paper cutouts (alat peraga kertas lipat) for fractions
    const paperW = cw - 24;
    ctx.strokeStyle = 'rgba(247,245,238,0.45)';
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(cx + 12, cy + 2, paperW, 20);
    ctx.setLineDash([]);
    ctx.fillStyle = '#DFC298';
    drawRoundedRect(ctx, cx + 12, cy + 2, paperW * 0.5, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#01261A';
    ctx.font = '700 11px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('Lipat 1/2', cx + 20, cy + 16);

    const slideProgress =
      frame.boardStep === 0 ? 0.2 : frame.boardStep === 1 ? Math.min(1, 0.25 + frame.boardAnimProgress * 0.85) : 1;
    const foldedX = cx + 12 + (paperW * 0.5) * slideProgress;
    ctx.fillStyle = '#886239';
    drawRoundedRect(ctx, foldedX, cy + 27, paperW * 0.25, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('1/4', foldedX + 10, cy + 41);

    const combined = frame.boardStep === 0 ? 0.5 : frame.boardStep === 1 ? 0.5 + 0.25 * slideProgress : 0.75;
    ctx.fillStyle = '#F7F5EE';
    drawRoundedRect(ctx, cx + 12, cy + 52, paperW * combined, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#01261A';
    ctx.fillText(combined >= 0.72 ? 'Kertas Lipat = 3/4 Utuh' : 'Tempel kertas lipat...', cx + 18, cy + 66);
  }
}

function drawClassroomScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: SimFrameState,
  showEdgeOverlay: boolean
) {
  const isRural = frame.schoolCondition === 'pelosok-3t';
  ctx.clearRect(0, 0, width, height);

  const wallGrad = ctx.createLinearGradient(0, 0, 0, height * 0.52);
  wallGrad.addColorStop(0, isRural ? '#F6F4EC' : '#F1F5F9');
  wallGrad.addColorStop(1, isRural ? '#EAE4D3' : '#E2E8F0');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, width, height * 0.52);

  const floorGrad = ctx.createLinearGradient(0, height * 0.52, 0, height);
  floorGrad.addColorStop(0, isRural ? '#DFCBB0' : '#E7D8C3');
  floorGrad.addColorStop(1, isRural ? '#C8AE8B' : '#D6C2A5');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, height * 0.52, width, height * 0.48);

  ctx.strokeStyle = 'rgba(15, 38, 67, 0.07)';
  ctx.lineWidth = 1;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + i * 85, height * 0.52);
    ctx.lineTo(width * 0.5 + i * 165, height);
    ctx.stroke();
  }

  // Left Window: Green Hills Backdrop in Rural 3T Mode vs Sky in Urban Mode
  const winX = width * 0.04;
  const winY = height * 0.11;
  const winW = width * 0.15;
  const winH = height * 0.27;
  ctx.fillStyle = '#BAE6FD';
  drawRoundedRect(ctx, winX, winY, winW, winH, 6);
  ctx.fill();

  if (isRural) {
    // Distant & foreground green rolling hills + sun
    ctx.fillStyle = '#DFC298';
    ctx.beginPath();
    ctx.arc(winX + winW * 0.72, winY + winH * 0.26, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5E7237';
    ctx.beginPath();
    ctx.moveTo(winX, winY + winH);
    ctx.quadraticCurveTo(winX + winW * 0.35, winY + winH * 0.42, winX + winW, winY + winH * 0.72);
    ctx.lineTo(winX + winW, winY + winH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#95AC67';
    ctx.beginPath();
    ctx.moveTo(winX, winY + winH * 0.85);
    ctx.quadraticCurveTo(winX + winW * 0.65, winY + winH * 0.5, winX + winW, winY + winH * 0.86);
    ctx.lineTo(winX + winW, winY + winH);
    ctx.lineTo(winX, winY + winH);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = isRural ? '#6B4B29' : '#64748B';
  ctx.lineWidth = 3;
  ctx.strokeRect(winX, winY, winW, winH);
  if (isRural) {
    // Wooden window mullions
    ctx.beginPath();
    ctx.moveTo(winX + winW * 0.5, winY);
    ctx.lineTo(winX + winW * 0.5, winY + winH);
    ctx.stroke();
  }

  const beamShift = Math.sin(frame.timeSec * 0.4) * 10;
  ctx.fillStyle = 'rgba(245, 230, 206, 0.22)';
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.lineTo(width * 0.31 + beamShift, height * 0.85);
  ctx.lineTo(width * 0.06 + beamShift, height * 0.85);
  ctx.closePath();
  ctx.fill();

  // Top center sensor or Solar Edge Box
  if (isRural) {
    // Offline-first Solar Edge Box mounted on right wall
    const boxX = width * 0.78;
    const boxY = height * 0.13;
    const boxW = width * 0.175;
    const boxH = 74;

    // Solar panel roof cap
    ctx.fillStyle = '#012217';
    drawRoundedRect(ctx, boxX + 8, boxY - 12, boxW - 16, 12, 3);
    ctx.fill();
    ctx.strokeStyle = '#DFC298';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(boxX + 12, boxY - 10, boxW - 24, 8);

    // Edge Box casing
    ctx.fillStyle = '#012217';
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 8);
    ctx.fill();
    ctx.strokeStyle = frame.offlineSyncPhase === 'online-synced' ? '#A8BC7C' : '#DFC298';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 10px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('KOTAK EDGE 3T', boxX + 10, boxY + 18);

    // Solar battery bar 94%
    ctx.fillStyle = '#024731';
    drawRoundedRect(ctx, boxX + 10, boxY + 25, boxW - 20, 14, 3);
    ctx.fill();
    ctx.fillStyle = '#95AC67';
    drawRoundedRect(ctx, boxX + 12, boxY + 27, (boxW - 24) * 0.94, 10, 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 9.5px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(`SURYA ${frame.solarBatteryPct}%`, boxX + 16, boxY + 35);

    // Animated storage/sync indicator inside box
    const isSynced = frame.offlineSyncPhase === 'online-synced';
    ctx.fillStyle = isSynced ? '#5E7237' : '#886239';
    drawRoundedRect(ctx, boxX + 10, boxY + 45, boxW - 20, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 9px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(isSynced ? 'TERKIRIM OTOMATIS' : 'SIMPAN MEMORI', boxX + 14, boxY + 58.5);

    // Animated signal wave above Edge Box when online-synced
    if (isSynced) {
      const wavePulse = 1 + (frame.timeSec * 2) % 1;
      ctx.strokeStyle = 'rgba(168, 188, 124, 0.92)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(boxX + boxW / 2, boxY - 14, 9 * wavePulse, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#012217';
    drawRoundedRect(ctx, width * 0.44, height * 0.02, 82, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#A8BC7C';
    ctx.beginPath();
    ctx.arc(width * 0.44 + 14, height * 0.02 + 9, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 10px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('IOT-NODE', width * 0.44 + 24, height * 0.02 + 12.5);
  }

  // Board: Wooden-Framed Green Chalkboard in Rural 3T Mode vs Digital Smart Board
  const boardW = width * 0.48;
  const boardH = height * 0.315;
  const boardX = isRural ? width * 0.23 : (width - boardW) / 2;
  const boardY = height * 0.105;

  if (isRural) {
    ctx.fillStyle = '#6B4B29';
    drawRoundedRect(ctx, boardX - 7, boardY - 7, boardW + 14, boardH + 14, 7);
    ctx.fill();
    drawRuralChalkboardContent(ctx, boardX, boardY, boardW, boardH, frame);
  } else {
    ctx.fillStyle = '#012217';
    drawRoundedRect(ctx, boardX - 5, boardY - 5, boardW + 10, boardH + 10, 10);
    ctx.fill();
    drawSmartBoardContent(ctx, boardX, boardY, boardW, boardH, frame);
  }

  // Classroom Desks
  const desks = [
    { x: width * 0.18, y: height * 0.67, w: width * 0.23, h: 24 },
    { x: width * 0.46, y: height * 0.67, w: width * 0.29, h: 24 },
    { x: width * 0.23, y: height * 0.84, w: width * 0.44, h: 26 },
  ];
  desks.forEach((d) => {
    ctx.fillStyle = '#886239';
    drawRoundedRect(ctx, d.x, d.y, d.w, d.h, 5);
    ctx.fill();
    ctx.fillStyle = '#6B4B29';
    ctx.fillRect(d.x, d.y + d.h - 4, d.w, 4);
    ctx.fillStyle = '#F7F5EE';
    ctx.fillRect(d.x + 22, d.y + 5, 22, 12);
    ctx.fillRect(d.x + d.w - 48, d.y + 5, 22, 12);
  });

  // Actors
  const sortedActors = [...frame.actors].sort((a, b) => a.y - b.y);
  sortedActors.forEach((actor) => {
    const px = actor.x * width;
    const py = actor.y * height;
    const bob = actor.atBoard || actor.role === 'teacher' ? Math.sin(frame.timeSec * 6) * 1.5 : 0;

    ctx.fillStyle = 'rgba(1, 34, 23, 0.18)';
    ctx.beginPath();
    ctx.ellipse(px, py + 24, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = actor.role === 'teacher' ? '#024731' : '#DC2626';
    drawRoundedRect(ctx, px - 12, py - 2 + bob, 24, 24, 7);
    ctx.fill();

    if (actor.role === 'student') {
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, px - 11, py - 2 + bob, 22, 11, 5);
      ctx.fill();
    } else {
      ctx.fillStyle = '#95AC67';
      ctx.fillRect(px - 3, py - 2 + bob, 6, 20);
    }

    if (actor.handRaised) {
      const wave = Math.sin(frame.timeSec * 8) * 2;
      ctx.strokeStyle = '#F3C6A5';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px + 10, py + 4 + bob);
      ctx.lineTo(px + 16, py - 15 + wave + bob);
      ctx.stroke();
    }

    const headY = py - 14 + bob;
    ctx.fillStyle = actor.role === 'teacher' ? '#F3C6A5' : '#F2C19E';
    ctx.beginPath();
    ctx.arc(px, headY, 10, 0, Math.PI * 2);
    ctx.fill();

    if (actor.role === 'teacher') {
      ctx.strokeStyle = '#95AC67';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px, headY, 11, Math.PI * 0.85, Math.PI * 2.15);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(px, headY - 2, 10, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    if (showEdgeOverlay && actor.role === 'student') {
      ctx.fillStyle = 'rgba(94, 114, 55, 0.78)';
      ctx.beginPath();
      ctx.arc(px, headY, 10.5, 0, Math.PI * 2);
      ctx.fill();

      const bx = px - 17;
      const by = headY - 16;
      const bw = 34;
      const bh = 44;
      ctx.strokeStyle = actor.speaking ? '#DFC298' : '#A8BC7C';
      ctx.lineWidth = 1.8;
      const len = 7;
      ctx.beginPath();
      ctx.moveTo(bx, by + len);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + len, by);
      ctx.moveTo(bx + bw - len, by);
      ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw, by + len);
      ctx.moveTo(bx, by + bh - len);
      ctx.lineTo(bx, by + bh);
      ctx.lineTo(bx + len, by + bh);
      ctx.moveTo(bx + bw - len, by + bh);
      ctx.lineTo(bx + bw, by + bh);
      ctx.lineTo(bx + bw, by + bh - len);
      ctx.stroke();

      ctx.fillStyle = '#012217';
      drawRoundedRect(ctx, px - 28, by - 16, 56, 15, 4);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 9.5px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(`ANON ${actor.attentionScore}%`, px - 24, by - 5.5);
    }

    if (actor.speaking) {
      const pulse = 1 + Math.sin(frame.timeSec * 9) * 0.25;
      ctx.strokeStyle = '#DFC298';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, headY - 24, 5 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // Top-left HUD badge (including Offline <-> Online Cycle indicator in Rural 3T mode)
  if (isRural) {
    const isSynced = frame.offlineSyncPhase === 'online-synced';
    ctx.fillStyle = 'rgba(1, 34, 23, 0.92)';
    drawRoundedRect(ctx, 12, 12, 344, 30, 6);
    ctx.fill();
    ctx.fillStyle = isSynced ? '#A8BC7C' : '#DFC298';
    ctx.beginPath();
    ctx.arc(25, 27, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 11.5px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(
      isSynced
        ? 'Sinyal Ada: Terkirim Otomatis (Surya 94%)'
        : 'Offline: Tersimpan Aman di Memori (Surya 94%)',
      36,
      31
    );
  } else {
    ctx.fillStyle = 'rgba(1, 34, 23, 0.90)';
    drawRoundedRect(ctx, 12, 12, 236, 30, 6);
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(25, 27, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 12px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(
      showEdgeOverlay ? 'EDGE VISION - PRIVACY ON' : 'KAMERA KELAS - MODE BERSIH',
      36,
      31
    );
  }

  // Bottom-left Edge Audio Prosody Spectrum
  ctx.fillStyle = 'rgba(1, 34, 23, 0.90)';
  drawRoundedRect(ctx, 12, height - 62, 174, 50, 6);
  ctx.fill();
  ctx.fillStyle = '#D8E6DC';
  ctx.font = '700 10.5px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(isRural ? 'SUARA DISKUSI LOKAL' : 'EDGE AUDIO PROSODY', 20, height - 45);
  frame.audioSpectrum.forEach((amp, i) => {
    const barH = Math.max(4, amp * 22);
    ctx.fillStyle = amp > 0.65 ? '#DFC298' : '#A8BC7C';
    ctx.fillRect(20 + i * 11, height - 18 - barH, 7, barH);
  });

  // Bottom-right Live Telemetry Chip
  ctx.fillStyle = 'rgba(1, 34, 23, 0.90)';
  drawRoundedRect(ctx, width - 234, height - 62, 222, 50, 6);
  ctx.fill();
  ctx.fillStyle = '#DFC298';
  ctx.font = '700 12px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(
    `ATENSI ${frame.instantAttentionPct}% - DIALOG ${frame.instantTalkRatioPct}%`,
    width - 222,
    height - 40
  );
  ctx.fillStyle = '#D8E6DC';
  ctx.font = '600 11px "SF Pro Text", "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(
    `${frame.ambientTempC.toFixed(1)}°C - ${frame.co2Ppm} ppm - ${frame.illuminanceLux} lux`,
    width - 222,
    height - 22
  );
}

export const SmartClassroomVideoPlayer: React.FC<SmartClassroomVideoPlayerProps> = ({
  presetId,
  presetLabel,
  schoolCondition,
  studentAttendance,
  studentCapacity,
  isLiveTelemetry,
  onSyncTelemetryTick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.5>(1);
  const [showEdgeOverlay, setShowEdgeOverlay] = useState(true);
  const [displayTimeSec, setDisplayTimeSec] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [activeSubtitle, setActiveSubtitle] = useState(
    getChaptersForPreset(presetId)[0].subtitle
  );
  const [isRecordingClip, setIsRecordingClip] = useState(false);

  const simTimeRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const playbackRateRef = useRef(playbackRate);
  const showOverlayRef = useRef(showEdgeOverlay);
  const presetIdRef = useRef(presetId);
  const schoolConditionRef = useRef(schoolCondition);
  const isLiveTelemetryRef = useRef(isLiveTelemetry);
  const syncCallbackRef = useRef(onSyncTelemetryTick);
  const lastUiSyncRef = useRef(0);
  const lastTelemetrySyncRef = useRef(0);
  const prevBoardTouchesAddedRef = useRef(0);

  isPlayingRef.current = isPlaying;
  playbackRateRef.current = playbackRate;
  showOverlayRef.current = showEdgeOverlay;
  presetIdRef.current = presetId;
  schoolConditionRef.current = schoolCondition;
  isLiveTelemetryRef.current = isLiveTelemetry;
  syncCallbackRef.current = onSyncTelemetryTick;

  const chapters = getChaptersForPreset(presetId);

  useEffect(() => {
    simTimeRef.current = 0;
    prevBoardTouchesAddedRef.current = 0;
    setDisplayTimeSec(0);
    setActiveChapterIdx(0);
    setActiveSubtitle(getChaptersForPreset(presetId)[0].subtitle);
  }, [presetId, schoolCondition]);

  useEffect(() => {
    if (isLiveTelemetry) {
      setIsPlaying(true);
    }
  }, [isLiveTelemetry]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTimestamp = performance.now();

    const renderLoop = (now: number) => {
      const dt = Math.min(0.1, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      if (isPlayingRef.current) {
        const nextRaw = simTimeRef.current + dt * playbackRateRef.current;
        if (nextRaw >= SIM_DURATION_SEC) {
          prevBoardTouchesAddedRef.current = 0;
        }
        simTimeRef.current = nextRaw % SIM_DURATION_SEC;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 720;
      const cssH = canvas.clientHeight || 405;
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const frame = computeSimulationFrame(
        presetIdRef.current,
        simTimeRef.current,
        schoolConditionRef.current
      );
      ctx.save();
      ctx.scale(dpr, dpr);
      drawClassroomScene(ctx, cssW, cssH, frame, showOverlayRef.current);
      ctx.restore();

      if (now - lastUiSyncRef.current >= 200) {
        lastUiSyncRef.current = now;
        setDisplayTimeSec(Number(frame.timeSec.toFixed(1)));
        setActiveChapterIdx(frame.activeChapter.index);
        setActiveSubtitle(frame.activeChapter.subtitle);
      }

      if (
        isPlayingRef.current &&
        isLiveTelemetryRef.current &&
        syncCallbackRef.current &&
        now - lastTelemetrySyncRef.current >= 2000
      ) {
        lastTelemetrySyncRef.current = now;
        const deltaTouches = Math.max(
          0,
          frame.instantBoardTouchesAdded - prevBoardTouchesAddedRef.current
        );
        prevBoardTouchesAddedRef.current = frame.instantBoardTouchesAdded;
        syncCallbackRef.current({
          visualAttentionPct: frame.instantAttentionPct,
          studentTalkRatioPct: frame.instantTalkRatioPct,
          boardInteractionsDelta: deltaTouches,
          ambientTempC: frame.ambientTempC,
          co2Ppm: frame.co2Ppm,
          illuminanceLux: frame.illuminanceLux,
        });
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleSeek = (nextSec: number) => {
    const clamped = Math.max(0, Math.min(SIM_DURATION_SEC - 0.1, nextSec));
    simTimeRef.current = clamped;
    const frame = computeSimulationFrame(presetId, clamped, schoolCondition);
    prevBoardTouchesAddedRef.current = frame.instantBoardTouchesAdded;
    setDisplayTimeSec(Number(clamped.toFixed(1)));
    setActiveChapterIdx(frame.activeChapter.index);
    setActiveSubtitle(frame.activeChapter.subtitle);
  };

  const handleExportVideoClip = () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      return;
    }
    if (isRecordingClip) return;

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `simulasi-smart-classroom-${presetId}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setIsRecordingClip(false);
      };

      setIsRecordingClip(true);
      setIsPlaying(true);
      recorder.start();
      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, 4500);
    } catch {
      setIsRecordingClip(false);
    }
  };

  const isOfflinePhase = displayTimeSec < 12;

  return (
    <div
      data-testid="smart-classroom-video-player"
      data-sim-playing={String(isPlaying)}
      data-sim-preset={presetId}
      data-school-condition={schoolCondition}
      data-sim-time={displayTimeSec.toFixed(1)}
      data-sim-overlay={String(showEdgeOverlay)}
      data-sim-chapter={String(activeChapterIdx)}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white text-[#1D1D1F]"
    >
      {/* Top Simulation Video Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] px-5 py-3.5 text-[17px]">
        <div className="flex items-center gap-2 font-semibold text-[#1D1D1F]">
          <Film className="h-5 w-5 text-[#7A5E25]" aria-hidden="true" />
          <div className="truncate">{presetLabel}</div>
        </div>
        <div className="font-mono-num text-[15px] font-medium text-[#6E6E73]">
          NFC: {studentAttendance}/{studentCapacity} Murid - {formatSec(displayTimeSec)} / 00:24
        </div>
      </div>

      {/* Live 16:9 Canvas Simulation Viewport */}
      <div className="relative aspect-video w-full bg-[#1D1D1F]">
        <canvas
          ref={canvasRef}
          data-testid="smart-classroom-video-canvas"
          aria-label="Simulasi video Smart Classroom IoT dengan pergerakan guru, murid, papan pintar, dan anonimisasi wajah"
          className="block h-full w-full"
        />
      </div>

      {/* Synchronized Pedagogic Subtitle Caption */}
      <div className="border-t border-black/[0.08] bg-[#F5F5F7] px-5 py-3.5 text-[16.5px] leading-relaxed text-[#424245]">
        {schoolCondition === 'pelosok-3t' && (
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[15px] font-semibold">
            <div className={isOfflinePhase ? 'text-[#7A5E25]' : 'text-[#31473E]'}>
              {isOfflinePhase
                ? 'Siklus Sinyal: Offline: Tersimpan Aman di Memori'
                : 'Siklus Sinyal: Sinyal Ada: Terkirim Otomatis'}
            </div>
            <div className="font-mono-num text-[#6E6E73]">
              Kotak Edge Surya: 94%
            </div>
          </div>
        )}
        <strong className="font-semibold text-[#7A5E25]">
          {chapters[activeChapterIdx]?.sensorFocus}:
        </strong>{' '}
        {activeSubtitle}
      </div>

      {/* Interactive Video Playback & Chapter Bar */}
      <div className="space-y-3 border-t border-black/[0.08] bg-white px-5 py-4">
        <div className="flex items-center gap-3">
          <label htmlFor="sim-scrubber" className="sr-only">
            Garis waktu simulasi video Smart Classroom IoT
          </label>
          <input
            id="sim-scrubber"
            type="range"
            min={0}
            max={SIM_DURATION_SEC - 0.1}
            step={0.1}
            value={displayTimeSec}
            onChange={(e) => handleSeek(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-[#31473E]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Jeda Simulasi Video' : 'Putar Simulasi Video'}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#31473E] px-4 py-2 text-[15.5px] font-medium text-white transition-colors hover:bg-[#24372F] whitespace-nowrap"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 text-[#E3C992]" aria-hidden="true" />
                  Jeda Video
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-[#E3C992]" aria-hidden="true" />
                  Putar Video
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSeek(0)}
              aria-label="Ulangi simulasi video dari awal"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-3.5 py-2 text-[15.5px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4 text-[#6E6E73]" aria-hidden="true" />
              Ulangi
            </button>

            <button
              type="button"
              onClick={() => setPlaybackRate((r) => (r === 1 ? 1.5 : 1))}
              aria-label={`Kecepatan simulasi ${playbackRate}x`}
              className="rounded-full border border-black/[0.1] bg-white px-3.5 py-2 font-mono-num text-[15.5px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] whitespace-nowrap"
            >
              {playbackRate}x
            </button>

            <button
              type="button"
              onClick={() => setShowEdgeOverlay((v) => !v)}
              aria-pressed={showEdgeOverlay}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[15.5px] font-medium transition-colors whitespace-nowrap ${
                showEdgeOverlay
                  ? 'border-[#31473E] bg-[#31473E]/5 text-[#31473E]'
                  : 'border-black/[0.1] bg-white text-[#6E6E73] hover:bg-[#F5F5F7]'
              }`}
            >
              {showEdgeOverlay ? (
                <Eye className="h-4 w-4 text-[#31473E]" aria-hidden="true" />
              ) : (
                <EyeOff className="h-4 w-4 text-[#6E6E73]" aria-hidden="true" />
              )}
              Lapisan Edge Vision
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportVideoClip}
            disabled={isRecordingClip}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-3.5 py-2 text-[15.5px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] disabled:opacity-60 whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-[#7A5E25]" aria-hidden="true" />
            {isRecordingClip ? 'Merekam 4.5 dtk...' : 'Unduh Klip (.webm)'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-0.5">
          {chapters.map((chap) => {
            const isActive = chap.index === activeChapterIdx;
            return (
              <button
                key={chap.index}
                type="button"
                onClick={() => handleSeek(chap.startSec)}
                className={`rounded-xl px-3 py-2.5 text-left text-[15px] transition-colors ${
                  isActive
                    ? 'bg-[#31473E] font-semibold text-white'
                    : 'bg-[#F5F5F7] text-[#424245] hover:bg-[#ECECEE]'
                }`}
              >
                <div className="truncate">
                  {chap.index + 1}. {chap.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
