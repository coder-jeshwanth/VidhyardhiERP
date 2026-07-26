import { authenticatedFetch } from './apiService';

export interface CreateAssessmentPayload {
  academic_year_id: number;
  assessment_name: string;
  max_marks: number;
  start_date: string;       // "YYYY-MM-DD"
  end_date: string;         // "YYYY-MM-DD"
  school_class_id: number[];
  grades: {
    grade_name: string;
    from_num: number;
    to_num: number;
    grade_description: string;
  }[];
}

export interface AssessmentSubject {
  class_section_subject_id: number;
  subject_id: number;
  subject_name: string;
  teacher_id?: number;
  teacher_name?: string;
  from_date?: string;
  to_date?: string;
}

export interface AssessmentClass {
  class_id: number;
  subjects: AssessmentSubject[];
}

export interface AssessmentGrade {
  grade_name: string;
  from_num: number;
  to_num: number;
  grade_description?: string;
}

/** Shape returned by GET /api/v1/admin/assessment. */
export interface AssessmentResponse {
  academic_year_id: number;
  assessment_id: number;
  assessment_name: string;
  classes: AssessmentClass[];
  end_date: string;
  grades: AssessmentGrade[];
  max_marks: number;
  start_date: string;
}

export const createAssessment = async (payload: CreateAssessmentPayload): Promise<any> => {
  const response = await authenticatedFetch('/api/v1/admin/assessment/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to create assessment');
  }
  return data;
};

export const getAllAssessments = async (): Promise<AssessmentResponse[]> => {
  const response = await authenticatedFetch('/api/v1/admin/assessment');
  const data: AssessmentResponse[] = await response.json();
  if (!response.ok) {
    throw new Error('Failed to fetch assessments');
  }
  return data;
};
