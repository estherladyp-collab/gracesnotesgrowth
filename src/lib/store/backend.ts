/**
 * A deliberately tiny table API with two backends:
 *  - FileBackend: JSON file in .data/ (local development ONLY; Vercel's filesystem is read-only/ephemeral)
 *  - SupabaseBackend: Postgres through PostgREST with the service-role key (production)
 * All business logic lives in repo.ts and is written once against this interface.
 */
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

export type Row = Record<string, any>;
export type Cond = { lt?: string; lte?: string; gt?: string; gte?: string; isNull?: boolean; notNull?: boolean };
export type Filter = Record<string, string | number | boolean | null | Cond>;
export interface SelectOpts {
  order?: { column: string; desc?: boolean };
  limit?: number;
}

export interface Backend {
  readonly kind: "file" | "supabase";
  insert(table: string, row: Row): Promise<Row>;
  select(table: string, filter?: Filter, opts?: SelectOpts): Promise<Row[]>;
  update(table: string, filter: Filter, patch: Row): Promise<Row[]>;
  delete(table: string, filter: Filter): Promise<number>;
}

export class UniqueViolation extends Error {}

const UNIQUE: Record<string, string[][]> = {
  leads: [["email"]],
  reports: [["token"]],
};

function matches(row: Row, filter: Filter): boolean {
  return Object.entries(filter).every(([k, cond]) => {
    const v = row[k];
    if (cond !== null && typeof cond === "object") {
      if (cond.isNull && !(v === null || v === undefined)) return false;
      if (cond.notNull && (v === null || v === undefined)) return false;
      if (cond.lt !== undefined && !(v != null && v < cond.lt)) return false;
      if (cond.lte !== undefined && !(v != null && v <= cond.lte)) return false;
      if (cond.gt !== undefined && !(v != null && v > cond.gt)) return false;
      if (cond.gte !== undefined && !(v != null && v >= cond.gte)) return false;
      return true;
    }
    return (v ?? null) === cond;
  });
}

export class FileBackend implements Backend {
  readonly kind = "file" as const;
  private data: Record<string, Row[]> | null = null;
  constructor(private file: string) {}

  private load() {
    if (this.data) return this.data;
    try {
      this.data = JSON.parse(fs.readFileSync(this.file, "utf8"));
    } catch {
      this.data = {};
    }
    return this.data!;
  }
  private save() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = this.file + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2));
    fs.renameSync(tmp, this.file);
  }
  private t(table: string) {
    const d = this.load();
    return (d[table] ??= []);
  }

  async insert(table: string, row: Row) {
    const rows = this.t(table);
    for (const cols of UNIQUE[table] ?? [])
      if (rows.some((r) => cols.every((c) => r[c] === row[c]))) throw new UniqueViolation(`${table}.${cols.join(",")}`);
    const stored = { ...row };
    rows.push(stored);
    this.save();
    return { ...stored };
  }
  async select(table: string, filter: Filter = {}, opts: SelectOpts = {}) {
    let rows = this.t(table).filter((r) => matches(r, filter));
    if (opts.order) {
      const { column, desc } = opts.order;
      rows = [...rows].sort((a, b) => (a[column] > b[column] ? 1 : a[column] < b[column] ? -1 : 0) * (desc ? -1 : 1));
    }
    if (opts.limit) rows = rows.slice(0, opts.limit);
    return rows.map((r) => ({ ...r }));
  }
  async update(table: string, filter: Filter, patch: Row) {
    const hit = this.t(table).filter((r) => matches(r, filter));
    hit.forEach((r) => Object.assign(r, patch));
    if (hit.length) this.save();
    return hit.map((r) => ({ ...r }));
  }
  async delete(table: string, filter: Filter) {
    const rows = this.t(table);
    const keep = rows.filter((r) => !matches(r, filter));
    const n = rows.length - keep.length;
    this.load()[table] = keep;
    if (n) this.save();
    return n;
  }
}

export class SupabaseBackend implements Backend {
  readonly kind = "supabase" as const;
  private db;
  constructor(url: string, serviceKey: string) {
    this.db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  private apply(q: any, filter: Filter) {
    for (const [k, cond] of Object.entries(filter)) {
      if (cond !== null && typeof cond === "object") {
        if (cond.isNull) q = q.is(k, null);
        if (cond.notNull) q = q.not(k, "is", null);
        if (cond.lt !== undefined) q = q.lt(k, cond.lt);
        if (cond.lte !== undefined) q = q.lte(k, cond.lte);
        if (cond.gt !== undefined) q = q.gt(k, cond.gt);
        if (cond.gte !== undefined) q = q.gte(k, cond.gte);
      } else if (cond === null) q = q.is(k, null);
      else q = q.eq(k, cond);
    }
    return q;
  }
  async insert(table: string, row: Row) {
    const { data, error } = await this.db.from(table).insert(row).select().single();
    if (error) {
      if (error.code === "23505") throw new UniqueViolation(error.message);
      throw new Error(`db insert ${table}: ${error.message}`);
    }
    return data as Row;
  }
  async select(table: string, filter: Filter = {}, opts: SelectOpts = {}) {
    const pageSize = 1000;
    const want = opts.limit ?? Infinity;
    const out: Row[] = [];
    for (let from = 0; out.length < want; from += pageSize) {
      let q = this.apply(this.db.from(table).select("*"), filter);
      if (opts.order) q = q.order(opts.order.column, { ascending: !opts.order.desc });
      else q = q.order("created_at", { ascending: true });
      const { data, error } = await q.range(from, from + pageSize - 1);
      if (error) throw new Error(`db select ${table}: ${error.message}`);
      out.push(...(data as Row[]));
      if (!data || data.length < pageSize) break;
    }
    return out.slice(0, want === Infinity ? undefined : want);
  }
  async update(table: string, filter: Filter, patch: Row) {
    const { data, error } = await this.apply(this.db.from(table).update(patch), filter).select();
    if (error) throw new Error(`db update ${table}: ${error.message}`);
    return (data ?? []) as Row[];
  }
  async delete(table: string, filter: Filter) {
    const { data, error } = await this.apply(this.db.from(table).delete(), filter).select();
    if (error) throw new Error(`db delete ${table}: ${error.message}`);
    return (data ?? []).length;
  }
}

let singleton: Backend | null = null;

export function getBackend(): Backend {
  if (singleton) return singleton;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) return (singleton = new SupabaseBackend(url, key));
  if ((process.env.VERCEL || process.env.NODE_ENV === "production") && process.env.ALLOW_LOCAL_DB !== "true") {
    throw new Error(
      "Database not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see README). The local file store is for development only.",
    );
  }
  return (singleton = new FileBackend(process.env.LOCAL_DB_FILE || path.join(process.cwd(), ".data", "db.json")));
}

/** For tests */
export function setBackend(b: Backend | null) {
  singleton = b;
}
