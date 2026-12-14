import React, { useState, useEffect, useMemo } from 'react';
import {
  Workstation,
  Reservation,
  ReservationStatus,
  FairUseRules,
  LabMember,
  DeletedReservationEntry,
  ActivityLogEntry,
  LabId,
  collectLabs,
  normalizeLab,
  DEFAULT_LABS,
  DEFAULT_LAB,
  UNALLOCATED_LAB,
} from './types';
import { getCurrentActiveReservation, formatTime, formatBayLabel } from './utils/dateUtils';
import { Navbar } from './components/Navbar';
import { CalendarView } from './components/CalendarView';
import { ReservationModal } from './components/ReservationModal';
import { RulesModal } from './components/RulesModal';
import { MembersModal } from './components/MembersModal';
import { WorkstationsManagerModal } from './components/WorkstationsManagerModal';
import { WorkstationInfoModal } from './components/WorkstationInfoModal';
import { LabsModal } from './components/LabsModal';
import { StatsModal } from './components/StatsModal';
import { CheckOutConfirmModal } from './components/CheckOutConfirmModal';
import { ExtendModal } from './components/ExtendModal';
import { ReservationDetailsModal } from './components/ReservationDetailsModal';
import { Check, Zap, ExternalLink } from 'lucide-react';
import { applyFairUseFlags } from './utils/fairUseValidator';
import { defaultState, loadState, saveState, isLegacyCmqMount } from './api';
import type { StorageLatestMap } from './types';

const ACTIVITY_LOG_MAX = 400;

function makeActivity(action: string, details: string): ActivityLogEntry {
  return {
    id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    action,
    details,
  };
}

