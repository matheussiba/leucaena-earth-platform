import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

/**
 * Shared /ws state for the Netlify deploy.
 * Same routes the SPA already calls. One strongly-consistent blob replaces cmq_store.
 */
const STORE_NAME = "ws";
const DOC_KEY = "state";
const HISTORY_DAYS = 90;

type StorageDisk = { mount: string; totalBytes: number; freeBytes: number };
type StorageReport = {
  workstationId: string;
  bay: string;
  hostname: string;
  ip: string;
  disks: StorageDisk[];
  collectedAt: string;
};
type WsDoc = {
  workstations: unknown[];
  members: unknown[];
  reservations: unknown[];
  deletionLog: unknown[];
  activityLog: unknown[];
  labs: unknown[];
  disabledLabs: unknown[];
  rules: unknown;
  storageLatest: Record<string, StorageReport>;
  storageHistory: StorageReport[];
};

function emptyDoc(): WsDoc {
  return {
    workstations: [],
    members: [],
    reservations: [],
    deletionLog: [],
    activityLog: [],
    labs: ["CMQ"],
    disabledLabs: [],
    rules: null,
    storageLatest: {},
    storageHistory: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function normalizeDoc(raw: unknown): WsDoc {
  const base = emptyDoc();
  if (!isRecord(raw)) return base;
  return {
    workstations: Array.isArray(raw.workstations) ? raw.workstations : base.workstations,
    members: Array.isArray(raw.members) ? raw.members : base.members,
    reservations: Array.isArray(raw.reservations) ? raw.reservations : base.reservations,
    deletionLog: Array.isArray(raw.deletionLog) ? raw.deletionLog : base.deletionLog,
    activityLog: Array.isArray(raw.activityLog) ? raw.activityLog : base.activityLog,
    labs: Array.isArray(raw.labs) ? raw.labs : base.labs,
    disabledLabs: Array.isArray(raw.disabledLabs) ? raw.disabledLabs : base.disabledLabs,
    rules: isRecord(raw.rules) ? raw.rules : base.rules,
    storageLatest: isRecord(raw.storageLatest)
      ? (raw.storageLatest as Record<string, StorageReport>)
      : {},
    storageHistory: Array.isArray(raw.storageHistory)
      ? (raw.storageHistory as StorageReport[])
      : [],
  };
}

function stateView(doc: WsDoc) {
  return {
    workstations: doc.workstations,
    members: doc.members,
    reservations: doc.reservations,
    deletionLog: doc.deletionLog,
    activityLog: doc.activityLog,
    labs: doc.labs,
    disabledLabs: doc.disabledLabs,
    rules: doc.rules,
    storageLatest: doc.storageLatest,
  };
}

function envVar(name: string): string {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  return env?.[name] || "";
}

function sitePassword(): string {
  return envVar("WS_PASSWORD") || envVar("CMQ_PASSWORD");
}

function storageToken(): string {
  return envVar("LAB_STORAGE_TOKEN") || envVar("CMQ_STORAGE_TOKEN");
}

function basicAuthOk(req: Request): boolean {
  const expected = sitePassword();
  if (!expected) return true;
  const hdr = req.headers.get("authorization") || "";
  if (!hdr.startsWith("Basic ")) return false;
  try {
    const decoded = atob(hdr.slice(6));
    const pass = decoded.slice(decoded.indexOf(":") + 1);
    return pass === expected;
  } catch {
    return false;
  }
}

function unauthorized(): Response {
  return new Response("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="WS", charset="UTF-8"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex",
    },
  });
}

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function applyStatePut(doc: WsDoc, body: unknown): WsDoc {
  const src = isRecord(body) ? body : {};
  const next: WsDoc = {
    ...doc,
    storageLatest: doc.storageLatest,
    storageHistory: doc.storageHistory,
  };
  if (Array.isArray(src.workstations)) next.workstations = src.workstations;
  if (Array.isArray(src.members)) next.members = src.members;
  if (Array.isArray(src.reservations)) next.reservations = src.reservations;
  if (Array.isArray(src.deletionLog)) next.deletionLog = src.deletionLog;
  if (Array.isArray(src.activityLog)) next.activityLog = src.activityLog;
  if (Array.isArray(src.labs)) next.labs = src.labs;
  if (Array.isArray(src.disabledLabs)) next.disabledLabs = src.disabledLabs;
  if (isRecord(src.rules)) next.rules = src.rules;
  return next;
}

function normalizeStorageReport(body: unknown): StorageReport | null {
  const src = isRecord(body) ? body : {};
  const disksIn = Array.isArray(src.disks) ? src.disks : [];
  const disks = disksIn
    .map((d) => {
      if (!isRecord(d)) return null;
      const mount = String(d.mount || d.letter || d.drive || "").trim().toUpperCase();
      const totalBytes = Number(d.totalBytes ?? d.total);
      const freeBytes = Number(d.freeBytes ?? d.free);
      if (!mount || !Number.isFinite(totalBytes) || !Number.isFinite(freeBytes)) return null;
      return {
        mount: mount.endsWith(":") ? mount : `${mount}:`,
        totalBytes: Math.max(0, Math.round(totalBytes)),
        freeBytes: Math.max(0, Math.round(freeBytes)),
      };
    })
    .filter((d): d is StorageDisk => !!d);
  if (!disks.length) return null;
  const collectedRaw = src.collectedAt;
  const collectedAt =
    typeof collectedRaw === "string" && !Number.isNaN(Date.parse(collectedRaw))
      ? collectedRaw
      : new Date().toISOString();
  return {
    workstationId: src.workstationId ? String(src.workstationId).trim() : "",
    bay: src.bay != null ? String(src.bay).trim() : "",
    hostname: src.hostname ? String(src.hostname).trim() : "",
    ip: src.ip ? String(src.ip).trim() : "",
    disks,
    collectedAt,
  };
}

