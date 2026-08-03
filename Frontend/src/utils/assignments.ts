import { authenticatedFetch } from './apiService'

// ── Types ──────────────────────────────────────────────────────────────────

export interface AssignmentSubmissionData {
  file_url: string | null
  file_name: string | null
  file_size: string | null
  drive_link: string | null
  submitted_on: string | null
  comments: string | null
}

export interface Assignment {
  id: number
  student_assignment_id?: number
  studentAssignmentId?: number
  subject: string
  title: string
  due_date: string
  status: 'Pending' | 'Submitted' | 'Evaluated' | 'Past Due' | string
  submission_data: AssignmentSubmissionData | null
}

export interface AssignmentsListResponse {
  data: Assignment[]
  status_code: number
}

export interface SubmitAssignmentPayload {
  studentId: number
  assignmentId: number
  file?: File | null
  driveLink?: string
  comments?: string
}

// ── API Calls ──────────────────────────────────────────────────────────────

/**
 * GET /api/v1/parent/assignments?studentId=&subjectId=
 * Fetches the list of assignments for a student, optionally filtered by subject.
 */
export const getParentAssignments = async (
  studentId: number,
  subjectId?: number
): Promise<Assignment[]> => {
  const params = new URLSearchParams({ studentId: String(studentId) })
  if (subjectId) params.append('subjectId', String(subjectId))

  const res = await authenticatedFetch(`/api/v1/parent/assignments?${params.toString()}`)
  if (!res.ok) throw new Error(`Failed to fetch assignments (${res.status})`)

  const json: AssignmentsListResponse = await res.json()
  return json.data ?? []
}

/**
 * POST /api/v1/parent/assignments/submit  (multipart/form-data)
 * Submits an assignment. File is optional if driveLink is provided.
 */
export const submitParentAssignment = async (payload: SubmitAssignmentPayload): Promise<void> => {
  const form = new FormData()
  form.append('studentId', String(payload.studentId))
  form.append('assignmentId', String(payload.assignmentId))
  if (payload.file) form.append('file', payload.file)
  if (payload.driveLink) form.append('driveLink', payload.driveLink)
  if (payload.comments) form.append('comments', payload.comments)

  // For multipart, do NOT set Content-Type — the browser sets it with the boundary
  const token = localStorage.getItem('auth_token')
  const res = await fetch(
    `${import.meta.env.VITE_API_BASE_URL ?? ''}/api/v1/parent/assignments/submit`,
    {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    }
  )

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    throw new Error(errBody?.message ?? `Submission failed (${res.status})`)
  }
}

/**
 * GET /api/v1/parent/assignments/download?studentId=&studentAssignmentId=
 * Returns a Blob for downloading the submitted file.
 */
export const downloadParentAssignment = async (
  studentId: number,
  studentAssignmentId: number
): Promise<Blob> => {
  const params = new URLSearchParams({
    studentId: String(studentId),
    studentAssignmentId: String(studentAssignmentId),
  })
  const res = await authenticatedFetch(
    `/api/v1/parent/assignments/download?${params.toString()}`
  )
  if (!res.ok) throw new Error(`Download failed (${res.status})`)
  return res.blob()
}