export default function App() {
  const seed = defaultState();
  const [workstations, setWorkstations] = useState<Workstation[]>(seed.workstations);
  const [members, setMembers] = useState<LabMember[]>(seed.members);
  const [reservations, setReservations] = useState<Reservation[]>(seed.reservations);
  const [deletionLog, setDeletionLog] = useState<DeletedReservationEntry[]>(seed.deletionLog);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(seed.activityLog);
  const [rules, setRules] = useState<FairUseRules>(seed.rules);
  const [labs, setLabs] = useState<LabId[]>(seed.labs);
  const [disabledLabs, setDisabledLabs] = useState<LabId[]>(seed.disabledLabs || []);
  const [storageLatest, setStorageLatest] = useState<StorageLatestMap>(seed.storageLatest || {});
  const [persistEnabled, setPersistEnabled] = useState(false);

  // 2. Modals state
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [reservationModalType, setReservationModalType] = useState<'instant_checkin' | 'scheduled'>('scheduled');
  const [modalWorkstationId, setModalWorkstationId] = useState<string | undefined>(undefined);
  const [modalDate, setModalDate] = useState<Date | undefined>(undefined);
  const [modalHour, setModalHour] = useState<number | undefined>(undefined);
  const [modalEndHour, setModalEndHour] = useState<number | undefined>(undefined);
  const [modalEndDate, setModalEndDate] = useState<Date | undefined>(undefined);
  const [lockWorkstationPicker, setLockWorkstationPicker] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);

  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);
  const [isWorkstationsModalOpen, setIsWorkstationsModalOpen] = useState(false);
  const [isLabsModalOpen, setIsLabsModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [infoWorkstationId, setInfoWorkstationId] = useState<string | null>(null);

  const pushActivity = (action: string, details: string) => {
    setActivityLog((prev) => [makeActivity(action, details), ...prev].slice(0, ACTIVITY_LOG_MAX));
  };

  const [isReleaseModalOpen, setIsReleaseModalOpen] = useState(false);
  const [reservationToRelease, setReservationToRelease] = useState<Reservation | null>(null);

  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);
  const [reservationToExtend, setReservationToExtend] = useState<Reservation | null>(null);

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedDetailsReservation, setSelectedDetailsReservation] = useState<Reservation | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live timer tick every 2 seconds for countdowns
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 2000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Load shared state from /ws/api/state (Netlify Blobs, or SQLite when served by Express).
  useEffect(() => {
    let cancelled = false;
    loadState()
      .then((state) => {
        if (cancelled) return;
        setWorkstations(state.workstations);
        setMembers(state.members);
        setReservations(state.reservations);
        setDeletionLog(state.deletionLog);
        setActivityLog(state.activityLog || []);
        setRules(state.rules);
        setLabs(state.labs?.length ? state.labs : DEFAULT_LABS);
        setDisabledLabs(state.disabledLabs || []);
        setStorageLatest(state.storageLatest || {});
        setPersistEnabled(true);
      })
      .catch(() => {
        // Keep the screen usable, but do not write the empty seed back over stored state.
        if (!cancelled) showToast('Falha ao carregar. Alterações não serão salvas.');
      });
    return () => { cancelled = true; };
  }, []);

  // Persist to /ws/api/state after local edits (debounced).
  useEffect(() => {
    if (!persistEnabled) return;
    const t = window.setTimeout(() => {
      saveState({
        workstations,
        members,
        reservations,
        deletionLog,
        activityLog,
        rules,
        labs: collectLabs(labs, workstations),
        disabledLabs,
      }).catch(() => {
        showToast('Falha ao salvar no servidor. Tente de novo.');
      });
    }, 400);
    return () => window.clearTimeout(t);
  }, [workstations, members, reservations, deletionLog, activityLog, rules, labs, disabledLabs, persistEnabled]);

  const registeredLabs = useMemo(
    () => collectLabs(labs, workstations),
    [labs, workstations]
  );

  const labMachineCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const w of workstations) {
      const lab = normalizeLab(w.lab);
      counts[lab] = (counts[lab] || 0) + 1;
    }
    return counts;
  }, [workstations]);

  const handleAddLab = (labName: LabId) => {
    const next = (labName || '').trim();
    if (!next || next.toLowerCase() === UNALLOCATED_LAB.toLowerCase()) return;
    setLabs((prev) => collectLabs([...prev, next], workstations));
    pushActivity('lab_created', `Laboratório “${next}” criado`);
    showToast(`Laboratório “${next}” adicionado.`);
  };

  const handleToggleLabEnabled = (labName: LabId, enabled: boolean) => {
    const target = (labName || '').trim();
    if (!target || target === UNALLOCATED_LAB) return;
    setDisabledLabs((prev) => {
      const without = prev.filter((l) => l.toLowerCase() !== target.toLowerCase());
      return enabled ? without : [...without, target];
    });
    pushActivity(
      enabled ? 'lab_enabled' : 'lab_disabled',
      `Laboratório “${target}” ${enabled ? 'ligado' : 'desligado'} no cronograma`
    );
    showToast(
      enabled
        ? `“${target}” ligado no cronograma.`
        : `“${target}” desligado — some do cronograma.`
    );
  };

  const handleDeleteLab = (labName: LabId) => {
    const target = (labName || '').trim();
    if (!target || target === UNALLOCATED_LAB) return;
    const managed = registeredLabs.filter((l) => l !== UNALLOCATED_LAB);
    if (managed.length <= 1) {
      showToast('Não é possível excluir o único laboratório.');
      return;
    }
    const moved = workstations.filter((w) => normalizeLab(w.lab) === target).length;
    setWorkstations((prev) =>
      prev.map((w) =>
        normalizeLab(w.lab) === target ? { ...w, lab: UNALLOCATED_LAB } : w
      )
    );
    setLabs((prev) => {
      const next = prev.filter((l) => l !== target && l !== UNALLOCATED_LAB);
      return next.length ? next : [...DEFAULT_LABS];
    });
    setDisabledLabs((prev) =>
      prev.filter((l) => l.toLowerCase() !== target.toLowerCase())
    );
    pushActivity(
      'lab_deleted',
      `Laboratório “${target}” excluído` +
        (moved > 0 ? ` · ${moved} máquina(s) → “${UNALLOCATED_LAB}”` : '')
    );
    showToast(
      moved > 0
        ? `“${target}” excluído. ${moved} máquina(s) em “${UNALLOCATED_LAB}”.`
        : `Laboratório “${target}” excluído.`
    );
  };

  const disabledLabSet = useMemo(
    () => new Set(disabledLabs.map((l) => l.toLowerCase())),
    [disabledLabs]
  );

  // Compute live workstations with dynamic occupancy status
  const liveWorkstations = useMemo(() => {
    return workstations.map((ws) => {
      const active = getCurrentActiveReservation(ws.id, reservations);
      return {
        ...ws,
        status: active ? ('in_use' as const) : ('available' as const),
      };
    });
  }, [workstations, reservations]);

  /** Cronograma: hide machines whose lab is turned off */
  const scheduleWorkstations = useMemo(
    () =>
      liveWorkstations.filter(
        (ws) => !disabledLabSet.has(normalizeLab(ws.lab).toLowerCase())
      ),
    [liveWorkstations, disabledLabSet]
  );

  const scheduleLabs = useMemo(
    () =>
      registeredLabs.filter(
        (l) =>
          l === UNALLOCATED_LAB || !disabledLabSet.has(l.toLowerCase())
      ),
    [registeredLabs, disabledLabSet]
  );

  const inUseCount = scheduleWorkstations.filter((ws) => ws.status === 'in_use').length;

  // Handlers
  const handleOpenNewReservation = (wsId?: string) => {
    setEditingReservation(null);
    setModalWorkstationId(wsId || scheduleWorkstations[0]?.id || workstations[0]?.id);
    setLockWorkstationPicker(Boolean(wsId));
    setReservationModalType('scheduled');
    setModalDate(new Date());
    setModalEndDate(undefined);
    setModalHour(new Date().getHours() + 1);
    setModalEndHour(new Date().getHours() + 4);
    setIsReservationModalOpen(true);
  };

  const handleOpenQuickCheckIn = (wsId?: string) => {
    setEditingReservation(null);
    setModalWorkstationId(wsId || scheduleWorkstations[0]?.id || workstations[0]?.id);
    setLockWorkstationPicker(Boolean(wsId));
    setReservationModalType('instant_checkin');
    setModalDate(new Date());
    setModalEndDate(undefined);
    setIsReservationModalOpen(true);
  };

  const handleTimelineSlotClick = (wsId: string, date: Date, startHour: number, endHour?: number) => {
    setEditingReservation(null);
    setModalWorkstationId(wsId);
    setLockWorkstationPicker(true);
    setReservationModalType('scheduled');
    setModalDate(date);
    setModalEndDate(undefined);
    setModalHour(startHour);
    setModalEndHour(endHour);
    setIsReservationModalOpen(true);
  };

  /** Week/month: days picked by dragging on one baia. One day keeps 09h–12h; a range takes whole days. */
  const handleDaysSelect = (wsId: string, startDay: Date, endDay: Date) => {
    const sameDay =
      startDay.getFullYear() === endDay.getFullYear() &&
      startDay.getMonth() === endDay.getMonth() &&
      startDay.getDate() === endDay.getDate();
    setEditingReservation(null);
    setModalWorkstationId(wsId);
    setLockWorkstationPicker(true);
    setReservationModalType('scheduled');
    setModalDate(startDay);
    if (sameDay) {
      setModalEndDate(undefined);
      setModalHour(9);
      setModalEndHour(12);
    } else {
      setModalEndDate(endDay);
      setModalHour(0);
      setModalEndHour(24); // 23:59 no último dia
    }
    setIsReservationModalOpen(true);
  };

  const handleOpenEditReservation = (res: Reservation) => {
    setEditingReservation(res);
    setModalWorkstationId(res.workstationId);
    setLockWorkstationPicker(true);
    setReservationModalType(res.type === 'instant_checkin' ? 'instant_checkin' : 'scheduled');
    setModalDate(new Date(res.startTime));
    setModalEndDate(undefined);
    setModalHour(new Date(res.startTime).getHours());
    setModalEndHour(new Date(res.endTime).getHours());
    setIsDetailsModalOpen(false);
    setIsReservationModalOpen(true);
  };

  const handleReservationClick = (res: Reservation) => {
    setSelectedDetailsReservation(res);
    setIsDetailsModalOpen(true);
  };

  const resolveReservationStatus = (
    startIso: string,
    endIso: string,
    previous: ReservationStatus = 'active'
  ): ReservationStatus => {
    if (previous === 'cancelled') return 'cancelled';
    const nowMs = Date.now();
    const startMs = new Date(startIso).getTime();
    const endMs = new Date(endIso).getTime();
    if (endMs <= nowMs) return 'completed';
    if (startMs <= endMs) return 'active';
    return 'completed';
  };

  /** Persist reservation list and always refresh fair-use flags (avoids sticky gray). */
  const commitReservations = (
    updater: (prev: Reservation[]) => Reservation[]
  ): Reservation[] => {
    let next: Reservation[] = [];
    setReservations((prev) => {
      next = applyFairUseFlags(updater(prev), rules);
      return next;
    });
    return next;
  };

  const handleToggleActiveNow = (reservationId: string, active: boolean) => {
    commitReservations((prev) =>
      prev.map((r) => {
        if (r.id !== reservationId) return r;
        // Only meaningful for shared-use bookings; force off otherwise
        if (!r.isSharedUse) return { ...r, isActiveNow: false };
        return { ...r, isActiveNow: active };
      })
    );
  };

  const handleCreateReservation = (
    data: Omit<Reservation, 'id' | 'createdAt' | 'status'> | Array<Omit<Reservation, 'id' | 'createdAt' | 'status'>>
  ) => {
    if (editingReservation) {
      const draft = Array.isArray(data) ? data[0] : data;
      if (!draft) return;
      const editId = editingReservation.id;
      const status = resolveReservationStatus(
        draft.startTime,
        draft.endTime,
        editingReservation.status
      );
      const next = commitReservations((prev) =>
        prev.map((r) =>
          r.id === editId
            ? {
                ...r,
                ...draft,
                id: editId,
                createdAt: r.createdAt,
                status,
                seriesId: r.seriesId,
              }
            : r
        )
      );
      const updated = next.find((r) => r.id === editId) || null;
      setSelectedDetailsReservation((prev) =>
        prev?.id === editId ? updated : prev
      );
      setEditingReservation(null);
      showToast('Reserva atualizada com sucesso!');
      return;
    }

    const items = Array.isArray(data) ? data : [data];
    const createdAt = new Date().toISOString();
    const stamp = Date.now();
    const created: Reservation[] = items.map((item, idx) => ({
      ...item,
      id: `res-${stamp}-${idx}`,
      status: 'active' as const,
      createdAt,
    }));

    const next = commitReservations((prev) => [...created, ...prev]);
    const firstId = created[0]?.id;
    const first = firstId ? next.find((r) => r.id === firstId) : undefined;

    if (items.length > 1) {
      showToast(`${items.length} ocorrências agendadas no calendário.`);
    } else if (first?.isNonFairUse) {
      showToast('Reserva criada com destaque (fora do Fair-Use, combinável no WhatsApp).');
    } else if (items[0]?.type === 'instant_checkin') {
      showToast('Check-in realizado! Máquina marcada como em uso.');
    } else {
      showToast('Reserva confirmada no calendário!');
    }
  };

  const handleConfirmRelease = (reservationId: string) => {
    commitReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? { ...r, status: 'completed', endTime: new Date().toISOString() }
          : r
      )
    );
    showToast('Workstation liberada com sucesso!');
  };

  const handleConfirmExtend = (reservationId: string, newEndIso: string) => {
    const current = reservations.find((r) => r.id === reservationId);
    const next = commitReservations((prev) =>
      prev.map((r) => {
        if (r.id !== reservationId) return r;

        // Reabrir como ativa se o novo intervalo cobrir (ou for depois de) agora —
        // ex.: liberou a máquina e depois alongou o término de novo.
        const nowMs = Date.now();
        const startMs = new Date(r.startTime).getTime();
        const endMs = new Date(newEndIso).getTime();
        let status = r.status;
        if (r.status !== 'cancelled') {
          if (endMs <= nowMs) status = 'completed';
          else if (startMs <= endMs) status = 'active';
        }

        return { ...r, endTime: newEndIso, status };
      })
    );
    const updated = next.find((r) => r.id === reservationId) || null;
    if (updated) {
      setSelectedDetailsReservation((prev) =>
        prev?.id === reservationId ? updated : prev
      );
      setReservationToExtend((prev) => (prev?.id === reservationId ? updated : prev));
    }
    const shortened =
      current != null && new Date(newEndIso).getTime() < new Date(current.endTime).getTime();
    showToast(shortened ? 'Duração da reserva reduzida.' : 'Tempo de uso estendido com sucesso!');
  };

  const handleCancelReservation = (
    reservationId: string,
    mode: 'one' | 'all' | 'this_and_future' = 'one'
  ) => {
    const target = reservations.find((r) => r.id === reservationId);
    if (!target) return;

    const startMs = new Date(target.startTime).getTime();
    const doomed = reservations.filter((r) => {
      if (mode === 'one') return r.id === reservationId;
      if (!target.seriesId || r.seriesId !== target.seriesId) return r.id === reservationId;
      if (mode === 'all') return true;
      return new Date(r.startTime).getTime() >= startMs;
    });

    if (doomed.length === 0) return;

    const deletedAt = new Date().toISOString();
    setDeletionLog((log) => [
      ...doomed.map((reservation) => ({ deletedAt, reservation: { ...reservation } })),
      ...log,
    ]);
    const doomedIds = new Set(doomed.map((r) => r.id));
    commitReservations((prev) => prev.filter((r) => !doomedIds.has(r.id)));
    showToast(
      doomed.length > 1
        ? `${doomed.length} ocorrências removidas do cronograma.`
        : 'Atividade removida do cronograma.'
    );
  };

  const handleSaveWorkstation = (ws: Workstation) => {
    const isNew = !workstations.some((w) => w.id === ws.id);
    setWorkstations((prev) => {
      const idx = prev.findIndex((w) => w.id === ws.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = ws;
        return copy;
      }
      return [...prev, ws];
    });
    const lab = normalizeLab(ws.lab);
    if (lab !== UNALLOCATED_LAB) {
      setLabs((prev) => collectLabs([...prev, lab], [...workstations, ws]));
    }
    const code = formatBayLabel(ws.bayNumber);
    pushActivity(
      isNew ? 'workstation_created' : 'workstation_updated',
      `${isNew ? 'Máquina criada' : 'Máquina atualizada'}: ${ws.name} · ${code} · lab ${lab}`
    );
    showToast(`${ws.name} salva com sucesso!`);
  };

  const handleDeleteWorkstation = (id: string) => {
    const ws = workstations.find((w) => w.id === id);
    setWorkstations((prev) => prev.filter((w) => w.id !== id));
    if (ws) {
      pushActivity(
        'workstation_deleted',
        `Máquina removida: ${ws.name} · ${formatBayLabel(ws.bayNumber)} · lab ${normalizeLab(ws.lab)}`
      );
    }
    showToast('Workstation removida.');
  };

  const handleAddMember = (member: LabMember) => {
    setMembers((prev) => [...prev, member]);
    pushActivity('member_created', `Usuário cadastrado: ${member.name} (${member.role})`);
    showToast(`Usuário ${member.name} cadastrado!`);
  };

  const handleUpdateMember = (updatedMember: LabMember) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === updatedMember.id ? updatedMember : m))
    );
    pushActivity('member_updated', `Usuário atualizado: ${updatedMember.name} (${updatedMember.role})`);
    showToast(`Usuário ${updatedMember.name} atualizado!`);
  };

  const handleDeleteMember = (id: string) => {
    const member = members.find((m) => m.id === id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (member) {
      pushActivity('member_deleted', `Usuário removido: ${member.name}`);
    }
    showToast('Usuário removido.');
  };

  return (
    <div className="h-dvh max-h-dvh overflow-hidden bg-slate-100/60 text-slate-900 font-sans flex flex-col">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-16 right-4 sm:right-6 z-50 bg-slate-900 text-white px-3.5 py-2 rounded-lg shadow-xl border border-slate-700 text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Migration notice — only on legacy /cmq mount (very visible) */}
      {isLegacyCmqMount() && (
        <div className="shrink-0 z-40 bg-red-600 border-b-4 border-red-900 px-3 sm:px-5 py-3 text-sm sm:text-base text-white shadow-lg">
          <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
            <div className="leading-snug space-y-1">
              <p className="font-extrabold uppercase tracking-wide text-base sm:text-lg">
                Atenção: use somente /ws
              </p>
              <p>
                Este endereço <span className="font-mono font-bold bg-red-800/60 px-1 rounded">/cmq</span> será
                desativado em cerca de <span className="font-extrabold underline">2 semanas</span> (por volta
                de 2 de dezembro de 2026). A partir de agora use apenas{' '}
                <span className="font-mono font-bold bg-white text-red-700 px-1.5 rounded">/ws</span> — mesmos
                dados e funções.
              </p>
            </div>
            <a
              href="/ws/"
              className="inline-flex items-center justify-center gap-1.5 shrink-0 self-stretch sm:self-auto px-4 py-2.5 rounded-lg bg-white text-red-700 text-sm font-extrabold uppercase tracking-wide hover:bg-red-50 transition-colors shadow-md animate-pulse"
            >
              Abrir /ws agora
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      <Navbar
        onOpenNewReservation={() => handleOpenNewReservation()}
        onOpenQuickCheckIn={() => handleOpenQuickCheckIn()}
        onOpenRules={() => setIsRulesModalOpen(true)}
        onOpenMembers={() => setIsMembersModalOpen(true)}
        onOpenWorkstations={() => setIsWorkstationsModalOpen(true)}
        onOpenLabs={() => setIsLabsModalOpen(true)}
        onOpenStats={() => setIsStatsModalOpen(true)}
        totalWorkstations={scheduleWorkstations.length}
        inUseCount={inUseCount}
      />

      {/* Calendar fills remaining viewport — bay status lives in the left column */}
      <main className="flex-1 min-h-0 overflow-hidden w-full px-1.5 sm:px-2.5 py-1.5 sm:py-2 flex flex-col">
        <div className="flex-1 min-h-0 flex flex-col">
          <CalendarView
            workstations={scheduleWorkstations}
            reservations={reservations}
            labs={scheduleLabs}
            storageLatest={storageLatest}
            onSlotClick={handleTimelineSlotClick}
            onDaysSelect={handleDaysSelect}
            onReservationClick={handleReservationClick}
            onQuickCheckIn={handleOpenQuickCheckIn}
            onWorkstationInfo={(ws) => setInfoWorkstationId(ws.id)}
            onToggleActiveNow={handleToggleActiveNow}
          />
        </div>
      </main>

      <footer className="shrink-0 bg-white border-t border-slate-200 py-1 lg:py-1.5 text-[10px] sm:text-xs text-slate-500">
        <div className="w-full px-2.5 sm:px-5 lg:px-8 xl:px-10 2xl:px-12 flex items-center justify-center sm:justify-between gap-2 whitespace-nowrap overflow-hidden">
          <div className="truncate">
            <span className="sm:hidden">
              Sugestões:{' '}
              <a
                href="mailto:ms.barros@usp.br"
                className="text-slate-700 font-medium hover:text-slate-900 hover:underline"
              >
                ms.barros@usp.br
              </a>
            </span>
            <span className="hidden sm:inline">
              <span className="font-bold text-slate-800">CMQ Workstations</span>
              <span className="mx-2">·</span>
              <span>Sugestões de melhoria: </span>
              <a
                href="mailto:ms.barros@usp.br"
                className="text-slate-700 font-medium hover:text-slate-900 hover:underline"
              >
                ms.barros@usp.br
              </a>
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsWorkstationsModalOpen(true)}
              className="text-slate-600 hover:text-slate-900 hover:underline"
            >
              Configurar Baias
            </button>
            <span>·</span>
            <button
              onClick={() => setIsRulesModalOpen(true)}
              className="text-slate-600 hover:text-slate-900 hover:underline"
            >
              Regras do Lab
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ReservationModal
        key={
          editingReservation
            ? `edit-${editingReservation.id}`
            : `new-${reservationModalType}-${modalWorkstationId ?? 'x'}-${modalDate?.getTime() ?? 0}-${modalEndDate?.getTime() ?? ''}-${modalHour ?? ''}-${lockWorkstationPicker}`
        }
        isOpen={isReservationModalOpen}
        onClose={() => {
          setIsReservationModalOpen(false);
          setEditingReservation(null);
          setLockWorkstationPicker(false);
        }}
        workstations={scheduleWorkstations.length ? scheduleWorkstations : liveWorkstations}
        reservations={reservations}
        members={members}
        labs={scheduleLabs.length ? scheduleLabs : registeredLabs}
        rules={rules}
        initialWorkstationId={modalWorkstationId}
        initialDate={modalDate}
        initialEndDate={modalEndDate}
        initialHour={modalHour}
        initialEndHour={modalEndHour}
        initialType={reservationModalType}
        lockWorkstation={lockWorkstationPicker}
        editingReservation={editingReservation}
        onAddMember={handleAddMember}
        onSubmit={handleCreateReservation}
      />

      <RulesModal
        isOpen={isRulesModalOpen}
        onClose={() => setIsRulesModalOpen(false)}
        rules={rules}
        onUpdateRules={(newRules) => {
          setRules(newRules);
          showToast('Regras de uso do laboratório atualizadas!');
        }}
      />

      <MembersModal
        isOpen={isMembersModalOpen}
        onClose={() => setIsMembersModalOpen(false)}
        members={members}
        labs={registeredLabs}
        onAddMember={handleAddMember}
        onUpdateMember={handleUpdateMember}
        onDeleteMember={handleDeleteMember}
      />

      <WorkstationsManagerModal
        isOpen={isWorkstationsModalOpen}
        onClose={() => setIsWorkstationsModalOpen(false)}
        workstations={liveWorkstations}
        labs={registeredLabs}
        disabledLabs={disabledLabs}
        onSaveWorkstation={handleSaveWorkstation}
        onDeleteWorkstation={handleDeleteWorkstation}
        onAddLab={handleAddLab}
      />

      <WorkstationInfoModal
        isOpen={!!infoWorkstationId}
        onClose={() => setInfoWorkstationId(null)}
        workstation={
          infoWorkstationId
            ? liveWorkstations.find((w) => w.id === infoWorkstationId) || null
            : null
        }
        storage={infoWorkstationId ? storageLatest[infoWorkstationId] : null}
      />

      <LabsModal
        isOpen={isLabsModalOpen}
        onClose={() => setIsLabsModalOpen(false)}
        labs={registeredLabs}
        disabledLabs={disabledLabs}
        machineCounts={labMachineCounts}
        onAddLab={handleAddLab}
        onDeleteLab={handleDeleteLab}
        onToggleLabEnabled={handleToggleLabEnabled}
      />

      <StatsModal
        isOpen={isStatsModalOpen}
        onClose={() => setIsStatsModalOpen(false)}
        workstations={liveWorkstations}
        reservations={reservations}
        deletionLog={deletionLog}
        activityLog={activityLog}
      />

      <CheckOutConfirmModal
        isOpen={isReleaseModalOpen}
        onClose={() => setIsReleaseModalOpen(false)}
        reservation={reservationToRelease}
        workstation={
          reservationToRelease
            ? liveWorkstations.find((w) => w.id === reservationToRelease.workstationId) || null
            : null
        }
        onConfirmRelease={handleConfirmRelease}
      />

      <ExtendModal
        key={`${reservationToExtend?.id ?? 'none'}-extend`}
        isOpen={isExtendModalOpen}
        onClose={() => setIsExtendModalOpen(false)}
        reservation={reservationToExtend}
        workstation={
          reservationToExtend
            ? liveWorkstations.find((w) => w.id === reservationToExtend.workstationId) || null
            : null
        }
        allReservations={reservations}
        mode="extend"
        onConfirmExtend={handleConfirmExtend}
      />

      <ReservationDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        reservation={selectedDetailsReservation}
        workstation={
          selectedDetailsReservation
            ? liveWorkstations.find((w) => w.id === selectedDetailsReservation.workstationId) || null
            : null
        }
        allReservations={reservations}
        onReleaseNow={(res) => {
          setReservationToRelease(res);
          setIsReleaseModalOpen(true);
        }}
        onCancelReservation={handleCancelReservation}
        onExtend={(res, mode) => {
          if (mode === 'edit') {
            handleOpenEditReservation(res);
            return;
          }
          setReservationToExtend(res);
          setIsExtendModalOpen(true);
        }}
      />

      {/* Floating Action Button (FAB) for Mobile - Bottom Right */}
      <button
        onClick={() => handleOpenNewReservation()}
        className="sm:hidden fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 bg-slate-900 text-white font-semibold text-xs rounded-full shadow-2xl hover:bg-slate-800 active:scale-95 transition-all border border-slate-700/60"
        aria-label="Reservar Baia"
      >
        <Zap className="w-4 h-4 fill-emerald-400 text-emerald-400" />
        <span>Reservar</span>
      </button>
    </div>
  );
}