function resolveStorageKey(report: StorageReport, workstations: unknown[]): string | null {
  const list = workstations.filter(isRecord);
  if (report.workstationId) {
    const byId = list.find((w) => w.id === report.workstationId);
    if (byId) return String(byId.id);
    if (/^[a-z0-9]+(?:-[a-z0-9]+)*-baia-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(report.workstationId)) {
      return report.workstationId;
    }
  }
  if (report.ip) {
    const byIp = list.find((w) => String(w.ip || "").trim() === report.ip);
    if (byIp) return String(byIp.id);
  }
  if (report.bay) {
    const bayNorm = String(report.bay).trim().replace(/^0+/, "") || "0";
    const byBay = list.find((w) => {
      const b = String(w.bayNumber ?? "").trim();
      return b === report.bay || b.replace(/^0+/, "") === bayNorm;
    });
    if (byBay) return String(byBay.id);
  }
  return report.workstationId || report.hostname || report.ip || report.bay || null;
}

function applyStorageReport(doc: WsDoc, report: StorageReport): { doc: WsDoc; key: string } | { error: string } {
  const key = resolveStorageKey(report, doc.workstations);
  if (!key) return { error: "could not resolve workstation (send workstationId, ip or bay)" };
  const stored = { ...report, workstationId: key };
  const cutoff = Date.now() - HISTORY_DAYS * 24 * 60 * 60 * 1000;
  const history = doc.storageHistory
    .concat(stored)
    .filter((h) => {
      const t = Date.parse(h.collectedAt || "");
      return Number.isFinite(t) && t >= cutoff;
    });
  return {
    key,
    doc: {
      ...doc,
      storageLatest: { ...doc.storageLatest, [key]: stored },
      storageHistory: history,
    },
  };
}

function store() {
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

async function readDoc(): Promise<WsDoc> {
  const entry = await store().getWithMetadata(DOC_KEY, { type: "json", consistency: "strong" });
  return normalizeDoc(entry?.data);
}

/**
 * Read-modify-write with a conditional blob write so a disk report and a UI save
 * do not wipe each other. Return null from mutate to reject without writing.
 */
async function updateDoc(mutate: (doc: WsDoc) => WsDoc | null): Promise<WsDoc | null> {
  const blobs = store();
  for (let attempt = 0; attempt < 5; attempt++) {
    const entry = await blobs.getWithMetadata(DOC_KEY, { type: "json", consistency: "strong" });
    const next = mutate(normalizeDoc(entry?.data));
    if (!next) return null;
    if (!entry) {
      const { modified } = await blobs.setJSON(DOC_KEY, next, { onlyIfNew: true });
      if (modified) return next;
      continue;
    }
    if (!entry.etag) {
      await blobs.setJSON(DOC_KEY, next);
      return next;
    }
    const { modified } = await blobs.setJSON(DOC_KEY, next, { onlyIfMatch: entry.etag });
    if (modified) return next;
  }
  throw new Error("could not save state");
}

async function readJson(req: Request): Promise<unknown> {
  const text = await req.text();
  if (!text.trim()) return {};
  return JSON.parse(text);
}

export default async (req: Request, _context: Context) => {
  try {
    const path = new URL(req.url).pathname;
    if (path === "/ws/api/state") {
      if (!basicAuthOk(req)) return unauthorized();
      if (req.method === "GET") return json(stateView(await readDoc()));
      if (req.method === "PUT") {
        const body = await readJson(req);
        const saved = await updateDoc((doc) => applyStatePut(doc, body));
        if (!saved) return json({ error: "could not save state" }, 500);
        return json({ ok: true });
      }
      return json({ error: "method not allowed" }, 405);
    }

    if (path === "/ws/api/storage") {
      if (req.method === "GET") {
        if (!basicAuthOk(req)) return unauthorized();
        const doc = await readDoc();
        return json({ latest: doc.storageLatest, history: doc.storageHistory });
      }
      if (req.method === "POST") {
        const expected = storageToken();
        if (!expected) return json({ error: "LAB_STORAGE_TOKEN not configured on server" }, 503);
        const headerToken = (
          req.headers.get("x-lab-storage-token") ||
          req.headers.get("x-cmq-storage-token") ||
          ""
        ).trim();
        const auth = req.headers.get("authorization") || "";
        const bearer = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
        if (headerToken !== expected && bearer !== expected) {
          return json({ error: "invalid storage token" }, 401);
        }
        const report = normalizeStorageReport(await readJson(req));
        if (!report) return json({ error: "invalid payload: disks required" }, 400);
        let reject = "";
        let resolved = "";
        const saved = await updateDoc((doc) => {
          const applied = applyStorageReport(doc, report);
          if ("error" in applied) {
            reject = applied.error;
            return null;
          }
          resolved = applied.key;
          return applied.doc;
        });
        if (!saved) {
          return json(
            { error: reject || "could not resolve workstation (send workstationId, ip or bay)" },
            400
          );
        }
        return json({ ok: true, workstationId: resolved, disks: report.disks.length });
      }
      return json({ error: "method not allowed" }, 405);
    }

    return json({ error: "not found" }, 404);
  } catch (error) {
    const message = error instanceof Error ? error.message : "internal error";
    const status = message.startsWith("Unexpected") || error instanceof SyntaxError ? 400 : 500;
    return json({ error: status === 400 ? "invalid json" : message }, status);
  }
};

export const config: Config = {
  path: ["/ws/api/state", "/ws/api/storage"],
};
