import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Workstation,
  Reservation,
  CalendarViewMode,
  LabId,
  normalizeLab,
  labTagClass,
  collectLabs,
  DEFAULT_LABS,
} from '../types';
import {
  formatTime,
  formatDateFull,
  formatDateShort,
  formatEndDateTime,
  isSameDay,
  formatBayLabel,
  getCurrentActiveReservation,
  getTimeRemaining,
} from '../utils/dateUtils';
import { formatStorageCellLabel } from '../api';
import type { StorageLatestMap } from '../types';
import { WorkstationThumbnail } from './WorkstationThumbnail';
import { isOverlapping } from '../utils/fairUseValidator';
import { getSoftInterval, getHardInterval } from '../utils/sharedUse';
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown,
  Calendar as CalendarIcon, 
  Plus, 
  AlertTriangle,
  Share2,
  Radio,
} from 'lucide-react';

export const LabTag: React.FC<{ lab?: string | null; className?: string }> = ({
  lab,
  className = '',
}) => {
  const id = normalizeLab(lab);
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded-md border text-[9px] sm:text-[10px] font-extrabold tracking-wide uppercase ${labTagClass(id)} ${className}`}
    >
      {id}
    </span>
  );
};

export const getWorkstationColorInfo = (bayNumber: number | string) => {
  const num = Number(bayNumber);
  if (num === 4) {
    return {
      badge: 'bg-blue-100 text-blue-900 border-blue-300 font-bold',
      icon: 'text-blue-700',
      borderLeft: 'border-l-4 border-l-blue-600',
      name: 'Baia 04 (Azul)',
    };
  }
  if (num === 7) {
    return {
      badge: 'bg-purple-100 text-purple-900 border-purple-300 font-bold',
      icon: 'text-purple-700',
      borderLeft: 'border-l-4 border-l-purple-600',
      name: 'Baia 07 (Roxo)',
    };
  }
  if (num === 2) {
    return {
      badge: 'bg-amber-100 text-amber-900 border-amber-300 font-bold',
      icon: 'text-amber-700',
      borderLeft: 'border-l-4 border-l-amber-600',
      name: 'Baia 02 (Âmbar)',
    };
  }
  if (String(bayNumber).toUpperCase() === 'IGC') {
    return {
      badge: 'bg-slate-100 text-slate-900 border-slate-300 font-bold',
      icon: 'text-slate-700',
      borderLeft: 'border-l-4 border-l-slate-600',
      name: 'Dados IGC',
    };
  }
  return {
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold',
    icon: 'text-emerald-700',
    borderLeft: 'border-l-4 border-l-emerald-600',
    name: `Baia ${bayNumber}`,
  };
};

interface CalendarViewProps {
  workstations: Workstation[];
  reservations: Reservation[];
  labs?: LabId[];
  /** Latest disk reports from lab PC agents (keyed by workstation id) */
  storageLatest?: StorageLatestMap;
  onSlotClick: (workstationId: string, date: Date, startHour: number, endHour?: number) => void;
  /** Week/month: drag across day columns to book a date range on one baia */
  onDaysSelect?: (workstationId: string, startDay: Date, endDay: Date) => void;
  onReservationClick: (reservation: Reservation) => void;
  onQuickCheckIn?: (workstationId: string) => void;
  /** Click bay photo -> read-only machine info */
  onWorkstationInfo?: (workstation: Workstation) => void;
  /** Toggle presence on shared-use bookings */
  onToggleActiveNow?: (reservationId: string, active: boolean) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  workstations,
  reservations,
  labs: labsProp,
  storageLatest = {},
  onSlotClick,
  onDaysSelect,
  onReservationClick,
  onWorkstationInfo,
  onToggleActiveNow,
}) => {
  const [viewMode, setViewMode] = useState<CalendarViewMode>('day');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedWsFilter, setSelectedWsFilter] = useState<string>('all');
  /** Day cronograma slide: next → left, prev → right */
  const [daySlideDir, setDaySlideDir] = useState<'next' | 'prev' | null>(null);
  const [daySlideKey, setDaySlideKey] = useState(0);
  /** Accordion open state per lab (default: open) */
  const [labOpen, setLabOpen] = useState<Record<string, boolean>>({});

  // Excel-like freeze: synced scroll between baia col / hours header / grid
  const dayLeftRef = useRef<HTMLDivElement>(null);
  const dayHeaderRef = useRef<HTMLDivElement>(null);
  const dayMainRef = useRef<HTMLDivElement>(null);
  const dayScrollSyncing = useRef(false);

  // Drag-to-schedule state for timeline
  const [dragState, setDragState] = useState<{
    wsId: string;
    startHour: number;
    currentHour: number;
  } | null>(null);

  // Drag-to-select days (week/month): timestamps of the day starts
  const [periodDrag, setPeriodDrag] = useState<{
    wsId: string;
    startDay: number;
    currentDay: number;
  } | null>(null);

  const isLabExpanded = useCallback(
    (lab: string) => labOpen[lab] !== false,
    [labOpen]
  );

  const toggleLab = useCallback((lab: string) => {
    setLabOpen((prev) => ({ ...prev, [lab]: prev[lab] === false ? true : false }));
  }, []);

  const syncDayScroll = useCallback((source: 'left' | 'header' | 'main') => {
    if (dayScrollSyncing.current) return;
    const left = dayLeftRef.current;
    const header = dayHeaderRef.current;
    const main = dayMainRef.current;
    if (!left || !header || !main) return;
    dayScrollSyncing.current = true;
    if (source === 'main') {
      left.scrollTop = main.scrollTop;
      header.scrollLeft = main.scrollLeft;
    } else if (source === 'left') {
      main.scrollTop = left.scrollTop;
    } else if (source === 'header') {
      main.scrollLeft = header.scrollLeft;
    }
    requestAnimationFrame(() => {
      dayScrollSyncing.current = false;
    });
  }, []);

  // Global mouseup listener so dragging outside the element releases cleanly
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (dragState) {
        const minH = Math.min(dragState.startHour, dragState.currentHour);
        const maxH = Math.max(dragState.startHour, dragState.currentHour);
        const finalEndH = minH === maxH ? Math.min(23, minH + 3) : Math.min(24, maxH + 1);
        onSlotClick(dragState.wsId, selectedDate, minH, finalEndH);
        setDragState(null);
      }
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [dragState, onSlotClick, selectedDate]);

  // Same idea for week/month: release anywhere to confirm the selected day range
  useEffect(() => {
    if (!periodDrag) return;
    const handleUp = () => {
      const minMs = Math.min(periodDrag.startDay, periodDrag.currentDay);
      const maxMs = Math.max(periodDrag.startDay, periodDrag.currentDay);
      const startDay = new Date(minMs);
      const endDay = new Date(maxMs);
      setPeriodDrag(null);
      if (onDaysSelect) {
        onDaysSelect(periodDrag.wsId, startDay, endDay);
      } else if (minMs === maxMs) {
        onSlotClick(periodDrag.wsId, startDay, 9, 12);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPeriodDrag(null);
    };
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('keydown', handleKey);
    };
  }, [periodDrag, onDaysSelect, onSlotClick]);

  // Drop any half-done selection when switching views
  useEffect(() => {
    setPeriodDrag(null);
  }, [viewMode]);

  const isToday = isSameDay(selectedDate, new Date());
  const now = new Date();

  // Navigation handlers
  const handlePrev = () => {
    const next = new Date(selectedDate);
    if (viewMode === 'day') {
      next.setDate(next.getDate() - 1);
      setDaySlideDir('prev'); // toward right
      setDaySlideKey((k) => k + 1);
    } else if (viewMode === 'week') next.setDate(next.getDate() - 7);
    else if (viewMode === 'month') next.setMonth(next.getMonth() - 1);
    setSelectedDate(next);
  };

  const handleNext = () => {
    const next = new Date(selectedDate);
    if (viewMode === 'day') {
      next.setDate(next.getDate() + 1);
      setDaySlideDir('next'); // toward left
      setDaySlideKey((k) => k + 1);
    } else if (viewMode === 'week') next.setDate(next.getDate() + 7);
    else if (viewMode === 'month') next.setMonth(next.getMonth() + 1);
    setSelectedDate(next);
  };

  const handleToday = () => {
    setDaySlideDir(null);
    setSelectedDate(new Date());
  };

  const visibleWorkstations =
    selectedWsFilter === 'all'
      ? workstations
      : selectedWsFilter.startsWith('lab:')
      ? workstations.filter((w) => normalizeLab(w.lab) === selectedWsFilter.slice(4))
      : workstations.filter((w) => w.id === selectedWsFilter);

  const labOrder = useMemo(
    () => collectLabs(labsProp || DEFAULT_LABS, workstations),
    [labsProp, workstations]
  );

  const workstationsByLab = useMemo(() => {
    const groups: { lab: LabId; items: Workstation[] }[] = [];
    for (const lab of labOrder) {
      const items = visibleWorkstations.filter((w) => normalizeLab(w.lab) === lab);
      if (items.length) groups.push({ lab, items });
    }
    return groups;
  }, [visibleWorkstations, labOrder]);

  // Faster vertical wheel scroll in day cronograma (left + main stay synced)
  useEffect(() => {
    if (viewMode !== 'day') return;
    const main = dayMainRef.current;
    const left = dayLeftRef.current;
    if (!main || !left) return;

    const SPEED = 2.35;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      const next = main.scrollTop + e.deltaY * SPEED;
      main.scrollTop = next;
      left.scrollTop = next;
    };

    main.addEventListener('wheel', onWheel, { passive: false });
    left.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      main.removeEventListener('wheel', onWheel);
      left.removeEventListener('wheel', onWheel);
    };
  }, [viewMode, daySlideKey, workstationsByLab, labOpen]);

  // 1. DAY VIEW
  const hoursArray = Array.from({ length: 24 }, (_, i) => i);
  // Mobile/notebook keep solid mins; large screens flex-fill leftover vertical space
  const ROW_H =
    'min-h-[96px] sm:min-h-[112px] lg:min-h-[128px] flex-1 basis-0';
  const ACCORDION_H = 'h-8 shrink-0';
  const currentHourDecimal = now.getHours() + now.getMinutes() / 60;
  const currentLinePercent = (currentHourDecimal / 24) * 100;

  const dayReservations = reservations.filter((r) => {
    if (r.status === 'cancelled') return false;
    const rStart = new Date(r.startTime);
    const rEnd = new Date(r.endTime);

    const dayStart = new Date(selectedDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(selectedDate);
    dayEnd.setHours(23, 59, 59, 999);

    return rStart <= dayEnd && rEnd >= dayStart;
  });

  // 2. WEEK VIEW
  const weekStart = (() => {
    const d = new Date(selectedDate);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const mon = new Date(d.setDate(diff));
    mon.setHours(0, 0, 0, 0);
    return mon;
  })();

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  // 3. MONTH VIEW — one column per day of the month
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(year, month, i + 1);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  // Base styles: only green (live) and blue (scheduled), NO yellow!
  const getBaseStyle = (res: Reservation) => {
    const start = new Date(res.startTime);
    const end = new Date(res.endTime);
    const isNowActive = now >= start && now <= end && res.status === 'active';

    if (isNowActive) {
      return {
        bg: 'bg-emerald-100 border-emerald-400 text-emerald-950 hover:bg-emerald-200/90',
        badgeColor: 'text-emerald-900 bg-emerald-200/80',
        isLive: true,
      };
    }

    return {
      bg: 'bg-blue-50 border-blue-300 text-blue-950 hover:bg-blue-100',
      badgeColor: 'text-blue-900 bg-blue-100',
      isLive: false,
    };
  };

  /** Days before today keep the same fill; only the border becomes dashed. */
  const isCalendarDayPast = (day: Date) => {
    const d = new Date(day);
    d.setHours(0, 0, 0, 0);
    const t = new Date(now);
    t.setHours(0, 0, 0, 0);
    return d.getTime() < t.getTime();
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-1.5 sm:gap-2.5 select-none overflow-hidden">
      {/* Top Calendar Toolbar — stays visible in focus mode */}
      <div className="shrink-0 bg-white rounded-xl border border-slate-200 px-2 py-1.5 sm:px-2.5 sm:py-2 lg:px-3 lg:py-2.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2.5">
        {/* Date Navigation */}
        <div className="flex items-center justify-between sm:justify-start gap-1.5 sm:gap-2.5 min-w-0">
          <div className="flex items-center border border-slate-200 rounded-lg bg-white shadow-2xs shrink-0">
            <button
              onClick={handlePrev}
              className="p-1 sm:p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-r border-slate-200"
              title="Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className={`px-2 sm:px-2.5 py-0.5 text-xs font-semibold ${
                isToday ? 'text-blue-700 bg-blue-50/50' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Hoje
            </button>
            <button
              onClick={handleNext}
              className="p-1 sm:p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-l border-slate-200"
              title="Próximo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1 truncate min-w-0">
            <CalendarIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="capitalize truncate">
              {viewMode === 'day' && formatDateFull(selectedDate)}
              {viewMode === 'week' &&
                `${weekDays[0].toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} — ${weekDays[6].toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}`}
              {viewMode === 'month' &&
                selectedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>

        {/* View Mode Switcher & Bay Filter */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
          <select
            value={selectedWsFilter}
            onChange={(e) => setSelectedWsFilter(e.target.value)}
            className="text-xs p-1 sm:p-1.5 border border-slate-200 rounded-lg bg-white text-slate-700 font-medium focus:outline-none max-w-[120px] sm:max-w-[160px] truncate"
          >
            <option value="all">Todos os labs</option>
            {labOrder.map((lab) => (
              <option key={lab} value={`lab:${lab}`}>
                {lab}
              </option>
            ))}
            {workstations.map((w) => (
              <option key={w.id} value={w.id}>
                {normalizeLab(w.lab)} · {formatBayLabel(w.bayNumber)}
              </option>
            ))}
          </select>

          <div className="flex items-center p-0.5 bg-slate-100 rounded-lg shrink-0">
            <button
              onClick={() => setViewMode('day')}
              className={`px-2 sm:px-2.5 py-0.5 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'day'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dia
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-2 sm:px-2.5 py-0.5 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'week'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semana
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-2 sm:px-2.5 py-0.5 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'month'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mês
            </button>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 1. DIA VIEW — Excel freeze: Baia col + hours header fixed; synced scroll */}
      {/* --------------------------------------------------------------------- */}
      {viewMode === 'day' && (() => {
        const dayIsPast = isCalendarDayPast(selectedDate);
        const blockBorder = dayIsPast ? 'border-dashed' : 'border-solid';
        const selStartOfDay = new Date(selectedDate);
        selStartOfDay.setHours(0, 0, 0, 0);
        const selEndOfDay = new Date(selectedDate);
        selEndOfDay.setHours(24, 0, 0, 0);
        const dayOrigin = selStartOfDay.getTime();

        const renderTimelineRow = (ws: Workstation) => {
          const wsReservations = dayReservations.filter((r) => r.workstationId === ws.id);

          const renderBlock = (
            res: Reservation,
            segStart: number,
            segEnd: number,
            lane: 'full' | 'top' | 'bottom',
            segKey: string,
            opts?: { sharedHalf?: boolean }
          ) => {
            if (segEnd <= segStart) return null;
            const leftPercent = ((segStart - dayOrigin) / (1000 * 60 * 60) / 24) * 100;
            const widthPercent = ((segEnd - segStart) / (1000 * 60 * 60) / 24) * 100;
            const baseStyle = getBaseStyle(res);
            const threshold = res.nonFairUseThreshold
              ? new Date(res.nonFairUseThreshold)
              : null;
            const hasSplitExcess =
              res.isNonFairUse &&
              threshold &&
              threshold.getTime() > segStart &&
              threshold.getTime() < segEnd;
            const splitPercent = hasSplitExcess
              ? ((threshold!.getTime() - segStart) / (segEnd - segStart)) * 100
              : 100;
            const isEntirelyExcess =
              res.isNonFairUse &&
              !baseStyle.isLive &&
              (!threshold || threshold.getTime() <= segStart);
            const vertical =
              lane === 'full'
                ? 'top-1.5 bottom-1.5'
                : lane === 'top'
                ? 'top-1.5 bottom-1/2'
                : 'top-1/2 bottom-1.5';

            return (
              <div
                key={segKey}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onReservationClick(res);
                }}
                style={{
                  left: `${Math.max(0, leftPercent)}%`,
                  width: `${Math.min(100 - leftPercent, Math.max(widthPercent, 1.8))}%`,
                }}
                className={`absolute ${vertical} rounded-md z-10 cursor-pointer overflow-hidden border transition-all text-left flex shadow-2xs ${blockBorder} ${
                  isEntirelyExcess
                    ? 'border-slate-400 bg-slate-100 text-slate-800'
                    : baseStyle.bg
                }`}
                title={
                  opts?.sharedHalf
                    ? 'Uso compartilhado (50%) — outro usuário pode usar neste trecho'
                    : undefined
                }
              >
                <div
                  style={{ width: `${hasSplitExcess ? splitPercent : 100}%` }}
                  className="p-1 pb-4 flex flex-col justify-between min-w-0 h-full overflow-hidden relative"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-[11px] truncate flex items-center gap-1">
                      {baseStyle.isLive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0"></span>
                      )}
                      {opts?.sharedHalf && (
                        <Share2 className="w-3 h-3 text-indigo-600 shrink-0" />
                      )}
                      {res.isActiveNow && res.isSharedUse && (
                        <span
                          className="inline-flex items-center gap-0.5 px-1 py-px rounded bg-rose-500 text-white text-[8px] font-extrabold uppercase shrink-0"
                          title="Pessoa ativa na tela agora"
                        >
                          <Radio className="w-2.5 h-2.5" />
                          Ativo
                        </span>
                      )}
                      <span className="truncate">{res.researcherName}</span>
                    </span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {isEntirelyExcess && (
                        <span title="Excede Fair-Use">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 fill-amber-100 shrink-0" />
                        </span>
                      )}
                      {res.isSharedUse && onToggleActiveNow && (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(res.isActiveNow)}
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleActiveNow(res.id, !res.isActiveNow);
                          }}
                          className="shrink-0 flex items-center gap-1"
                          title={
                            res.isActiveNow
                              ? 'Desligar: não estou mais na tela'
                              : 'Ligar: estou ativo na tela (evita que outro quique)'
                          }
                        >
                          <span
                            className={`text-[8px] font-bold uppercase ${
                              res.isActiveNow ? 'text-rose-700' : 'text-slate-500'
                            }`}
                          >
                            Ativo
                          </span>
                          <span
                            className={`relative h-4 w-7 rounded-full transition-colors ${
                              res.isActiveNow ? 'bg-rose-500' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform ${
                                res.isActiveNow ? 'translate-x-3' : 'translate-x-0'
                              }`}
                            />
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-[9px] opacity-85 font-mono truncate">
                    {formatTime(new Date(segStart).toISOString())} -{' '}
                    {formatTime(
                      hasSplitExcess && threshold
                        ? threshold.toISOString()
                        : new Date(segEnd).toISOString()
                    )}
                  </div>
                </div>
                {hasSplitExcess && (
                  <div
                    style={{ width: `${100 - splitPercent}%` }}
                    className={`border-l-2 border-l-amber-500 border-amber-300 bg-amber-50/80 p-1 pb-4 flex flex-col justify-between items-center text-amber-950 h-full relative overflow-hidden ${
                      dayIsPast ? 'border-dashed' : 'border-solid'
                    }`}
                    title={`Limite de fair-use ultrapassado a partir das ${formatTime(threshold!.toISOString())}.`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 fill-amber-100 shrink-0" />
                    <div className="text-[9px] font-mono text-amber-800 font-semibold truncate text-right w-full">
                      fim {formatTime(new Date(segEnd).toISOString())}
                    </div>
                  </div>
                )}
                {/* End datetime — always from reservation.endTime, bottom-right of block */}
                <div
                  className="absolute bottom-0.5 right-1 z-20 max-w-[calc(100%-0.5rem)] pointer-events-none"
                  title={`Término: ${formatEndDateTime(res.endTime)}`}
                >
                  <span className="block text-right font-mono text-[10px] sm:text-[11px] font-bold leading-tight tabular-nums text-slate-800 bg-white/85 px-1 py-0.5 rounded truncate shadow-2xs">
                    {formatEndDateTime(res.endTime)}
                  </span>
                </div>
              </div>
            );
          };

          return (
            <div key={ws.id} className={`${ROW_H} relative group border-b border-slate-100`}>
              <div className="absolute inset-0 flex cursor-crosshair min-w-0">
                {hoursArray.map((hour) => (
                  <div
                    key={hour}
                    onMouseDown={(e) => {
                      if (e.button === 0) {
                        setDragState({
                          wsId: ws.id,
                          startHour: hour,
                          currentHour: hour,
                        });
                      }
                    }}
                    onMouseEnter={() => {
                      if (dragState && dragState.wsId === ws.id) {
                        setDragState((prev) =>
                          prev ? { ...prev, currentHour: hour } : null
                        );
                      }
                    }}
                    className="flex-1 min-w-[2.25rem] xl:min-w-0 border-r border-slate-100 hover:bg-blue-50/50 transition-colors"
                    title={`Clique e arraste a partir das ${hour}:00`}
                  />
                ))}
              </div>

              {isToday && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-20 pointer-events-none"
                  style={{ left: `${currentLinePercent}%` }}
                >
                  <div className="absolute -top-1 -left-1 w-2.5 h-2.5 rounded-full bg-rose-500"></div>
                </div>
              )}

              {dragState && dragState.wsId === ws.id && (() => {
                const minH = Math.min(dragState.startHour, dragState.currentHour);
                const maxH = Math.max(dragState.startHour, dragState.currentHour);
                const selEnd = maxH + 1;
                const leftPct = (minH / 24) * 100;
                const widthPct = ((selEnd - minH) / 24) * 100;
                const duration = selEnd - minH;
                return (
                  <div
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    className="absolute top-1.5 bottom-1.5 rounded-lg bg-blue-500/25 border-2 border-blue-600 z-30 pointer-events-none flex items-center justify-between px-2 text-[10px] font-bold text-blue-950 shadow-md backdrop-blur-xs"
                  >
                    <span className="font-mono bg-white/95 px-1.5 py-0.5 rounded shadow-2xs">
                      {minH < 10 ? `0${minH}` : minH}:00
                    </span>
                    <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-[9px] font-mono shadow-2xs">
                      {duration}h {duration === 1 ? 'hora' : 'horas'}
                    </span>
                    <span className="font-mono bg-white/95 px-1.5 py-0.5 rounded shadow-2xs">
                      {selEnd >= 24 ? '23:59' : `${selEnd < 10 ? `0${selEnd}` : selEnd}:00`}
                    </span>
                  </div>
                );
              })()}

              {wsReservations.map((res) => {
                const resStart = new Date(res.startTime).getTime();
                const resEnd = new Date(res.endTime).getTime();
                const effectiveStart = Math.max(resStart, selStartOfDay.getTime());
                const effectiveEnd = Math.min(resEnd, selEndOfDay.getTime());
                if (effectiveEnd <= effectiveStart) return null;

                const peers = wsReservations.filter((p) => p.id !== res.id);
                const soft = getSoftInterval(res);
                const hard = getHardInterval(res);
                const overlapsPeerSoft = peers.some((p) => {
                  const ps = getSoftInterval(p);
                  if (!ps) return false;
                  return isOverlapping(
                    new Date(effectiveStart),
                    new Date(effectiveEnd),
                    ps.start,
                    ps.end
                  );
                });

                const nodes: React.ReactNode[] = [];
                if (res.isSharedUse && soft) {
                  const hardEnd = hard
                    ? Math.min(hard.end.getTime(), effectiveEnd)
                    : effectiveStart;
                  const hardStart = hard
                    ? Math.max(hard.start.getTime(), effectiveStart)
                    : effectiveStart;
                  if (hard && hardStart < hardEnd && hardStart < soft.start.getTime()) {
                    nodes.push(
                      renderBlock(
                        res,
                        hardStart,
                        Math.min(hardEnd, soft.start.getTime()),
                        'full',
                        `${res.id}-hard`
                      )
                    );
                  }
                  const softStart = Math.max(soft.start.getTime(), effectiveStart);
                  const softEnd = Math.min(soft.end.getTime(), effectiveEnd);
                  if (softStart < softEnd) {
                    nodes.push(
                      renderBlock(res, softStart, softEnd, 'top', `${res.id}-soft`, {
                        sharedHalf: true,
                      })
                    );
                  }
                } else if (overlapsPeerSoft) {
                  nodes.push(
                    renderBlock(res, effectiveStart, effectiveEnd, 'bottom', `${res.id}-guest`)
                  );
                } else {
                  nodes.push(renderBlock(res, effectiveStart, effectiveEnd, 'full', res.id));
                }
                return <React.Fragment key={res.id}>{nodes}</React.Fragment>;
              })}
            </div>
          );
        };

        return (
          <div className="flex-1 min-h-0 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col">
            {/* Header row: corner + horizontally scrollable hours */}
            <div className="shrink-0 flex border-b border-slate-200 z-40 bg-slate-50">
              <div className="w-[5.75rem] sm:w-[7.25rem] shrink-0 px-1.5 py-1.5 border-r border-slate-200 bg-slate-50 text-[10px] sm:text-xs font-semibold text-slate-600 text-center shadow-[2px_0_6px_-2px_rgba(15,23,42,0.12)]">
                Baia
              </div>
              <div
                ref={dayHeaderRef}
                onScroll={() => syncDayScroll('header')}
                className="flex-1 min-w-0 overflow-x-auto overflow-y-hidden"
              >
                <div
                  key={`hdr-${daySlideKey}`}
                  className={`flex min-w-[960px] xl:min-w-full will-change-transform ${
                    daySlideDir === 'next'
                      ? 'cmq-day-slide-next'
                      : daySlideDir === 'prev'
                      ? 'cmq-day-slide-prev'
                      : ''
                  }`}
                >
                  {hoursArray.map((hour) => (
                    <div
                      key={hour}
                      className="flex-1 min-w-[2.25rem] xl:min-w-0 text-center py-1.5 border-r border-slate-100 text-[10px] sm:text-[11px] font-mono tabular-nums text-slate-500 last:border-r-0"
                    >
                      {String(hour).padStart(2, '0')}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Body: frozen baia col (Y only) + main grid (X+Y), synced */}
            <div className="flex-1 min-h-0 flex overflow-hidden">
              <div
                ref={dayLeftRef}
                onScroll={() => syncDayScroll('left')}
                className="w-[6.5rem] sm:w-[8rem] shrink-0 overflow-y-auto overflow-x-hidden border-r border-slate-200 bg-white z-30 shadow-[2px_0_6px_-2px_rgba(15,23,42,0.12)] no-scrollbar"
              >
                <div className="min-h-full flex flex-col">
                  {workstationsByLab.map(({ lab, items }) => {
                    const open = isLabExpanded(lab);
                    return (
                      <div
                        key={`left-${lab}`}
                        className={`flex flex-col ${open ? 'flex-1 min-h-0' : 'shrink-0'}`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleLab(lab)}
                          className={`${ACCORDION_H} w-full px-1 flex items-center justify-center gap-0.5 border-b border-slate-200 bg-slate-50/90 hover:bg-slate-100 sticky top-0 z-10`}
                          title={open ? `Recolher ${lab}` : `Expandir ${lab}`}
                        >
                          <LabTag lab={lab} />
                          <ChevronDown
                            className={`w-3 h-3 text-slate-500 transition-transform ${
                              open ? '' : '-rotate-90'
                            }`}
                          />
                        </button>
                        {open &&
                          items.map((ws) => {
                            const activeRes = getCurrentActiveReservation(ws.id, reservations);
                            const isBusy = !!activeRes;
                            const remaining = activeRes
                              ? getTimeRemaining(activeRes.endTime)
                              : null;
                            const storageLabel = formatStorageCellLabel(
                              storageLatest[ws.id]
                            );
                            return (
                              <div
                                key={ws.id}
                                className={`${ROW_H} px-1 py-1 flex flex-col items-center justify-center gap-0.5 border-b border-slate-100 bg-white relative`}
                              >
                                <WorkstationThumbnail
                                  workstation={ws}
                                  size="sm"
                                  showBadge={false}
                                  statusBorder={isBusy ? 'in_use' : 'available'}
                                  onClick={() => onWorkstationInfo?.(ws)}
                                  title={`${ws.name} - ver info`}
                                />
                                <div className="font-mono text-[9px] sm:text-[10px] font-bold text-slate-500 leading-none">
                                  {formatBayLabel(ws.bayNumber)}
                                </div>
                                {isBusy ? (
                                  <div className="w-full flex flex-col items-center gap-0.5 px-0.5">
                                    <div className="inline-flex max-w-full items-center gap-0.5 px-1 py-0.5 rounded text-[8px] sm:text-[9px] font-bold bg-amber-50 border border-amber-300 text-amber-950">
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping shrink-0" />
                                      <span>Em uso</span>
                                      {activeRes?.isNonFairUse && (
                                        <AlertTriangle className="w-2.5 h-2.5 text-amber-600 fill-amber-100 shrink-0" />
                                      )}
                                    </div>
                                    {remaining && (
                                      <div className="font-mono text-[8px] sm:text-[9px] font-bold text-slate-700 leading-none tabular-nums">
                                        {remaining.formatted}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[8px] font-bold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    Livre
                                  </span>
                                )}
                                {storageLabel ? (
                                  <div
                                    className="w-full px-0.5 font-mono text-[7px] sm:text-[8px] font-semibold text-slate-500 text-center leading-tight tabular-nums line-clamp-3"
                                    title="Disco utilizado / total (%) — C/D/E"
                                  >
                                    {storageLabel}
                                  </div>
                                ) : null}
                                {activeRes && (
                                  <div
                                    className="absolute bottom-0.5 right-0.5 font-mono text-[7px] sm:text-[8px] font-bold text-slate-600 leading-none tabular-nums bg-white/90 px-0.5 rounded"
                                    title={`Fim do processamento: ${formatDateShort(activeRes.endTime)} ${formatTime(activeRes.endTime)}`}
                                  >
                                    {formatDateShort(activeRes.endTime)}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                ref={dayMainRef}
                onScroll={() => syncDayScroll('main')}
                className="flex-1 min-w-0 min-h-0 overflow-auto cmq-day-scroll-fast"
              >
                <div
                  key={`body-${daySlideKey}`}
                  className={`min-h-full min-w-[960px] xl:min-w-full flex flex-col will-change-transform ${
                    daySlideDir === 'next'
                      ? 'cmq-day-slide-next'
                      : daySlideDir === 'prev'
                      ? 'cmq-day-slide-prev'
                      : ''
                  }`}
                >
                  {workstationsByLab.map(({ lab, items }) => {
                    const open = isLabExpanded(lab);
                    return (
                      <div
                        key={`right-${lab}`}
                        className={`flex flex-col ${open ? 'flex-1 min-h-0' : 'shrink-0'}`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleLab(lab)}
                          className={`${ACCORDION_H} w-full px-2 flex items-center gap-2 border-b border-slate-200 bg-slate-50/90 hover:bg-slate-100 text-left sticky top-0 z-10`}
                        >
                          <LabTag lab={lab} />
                          <span className="text-[10px] font-semibold text-slate-600">
                            {items.length} {items.length === 1 ? 'máquina' : 'máquinas'}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-slate-500 ml-auto transition-transform ${
                              open ? '' : '-rotate-90'
                            }`}
                          />
                        </button>
                        {open && items.map((ws) => renderTimelineRow(ws))}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* --------------------------------------------------------------------- */}
      {/* 2–3. SEMANA / MÊS — baias nas linhas; barras contínuas por horário */}
      {/* --------------------------------------------------------------------- */}
      {(viewMode === 'week' || viewMode === 'month') && (() => {
        const periodDays = viewMode === 'week' ? weekDays : monthDays;
        const colMin = viewMode === 'week' ? 'min-w-[5.5rem]' : 'min-w-[2.75rem]';
        const PERIOD_ROW_H =
          'min-h-[120px] sm:min-h-[140px] lg:min-h-[160px] flex-1 basis-0';
        const flatBays = workstationsByLab.flatMap(({ items }) => items);
        const periodOrigin = new Date(periodDays[0]);
        periodOrigin.setHours(0, 0, 0, 0);
        const periodEnd = new Date(periodDays[periodDays.length - 1]);
        periodEnd.setHours(24, 0, 0, 0);
        const periodMs = Math.max(1, periodEnd.getTime() - periodOrigin.getTime());
        const dayMs = 24 * 60 * 60 * 1000;

        const wsPeriodReservations = (wsId: string) =>
          reservations.filter((r) => {
            if (r.status === 'cancelled' || r.workstationId !== wsId) return false;
            const rStart = new Date(r.startTime).getTime();
            const rEnd = new Date(r.endTime).getTime();
            return rStart < periodEnd.getTime() && rEnd > periodOrigin.getTime();
          });

        /** Simple lane packing so overlapping bars stack vertically */
        const packLanes = (list: Reservation[]) => {
          const sorted = [...list].sort(
            (a, b) =>
              new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
          );
          const laneEnds: number[] = [];
          const placed: { res: Reservation; lane: number }[] = [];
          for (const res of sorted) {
            const s = new Date(res.startTime).getTime();
            const e = new Date(res.endTime).getTime();
            let lane = laneEnds.findIndex((end) => end <= s);
            if (lane < 0) {
              lane = laneEnds.length;
              laneEnds.push(e);
            } else {
              laneEnds[lane] = e;
            }
            placed.push({ res, lane });
          }
          return { placed, laneCount: Math.max(1, laneEnds.length) };
        };

        return (
          <div className="flex-1 min-h-0 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col">
            <div className="flex-1 min-h-0 overflow-auto">
              <div
                className="min-h-full flex flex-col"
                style={{
                  minWidth:
                    viewMode === 'week'
                      ? undefined
                      : `calc(6.5rem + ${periodDays.length} * 2.75rem)`,
                }}
              >
                <div className="shrink-0 flex border-b border-slate-200 bg-slate-50 sticky top-0 z-20">
                  <div className="w-[5.75rem] sm:w-[7.25rem] shrink-0 px-1.5 py-1.5 border-r border-slate-200 text-[10px] sm:text-xs font-semibold text-slate-600 text-center">
                    Baia
                  </div>
                  <div className="flex-1 min-w-0 flex">
                    {periodDays.map((day) => {
                      const isDayToday = isSameDay(day, now);
                      const isWeekendDay = day.getDay() === 0 || day.getDay() === 6;
                      return (
                        <div
                          key={day.toISOString()}
                          className={`flex-1 ${colMin} xl:min-w-0 text-center py-1 px-0.5 border-r border-slate-100 last:border-r-0 ${
                            isDayToday
                              ? 'bg-blue-50'
                              : isWeekendDay
                              ? 'bg-slate-50/80'
                              : ''
                          }`}
                        >
                          <div className="text-[9px] sm:text-[10px] uppercase font-semibold text-slate-500 leading-none">
                            {day.toLocaleDateString('pt-BR', {
                              weekday: viewMode === 'week' ? 'short' : 'narrow',
                            })}
                          </div>
                          <div
                            className={`text-xs sm:text-sm font-bold font-mono leading-tight ${
                              isDayToday ? 'text-blue-700' : 'text-slate-900'
                            }`}
                          >
                            {day.getDate()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 min-h-0 flex flex-col">
                  {flatBays.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-xs text-slate-400 p-6">
                      Nenhuma baia visível neste filtro.
                    </div>
                  ) : (
                    workstationsByLab.map(({ lab, items }) => (
                      <div key={lab} className="flex flex-col flex-1 min-h-0">
                        <div className="shrink-0 h-7 px-2 flex items-center gap-2 border-b border-slate-200 bg-slate-50/90">
                          <LabTag lab={lab} />
                          <span className="text-[10px] font-semibold text-slate-600">
                            {items.length}{' '}
                            {items.length === 1 ? 'máquina' : 'máquinas'}
                          </span>
                        </div>
                        {items.map((ws) => {
                          const wsRes = wsPeriodReservations(ws.id);
                          const { placed, laneCount } = packLanes(wsRes);
                          const activeRes = getCurrentActiveReservation(
                            ws.id,
                            reservations
                          );
                          return (
                            <div
                              key={ws.id}
                              className={`${PERIOD_ROW_H} flex border-b border-slate-100`}
                            >
                              <div className="w-[5.75rem] sm:w-[7.25rem] shrink-0 px-1 py-1 flex flex-col items-center justify-center gap-0.5 border-r border-slate-200 bg-white relative">
                                <WorkstationThumbnail
                                  workstation={ws}
                                  size="sm"
                                  showBadge={false}
                                  onClick={() => onWorkstationInfo?.(ws)}
                                  title={`${ws.name} - ver info`}
                                />
                                <div className="font-mono text-[9px] sm:text-[10px] font-bold text-slate-500 leading-none">
                                  {formatBayLabel(ws.bayNumber)}
                                </div>
                                {activeRes && (
                                  <div
                                    className="absolute bottom-0.5 right-0.5 font-mono text-[7px] sm:text-[8px] font-bold text-slate-600 leading-none tabular-nums bg-white/90 px-0.5 rounded"
                                    title={`Fim: ${formatEndDateTime(activeRes.endTime)}`}
                                  >
                                    {formatDateShort(activeRes.endTime)}
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0 relative">
                                {/* Day column backgrounds + click-to-book */}
                                <div className="absolute inset-0 flex">
                                  {periodDays.map((day, dayIdx) => {
                                    const isDayToday = isSameDay(day, now);
                                    const isWeekendDay =
                                      day.getDay() === 0 || day.getDay() === 6;
                                    return (
                                      <div
                                        key={`${ws.id}-bg-${day.toISOString()}`}
                                        onMouseDown={(e) => {
                                          if (e.button !== 0) return;
                                          e.preventDefault();
                                          const dayStart = new Date(day);
                                          dayStart.setHours(0, 0, 0, 0);
                                          setPeriodDrag({
                                            wsId: ws.id,
                                            startDay: dayStart.getTime(),
                                            currentDay: dayStart.getTime(),
                                          });
                                        }}
                                        onMouseEnter={() => {
                                          if (periodDrag && periodDrag.wsId === ws.id) {
                                            const dayStart = new Date(day);
                                            dayStart.setHours(0, 0, 0, 0);
                                            setPeriodDrag((prev) =>
                                              prev
                                                ? { ...prev, currentDay: dayStart.getTime() }
                                                : null
                                            );
                                          }
                                        }}
                                        className={`flex-1 ${colMin} xl:min-w-0 border-r border-slate-100 last:border-r-0 cursor-crosshair hover:bg-blue-50/35 transition-colors ${
                                          isDayToday
                                            ? 'bg-blue-50/25'
                                            : isWeekendDay
                                            ? 'bg-slate-50/40'
                                            : 'bg-white'
                                        }`}
                                        title={`Clique ou arraste para reservar ${formatBayLabel(ws.bayNumber)} a partir de ${day.toLocaleDateString('pt-BR')}`}
                                      >
                                        {viewMode === 'week' && (
                                          <div className="h-full w-full flex opacity-25 pointer-events-none">
                                            <div className="w-1/4 border-r border-dashed border-slate-300" />
                                            <div className="w-1/4 border-r border-dashed border-slate-300" />
                                            <div className="w-1/4 border-r border-dashed border-slate-300" />
                                            <div className="w-1/4" />
                                          </div>
                                        )}
                                        <span className="sr-only">
                                          dia {dayIdx + 1}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>

                                {/* Day-range selection preview (drag) */}
                                {periodDrag && periodDrag.wsId === ws.id && (() => {
                                  const minMs = Math.min(periodDrag.startDay, periodDrag.currentDay);
                                  const maxMs = Math.max(periodDrag.startDay, periodDrag.currentDay);
                                  const startIdx = periodDays.findIndex(
                                    (d) => {
                                      const x = new Date(d);
                                      x.setHours(0, 0, 0, 0);
                                      return x.getTime() === minMs;
                                    }
                                  );
                                  const endIdx = periodDays.findIndex(
                                    (d) => {
                                      const x = new Date(d);
                                      x.setHours(0, 0, 0, 0);
                                      return x.getTime() === maxMs;
                                    }
                                  );
                                  if (startIdx < 0 || endIdx < 0) return null;
                                  const count = endIdx - startIdx + 1;
                                  const leftPct = (startIdx / periodDays.length) * 100;
                                  const widthPct = (count / periodDays.length) * 100;
                                  const first = periodDays[startIdx];
                                  const last = periodDays[endIdx];
                                  return (
                                    <div
                                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                                      className="absolute top-1 bottom-1 rounded-lg bg-blue-500/25 border-2 border-blue-600 z-30 pointer-events-none flex items-center justify-between gap-1 px-1.5 text-[10px] font-bold text-blue-950 shadow-md backdrop-blur-xs overflow-hidden"
                                    >
                                      <span className="font-mono bg-white/95 px-1 py-0.5 rounded shadow-2xs shrink-0">
                                        {formatDateShort(first.toISOString())}
                                      </span>
                                      <span className="bg-blue-600 text-white px-1.5 py-0.5 rounded text-[9px] font-mono shadow-2xs shrink-0">
                                        {count} {count === 1 ? 'dia' : 'dias'}
                                      </span>
                                      {count > 1 && (
                                        <span className="font-mono bg-white/95 px-1 py-0.5 rounded shadow-2xs shrink-0">
                                          {formatDateShort(last.toISOString())}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })()}

                                {/* Now line (hoje) — same idea as day view */}
                                {(() => {
                                  const nowMs = now.getTime();
                                  if (
                                    nowMs < periodOrigin.getTime() ||
                                    nowMs >= periodEnd.getTime()
                                  ) {
                                    return null;
                                  }
                                  const leftPct =
                                    ((nowMs - periodOrigin.getTime()) / periodMs) *
                                    100;
                                  return (
                                    <div
                                      className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-30 pointer-events-none"
                                      style={{ left: `${leftPct}%` }}
                                      title={`Agora · ${formatTime(now.toISOString())}`}
                                    >
                                      <div className="absolute -top-0.5 -left-1 w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm" />
                                    </div>
                                  );
                                })()}

                                {/* Continuous reservation bars (time-proportional across days) */}
                                <div className="absolute inset-x-0 top-1 bottom-1 pointer-events-none z-10">
                                  {/* while dragging, bars let the pointer through to the day cells */}
                                  {placed.map(({ res, lane }) => {
                                    const rStart = Math.max(
                                      new Date(res.startTime).getTime(),
                                      periodOrigin.getTime()
                                    );
                                    const rEnd = Math.min(
                                      new Date(res.endTime).getTime(),
                                      periodEnd.getTime()
                                    );
                                    if (rEnd <= rStart) return null;
                                    const leftPct =
                                      ((rStart - periodOrigin.getTime()) /
                                        periodMs) *
                                      100;
                                    const widthPct = Math.max(
                                      0.8,
                                      ((rEnd - rStart) / periodMs) * 100
                                    );
                                    const baseStyle = getBaseStyle(res);
                                    const laneH = 100 / laneCount;
                                    const topPct = lane * laneH;
                                    const heightPct = Math.max(28, laneH - 4);
                                    const spansDays =
                                      rEnd - rStart > dayMs * 0.85 ||
                                      !isSameDay(
                                        new Date(res.startTime),
                                        new Date(res.endTime)
                                      );
                                    const pastDash =
                                      new Date(res.endTime).getTime() <
                                      now.getTime()
                                        ? 'border-dashed'
                                        : '';

                                    return (
                                      <div
                                        key={res.id}
                                        role="button"
                                        tabIndex={0}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onReservationClick(res);
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            onReservationClick(res);
                                          }
                                        }}
                                        style={{
                                          left: `${leftPct}%`,
                                          width: `${Math.min(100 - leftPct, widthPct)}%`,
                                          top: `${topPct + 1}%`,
                                          height: `${heightPct}%`,
                                        }}
                                        className={`absolute ${
                                          periodDrag ? 'pointer-events-none' : 'pointer-events-auto'
                                        } rounded-md border cursor-pointer overflow-hidden shadow-2xs px-1.5 py-1 flex flex-col justify-between ${pastDash} ${baseStyle.bg} ${
                                          res.isActiveNow && res.isSharedUse
                                            ? 'ring-1 ring-rose-400'
                                            : ''
                                        } ${
                                          spansDays
                                            ? 'rounded-sm border-l-[3px] border-l-indigo-500'
                                            : ''
                                        }`}
                                        title={`${res.researcherName} · ${formatTime(res.startTime)} → ${formatEndDateTime(res.endTime)}`}
                                      >
                                        <div className="flex items-center gap-1 min-w-0">
                                          {baseStyle.isLive && (
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                                          )}
                                          {res.isSharedUse && (
                                            <Share2 className="w-3 h-3 text-indigo-600 shrink-0" />
                                          )}
                                          {res.isActiveNow && res.isSharedUse && (
                                            <Radio className="w-3 h-3 text-rose-600 shrink-0" />
                                          )}
                                          <span className="text-[10px] sm:text-[11px] font-bold truncate">
                                            {res.researcherName}
                                          </span>
                                        </div>
                                        <div className="flex items-end justify-between gap-1 min-w-0 pr-14">
                                          <span className="text-[8px] sm:text-[9px] font-mono opacity-80 truncate">
                                            {formatTime(res.startTime)}
                                            {spansDays ? ' →' : `–${formatTime(res.endTime)}`}
                                          </span>
                                          <span className="text-[9px] sm:text-[10px] font-mono font-bold tabular-nums text-slate-800 shrink-0 truncate max-w-[55%]">
                                            {formatEndDateTime(res.endTime)}
                                          </span>
                                        </div>
                                        {res.isSharedUse && onToggleActiveNow && (
                                          <button
                                            type="button"
                                            role="switch"
                                            aria-checked={Boolean(res.isActiveNow)}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              onToggleActiveNow(
                                                res.id,
                                                !res.isActiveNow
                                              );
                                            }}
                                            className="absolute top-1 right-1 flex items-center gap-1 z-10"
                                            title={
                                              res.isActiveNow
                                                ? 'Desligar: não estou mais na tela'
                                                : 'Ligar: estou ativo na tela'
                                            }
                                          >
                                            <span
                                              className={`text-[8px] font-bold uppercase ${
                                                res.isActiveNow
                                                  ? 'text-rose-700'
                                                  : 'text-slate-500'
                                              }`}
                                            >
                                              Ativo
                                            </span>
                                            <span
                                              className={`relative h-4 w-7 rounded-full transition-colors ${
                                                res.isActiveNow
                                                  ? 'bg-rose-500'
                                                  : 'bg-slate-300'
                                              }`}
                                            >
                                              <span
                                                className={`absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform ${
                                                  res.isActiveNow
                                                    ? 'translate-x-3'
                                                    : 'translate-x-0'
                                                }`}
                                              />
                                            </span>
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
