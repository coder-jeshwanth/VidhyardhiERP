export type SupportStatus = 'Open' | 'Pending' | 'In Review' | 'Resolved' | 'Closed' | string;

export interface SupportRequest {
  id: string;
  title: string;
  description: string;
  type: 'Attendance' | 'Assessment' | 'Leave' | 'General' | string;
  status: SupportStatus;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  priority?: PriorityLevel;
  studentName?: string;
  subject?: string;
  attendanceDate?: string;
  category?: string;
  assessmentType?: string;
  period?: string;
  assessmentIssueType?: string;
  attendanceIssueType?: string;

}

export interface SupportComment {
  id: string;
  requestId: string;
  sender: 'Parent' | 'Teacher' | 'Admin' | string;
  senderName: string;
  text: string;
  timestamp: string;
}

export type PriorityLevel = "Low" | "Medium" | "High" | string;
