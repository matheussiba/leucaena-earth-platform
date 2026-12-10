import { Reservation } from '../types';

export function formatTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '--:--';
  }
}

export function formatDateShort(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  } catch {
    return '--/--';
  }
}

/** End label for calendar blocks, e.g. "12/12/2026 – 18:00" */
export function formatEndDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '—';
    const date = d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const time = d.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${date} – ${time}`;
  } catch {
    return '—';
  }
}

export function formatDateFull(date: Date): string {
  try {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  } catch {
    return '';
  }
}

export function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

export function getTimeRemaining(endIso: string): {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
  isExpired: boolean;
} {
  const now = new Date().getTime();
  const end = new Date(endIso).getTime();
  const totalMs = end - now;

  if (totalMs <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formatted: 'Finalizado',
      isExpired: true,
    };
  }

  const days = Math.floor(totalMs / (1000 * 60 * 60 * 24));
  const hoursTotal = Math.floor(totalMs / (1000 * 60 * 60));
  const hours = hoursTotal % 24;
  const minutes = Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((totalMs % (1000 * 60)) / 1000);

  let formatted = '';
  if (days > 0) {
    formatted = hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  } else if (hoursTotal > 0) {
    formatted = `${hoursTotal}h ${minutes}m`;
  } else if (minutes > 0) {
    formatted = `${minutes}m ${seconds}s`;
  } else {
    formatted = `${seconds}s`;
  }

  return { totalMs, days, hours: hoursTotal, minutes, seconds, formatted, isExpired: false };
}

export function getCurrentActiveReservation(
  workstationId: string,
  reservations: Reservation[]
): Reservation | null {
  const now = new Date();
  return (
    reservations.find((res) => {
      if (res.workstationId !== workstationId) return false;
      if (res.status !== 'active') return false;
      const start = new Date(res.startTime);
      const end = new Date(res.endTime);
      return now >= start && now <= end;
    }) || null
  );
}

export function getNextUpcomingReservation(
  workstationId: string,
  reservations: Reservation[]
): Reservation | null {
  const now = new Date();
  const upcoming = reservations
    .filter((res) => {
      if (res.workstationId !== workstationId) return false;
      if (res.status !== 'active') return false;
      const start = new Date(res.startTime);
      return start > now;
    })
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );

  return upcoming[0] || null;
}

export function calculateDurationHours(startIso: string, endIso: string): number {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  return Math.max(0, (end - start) / (1000 * 60 * 60));
}

/** Raw bay/code for storage display (padded if numeric). Empty if none. */
export function formatBayNumber(bay: number | string | null | undefined): string {
  const s = String(bay ?? '').trim();
  if (!s) return '';
  if (/^\d+$/.test(s)) {
    const num = parseInt(s, 10);
    return num < 10 ? `0${num}` : `${num}`;
  }
  return s;
}

/** UI label: B04 for numeric bays, code as-is (GIGC…), or — if empty. */
export function formatBayLabel(bay: number | string | null | undefined): string {
  const s = String(bay ?? '').trim();
  if (!s) return '—';
  if (/^\d+$/.test(s)) {
    const num = parseInt(s, 10);
    return `B${num < 10 ? `0${num}` : num}`;
  }
  return s;
}
