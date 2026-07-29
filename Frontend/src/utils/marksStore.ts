// ============================================================
// marksStore.ts — Shared Marks Store (localStorage)
// Teacher writes marks → Admin reads & can edit
// ============================================================

export interface StudentMarkEntry {
  id: number
  markId?: number
  rollNo: string
  name: string
  marks: string // numeric string, '' means not entered
  maxMarks?: number
  grade?: string
}


export interface MarksBatch {
  batchKey: string              // unique: `${academicYear}__${className}__${subject}__${assessment}`
  academicYear: string
  className: string
  subject: string
  assessment: string            // FA1 / FA2 / SA1 / SA2
  maxMarks: number
  students: StudentMarkEntry[]
  submittedBy: string           // teacher name
  submittedAt: string           // ISO timestamp
  updatedAt?: string            // ISO timestamp — set when admin edits
  updatedBy?: string            // "Admin"
}

const STORE_KEY = 'vidhyardhi_marks_store'

// ── Read all batches ─────────────────────────────────────────
export function getAllBatches(): MarksBatch[] {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as MarksBatch[]
  } catch {
    return []
  }
}

// ── Save a batch (upsert by batchKey) ───────────────────────
export function saveBatch(batch: MarksBatch): void {
  const all = getAllBatches()
  const idx = all.findIndex(b => b.batchKey === batch.batchKey)
  if (idx >= 0) {
    all[idx] = batch
  } else {
    all.push(batch)
  }
  localStorage.setItem(STORE_KEY, JSON.stringify(all))
}

// ── Get a single batch by key ────────────────────────────────
export function getBatch(batchKey: string): MarksBatch | null {
  return getAllBatches().find(b => b.batchKey === batchKey) ?? null
}

// ── Build a batchKey from parts ──────────────────────────────
export function buildBatchKey(
  academicYear: string,
  className: string,
  subject: string,
  assessment: string
): string {
  return `${academicYear}__${className}__${subject}__${assessment}`
}

// ── Grade helper ─────────────────────────────────────────────
export function calcGrade(marksStr: string, maxMarks: number): string {
  if (!marksStr) return '—'
  const pct = (Number(marksStr) / maxMarks) * 100
  if (pct >= 90) return 'A+'
  if (pct >= 80) return 'A'
  if (pct >= 70) return 'B+'
  if (pct >= 60) return 'B'
  if (pct >= 50) return 'C+'
  return 'C'
}

// ── Class average from a batch ───────────────────────────────
export function calcAverage(batch: MarksBatch): number {
  const entered = batch.students.filter(s => s.marks !== '')
  if (entered.length === 0) return 0
  const total = entered.reduce((sum, s) => sum + Number(s.marks), 0)
  return Math.round(total / entered.length)
}

// ── Completion % ─────────────────────────────────────────────
export function calcCompletion(batch: MarksBatch): number {
  if (batch.students.length === 0) return 0
  const entered = batch.students.filter(s => s.marks !== '').length
  return Math.round((entered / batch.students.length) * 100)
}
