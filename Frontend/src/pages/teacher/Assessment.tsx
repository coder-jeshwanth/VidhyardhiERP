import { useState, useEffect } from 'react'
import { 
  Award, 
  Clock, 
  CheckCircle2, 
  Search, 
  Calendar, 
  CalendarDays,
  Loader2,
  AlertCircle,
  BookOpen,
  ChevronRight,
  ArrowLeft,
  Download
} from 'lucide-react'

import { 
  getTeacherAcademicYears, 
  getTeacherClasses 
} from '../../utils/classesAndSubjects'

import { 
  getTeacherAssessments, 
  getTeacherAssessmentTimetable,
  type TeacherAssessmentRow
} from '../../utils/assessment'

import '../../styles/admin/Assessments.css'

export interface AcademicYearOption {
  id: string | number
  title: string
}

export interface ClassOption {
  id: number
  name: string
}

export interface SubjectOption {
  id: number
  name: string
}

export default function Assessment() {
  // Option dropdown states
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([{ id: 'All', title: 'All Academic Years' }])
  const [classList, setClassList] = useState<ClassOption[]>([])

  // Filter states
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>('')
  const [searchQuery, setSearchQuery] = useState('')

  // Data states
  const [assessmentRows, setAssessmentRows] = useState<TeacherAssessmentRow[]>([])
  const [kpiStats, setKpiStats] = useState<{ totalScheduled: number; upcomingExams: number; completedAssessments: number }>({
    totalScheduled: 0,
    upcomingExams: 0,
    completedAssessments: 0
  })
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Viewing Timetable Modal State
  const [viewingTimetable, setViewingTimetable] = useState<TeacherAssessmentRow | null>(null)
  const [selectedModalClassTab, setSelectedModalClassTab] = useState<string>('6th Standard')

  // 1. Initial Load: Academic Years & Classes
  // Auto-select the active (first) academic year so data is scoped to teacher's AY
  useEffect(() => {
    const initFilters = async () => {
      try {
        const ayRes = await getTeacherAcademicYears()
        const ayList = Array.isArray(ayRes) ? ayRes : (ayRes.data || [])
        if (Array.isArray(ayList) && ayList.length > 0) {
          const mappedAy = ayList.map((ay: any) => ({
            id: ay.id,
            title: ay.academic_year || ay.title || ay.name || `Year ${ay.id}`
          }))
          setAcademicYears(mappedAy)
          // Auto-select the active academic year (first one returned by teacher console)
          if (mappedAy.length > 0) {
            setSelectedAcademicYearId(mappedAy[0].id)
          }
        }
      } catch (e) {
        console.warn('Error loading academic years:', e)
      }

      try {
        const clsRes = await getTeacherClasses()
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList) && cList.length > 0) {
          setClassList(cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`
          })))
        }
      } catch (e) {
        console.warn('Error loading teacher classes:', e)
      }
    }
    initFilters()
  }, [])

  // 2. Fetch Classes when Academic Year filter changes
  useEffect(() => {
    const fetchClassesForAY = async () => {
      try {
        const clsRes = await getTeacherClasses(selectedAcademicYearId)
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList)) {
          setClassList(cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`
          })))
        }
      } catch (e) {
        console.warn('Error re-fetching classes for selected AY:', e)
      }
    }
    fetchClassesForAY()
  }, [selectedAcademicYearId])

  // 3. Load Live Teacher Assessments Data
  const loadAssessmentsData = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getTeacherAssessments(selectedAcademicYearId)
      setAssessmentRows(data.assessments || data.rows || [])
      setKpiStats({
        totalScheduled: data.totalScheduled || 0,
        upcomingExams: data.upcomingExams || 0,
        completedAssessments: data.completedAssessments || 0
      })
    } catch (err: any) {
      console.error('Error fetching teacher assessments:', err)
      setError(err.message || 'Failed to load assessment data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAssessmentsData()
  }, [selectedAcademicYearId])

  const handleLoadData = () => {
    loadAssessmentsData()
  }

  // Filtered Assessments List by Search Query
  const filteredAssessments = assessmentRows.filter(a => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return true
    return (
      (a.title && a.title.toLowerCase().includes(q)) ||
      (a.className && a.className.toLowerCase().includes(q)) ||
      (a.subjectName && a.subjectName.toLowerCase().includes(q))
    )
  })

  const fetchTimetableForClassTab = async (assessmentId: number, classId: number | string, className: string) => {
    try {
      const res = await getTeacherAssessmentTimetable(assessmentId, classId)
      const slots = res.schedule || res.scheduleSlots || res.schedule_slots || []
      if (Array.isArray(slots)) {
        setViewingTimetable(prev => {
          if (!prev) return null
          return {
            ...prev,
            title: res.assessmentTitle || res.assessment_title || prev.title,
            className: className,
            academicYear: res.academicYear || res.academic_year || res.academic_year_name || prev.academicYear,
            timetableSlots: slots.map((s: any) => ({
              subject: s.subject || s.subjectName || s.subject_name || 'Subject',
              date: s.date,
              day: s.day,
              timeSlot: s.time_slot || s.timeSlot || '09:00 AM - 12:00 PM',
              maxMarks: Number(s.max_marks ?? s.maxMarks ?? prev.maxMarks ?? 100)
            }))
          }
        })
      }
    } catch (e) {
      console.warn('Could not fetch assessment timetable details from API:', e)
    }
  }

  const openTimetableModal = async (assessment: TeacherAssessmentRow) => {
    setViewingTimetable(assessment)
    const initialClass = (assessment.classesList && assessment.classesList.length > 0)
      ? assessment.classesList[0]
      : (assessment.className || '6th Standard')
    setSelectedModalClassTab(initialClass)

    const matchedClass = classList.find(c => {
      const cName = String(c.name || '').toLowerCase().trim();
      const targetName = String(initialClass).toLowerCase().trim();
      return cName === targetName || cName.includes(targetName) || targetName.includes(cName);
    })
    const targetClassId = matchedClass?.id || assessment.classId || 12
    fetchTimetableForClassTab(assessment.id, targetClassId, initialClass)
  }

  const handleClassTabClick = (clsName: string) => {
    setSelectedModalClassTab(clsName)
    if (!viewingTimetable) return
    const matchedClass = classList.find(c => {
      const cName = String(c.name || '').toLowerCase().trim();
      const targetName = String(clsName).toLowerCase().trim();
      return cName === targetName || cName.includes(targetName) || targetName.includes(cName);
    })
    const targetClassId = matchedClass?.id || viewingTimetable.classId || 12
    fetchTimetableForClassTab(viewingTimetable.id, targetClassId, clsName)
  }

  return (
    <div className="manage-assessments-container">
      {error && (
        <div style={{ 
          padding: '12px 16px', 
          borderRadius: '8px', 
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '13.5px',
          fontWeight: 600,
          background: '#fee2e2',
          color: '#b91c1c',
          border: '1px solid #fca5a5'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* 3 KPI STAT CARDS (PROPERLY POPULATED WITH LIVE NUMBERS) */}
      <div className="stats-cards-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Award size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Total Scheduled Assessments</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>{kpiStats.totalScheduled}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Clock size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Upcoming Exams</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#2563eb', lineHeight: 1.1 }}>{kpiStats.upcomingExams}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Completed Assessments</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#10b981', lineHeight: 1.1 }}>{kpiStats.completedAssessments}</span>
          </div>
        </div>
      </div>

      {/* TOP FILTER BAR TOOLBAR */}
      <div className="assignments-table-card" style={{ padding: '16px 20px', borderRadius: '12px', background: '#fff', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '220px', flex: '0 1 300px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Academic Year</label>
            <select 
              className="assignments-filter-select" 
              value={selectedAcademicYearId} 
              onChange={e => setSelectedAcademicYearId(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
            >
              {academicYears.map(ay => (
                <option key={ay.id} value={ay.id}>{ay.title}</option>
              ))}
            </select>
          </div>

          <button 
            type="button"
            onClick={handleLoadData}
            disabled={loading}
            style={{
              height: '38px',
              padding: '8px 22px',
              fontSize: '13px',
              backgroundColor: '#5F3568',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {loading ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : null}
            <span>Load Data</span>
          </button>
        </div>
      </div>

      {/* SEARCH HEADER — REDUCED MARGIN GAP (marginBottom: 10px) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '14px' }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
          Assessment Exam Cards ({filteredAssessments.length})
        </h3>

        <div className="search-box-wrapper" style={{ position: 'relative', width: '280px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input 
            type="text" 
            className="academic-search-input" 
            placeholder="Search assessment..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px', background: '#fff' }}
          />
        </div>
      </div>

      {/* SQUARE BOX CARDS GRID (EXACT ADMIN DESIGN MATCH WITH TITLES & DETAILS) */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '64px', background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '14px' }} />
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px', fontWeight: 500 }}>Fetching scheduled assessments from database...</p>
        </div>
      ) : filteredAssessments.length > 0 ? (
        <div className="assessments-grid">
          {filteredAssessments.map(a => {
            const statusClass = a.status === 'Completed' ? 'completed' : a.status === 'Active' ? 'ongoing' : 'upcoming'
            return (
              <div 
                key={a.id} 
                className="assessment-card clickable-card"
                onClick={() => openTimetableModal(a)}
                title="Click to view exam timetable schedule details"
                style={{ cursor: 'pointer', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '300px', transition: 'all 0.25s ease' }}
              >
                <div>
                  {/* Card Header: Assessment Title & Status Badge */}
                  <div className="assessment-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
                    <div>
                      <h3 className="assessment-name" style={{ margin: '0 0 6px 0', fontSize: '17px', fontWeight: 700, color: '#1e293b', lineHeight: 1.3 }}>
                        {a.title}
                      </h3>
                      <div className="academic-year-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#5F3568', background: 'rgba(95, 53, 104, 0.08)', padding: '3px 9px', borderRadius: '6px' }}>
                        <Calendar size={12} />
                        <span>{a.academicYear}</span>
                      </div>
                    </div>

                    <span className={`assessment-status ${statusClass}`} style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      background: a.status === 'Completed' ? '#dcfce7' : a.status === 'Active' ? '#e0f2fe' : '#fef3c7',
                      color: a.status === 'Completed' ? '#15803d' : a.status === 'Active' ? '#0369a1' : '#b45309'
                    }}>
                      {a.status}
                    </span>
                  </div>

                  {/* Applicable Classes Pill Section */}
                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '6px' }}>
                      Applicable Classes ({a.classesList?.length || 1}):
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(a.classesList && a.classesList.length > 0 ? a.classesList : [a.className]).map(cName => (
                        <span key={cName} style={{ background: '#f1f5f9', color: '#334155', padding: '5px 12px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px', border: '1px solid #cbd5e1' }}>
                          <BookOpen size={13} style={{ color: '#5F3568' }} />
                          {cName}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Exam Schedule Date & Max Marks Summary */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Schedule Date</span>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} style={{ color: '#5F3568' }} />
                        <span>{a.scheduleDate}</span>
                      </div>
                    </div>

                    <div>
                      <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Max Marks</span>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#5F3568', marginTop: '2px' }}>
                        {a.maxMarks} Marks
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Action Button: Manage / View Timetable */}
                <button 
                  type="button" 
                  onClick={() => openTimetableModal(a)}
                  style={{ 
                    width: '100%', 
                    padding: '10px 16px', 
                    borderRadius: '8px', 
                    border: '1px solid rgba(95, 53, 104, 0.2)', 
                    background: 'rgba(95, 53, 104, 0.08)', 
                    color: '#5F3568', 
                    fontSize: '13.5px', 
                    fontWeight: 700, 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '6px',
                    transition: 'all 0.2s ease' 
                  }}
                >
                  <CalendarDays size={16} />
                  <span>View Timetable Schedule</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            )
          })}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '64px', background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <Search size={36} style={{ color: '#94a3b8', marginBottom: '12px' }} />
          <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#1e293b' }}>No scheduled assessments found</h4>
          <p style={{ margin: 0, color: '#64748b', fontSize: '13.5px' }}>Try adjusting your filters or search query.</p>
        </div>
      )}

      {/* DEDICATED FULL PAGE TIMETABLE VIEW (WHEN CARD CLICKED) */}
      {viewingTimetable && (() => {
        let availableClasses: string[] = [];
        if (viewingTimetable.classesList && viewingTimetable.classesList.length > 0) {
          availableClasses = viewingTimetable.classesList.flatMap(c => c.split(',').map(s => s.trim()));
        } else if (viewingTimetable.className) {
          availableClasses = viewingTimetable.className.split(',').map(s => s.trim());
        }
        availableClasses = Array.from(new Set(availableClasses)).filter(Boolean);
        if (availableClasses.length === 0) availableClasses = ['6th Standard'];

        const rawSlots = viewingTimetable.timetableSlots || [];
        const activeClassSlots: { subject: string; date: string; day: string; timeSlot: string; maxMarks: number }[] = [];

        rawSlots.forEach((slot: any) => {
          if (slot.subject && slot.subject.includes(',')) {
            const subs = slot.subject.split(',').map((s: string) => s.trim()).filter(Boolean);
            
            let startDateObj: Date | null = null;
            if (slot.date && slot.date.includes(' to ')) {
              const startPart = slot.date.split(' to ')[0].trim();
              const p = startPart.split('-').map(Number);
              if (p.length === 3) startDateObj = new Date(p[0], p[1] - 1, p[2]);
            } else if (slot.date && slot.date.includes('-')) {
              const p = slot.date.split('-').map(Number);
              if (p.length === 3) startDateObj = new Date(p[0], p[1] - 1, p[2]);
            }

            subs.forEach((subName: string, subIdx: number) => {
              let dateStr = slot.date || 'Scheduled Date';
              let dayStr = slot.day || 'Exam Day';

              if (startDateObj) {
                const curDate = new Date(startDateObj);
                curDate.setDate(startDateObj.getDate() + subIdx);
                const yyyy = curDate.getFullYear();
                const mm = String(curDate.getMonth() + 1).padStart(2, '0');
                const dd = String(curDate.getDate()).padStart(2, '0');
                dateStr = `${yyyy}-${mm}-${dd}`;
                dayStr = curDate.toLocaleDateString('en-US', { weekday: 'long' });
              }

              activeClassSlots.push({
                subject: subName,
                date: dateStr,
                day: dayStr,
                timeSlot: slot.timeSlot && slot.timeSlot !== 'N/A' ? slot.timeSlot : '09:00 AM - 12:00 PM',
                maxMarks: Number(slot.maxMarks || viewingTimetable.maxMarks || 100)
              });
            });
          } else {
            activeClassSlots.push({
              subject: slot.subject || 'Subject',
              date: slot.date || 'Scheduled Date',
              day: slot.day || 'Exam Day',
              timeSlot: slot.timeSlot || '09:00 AM - 12:00 PM',
              maxMarks: Number(slot.maxMarks || viewingTimetable.maxMarks || 100)
            });
          }
        });

        // SORT SLOTS IN ASCENDING ORDER OF DATES
        activeClassSlots.sort((a, b) => {
          const timeA = new Date(a.date).getTime();
          const timeB = new Date(b.date).getTime();
          if (isNaN(timeA) || isNaN(timeB)) return a.date.localeCompare(b.date);
          return timeA - timeB;
        });

        // EXPORT PDF FUNCTIONALITY
        const handleExportPDF = () => {
          const printWindow = window.open('', '_blank');
          if (!printWindow) return;

          const tableRowsHtml = activeClassSlots.map((slot, idx) => `
            <tr style="border-bottom: 1px solid #e2e8f0; background: ${idx % 2 === 0 ? '#ffffff' : '#fafafa'};">
              <td style="padding: 12px 16px; font-weight: 600; color: #1e293b;">${slot.date}</td>
              <td style="padding: 12px 16px; color: #475569;">${slot.day}</td>
              <td style="padding: 12px 16px; color: #334155; font-weight: 600;">${slot.timeSlot}</td>
              <td style="padding: 12px 16px; font-weight: 700; color: #5F3568;">
                ${slot.subject}
                <span style="font-size: 11px; color: #5F3568; background: rgba(95,53,104,0.08); padding: 3px 10px; border-radius: 10px; margin-left: 10px; border: 1px solid rgba(95,53,104,0.15);">
                  ${slot.maxMarks} Marks
                </span>
              </td>
            </tr>
          `).join('');

          printWindow.document.write(`
            <!DOCTYPE html>
            <html>
              <head>
                <title>${viewingTimetable.title} — ${selectedModalClassTab} Timetable Schedule</title>
                <style>
                  body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; color: #1e293b; }
                  .header { border-bottom: 2px solid #5F3568; padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
                  h1 { margin: 0; color: #5F3568; font-size: 22px; font-weight: 700; }
                  .meta { color: #64748b; font-size: 13px; margin-top: 4px; }
                  table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
                  th { background: #f8fafc; text-align: left; padding: 12px 16px; border-bottom: 2px solid #cbd5e1; color: #475569; font-weight: 700; }
                  td { border-bottom: 1px solid #e2e8f0; }
                  .footer { margin-top: 30px; font-size: 12px; color: #94a3b8; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 12px; }
                </style>
              </head>
              <body>
                <div class="header">
                  <div>
                    <h1>VidhyardhiERP — ${viewingTimetable.title}</h1>
                    <div class="meta">Target Class: <strong>${selectedModalClassTab}</strong> &bull; Academic Year: <strong>${viewingTimetable.academicYear}</strong></div>
                  </div>
                  <div style="font-size: 12px; color: #64748b;">Generated: ${new Date().toLocaleDateString()}</div>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th style="width: 150px;">Date</th>
                      <th style="width: 120px;">Day</th>
                      <th style="width: 200px;">Exam Duration</th>
                      <th>Subject Assigned</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${tableRowsHtml}
                  </tbody>
                </table>
                <div class="footer">Confidential Examination Timetable Schedule &bull; VidhyardhiERP</div>
                <script>
                  window.onload = function() {
                    window.print();
                    setTimeout(function() { window.close(); }, 600);
                  }
                </script>
              </body>
            </html>
          `);
          printWindow.document.close();
        };

        return (
          <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginTop: '8px' }}>
            {/* FULL PAGE HEADER & NAVIGATION */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <button
                  type="button"
                  onClick={() => setViewingTimetable(null)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#475569',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <ArrowLeft size={16} />
                  <span>Back to Assessments</span>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CalendarDays size={22} style={{ color: '#5F3568' }} />
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>
                    {viewingTimetable.title} — Assessment Schedule
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleExportPDF}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#5F3568',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 2px 6px rgba(95, 53, 104, 0.25)'
                }}
              >
                <Download size={16} />
                <span>Export PDF</span>
              </button>
            </div>

            {/* TARGET CLASS / STANDARD SEGMENTED TABS BAR */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.6px', textTransform: 'uppercase', marginBottom: '8px' }}>
                TARGET CLASS / STANDARD:
              </div>
              <div style={{ background: '#f1f5f9', padding: '6px', borderRadius: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {availableClasses.map(cls => {
                  const isActive = cls === selectedModalClassTab;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => handleClassTabClick(cls)}
                      style={{
                        padding: '8px 22px',
                        borderRadius: '8px',
                        border: 'none',
                        fontSize: '13.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        background: isActive ? '#5F3568' : 'transparent',
                        color: isActive ? '#ffffff' : '#475569',
                        boxShadow: isActive ? '0 2px 8px rgba(95, 53, 104, 0.3)' : 'none'
                      }}
                    >
                      {cls}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TIMETABLE SCHEDULE TITLE HEADER */}
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>
                {selectedModalClassTab} — Examination Timetable Schedule
              </h3>
            </div>

            {/* EXAMINATION TIMETABLE TABLE (SORTED ASCENDING BY DATE) */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              {activeClassSlots.length > 0 ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', textAlign: 'left', fontWeight: 700 }}>
                      <th style={{ padding: '14px 20px', width: '160px' }}>Date</th>
                      <th style={{ padding: '14px 20px', width: '130px' }}>Day</th>
                      <th style={{ padding: '14px 20px', width: '220px' }}>Exam Duration</th>
                      <th style={{ padding: '14px 20px' }}>Subject Assigned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeClassSlots.map((slot, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#ffffff' : '#fafafa' }}>
                        <td style={{ padding: '14px 20px', fontWeight: 600, color: '#1e293b' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Calendar size={15} style={{ color: '#5F3568' }} />
                            <span>{slot.date}</span>
                          </div>
                        </td>
                        <td style={{ padding: '14px 20px', color: '#475569', fontWeight: 500 }}>
                          {slot.day}
                        </td>
                        <td style={{ padding: '14px 20px', color: '#334155', fontWeight: 600 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Clock size={15} style={{ color: '#5F3568' }} />
                            <span>{slot.timeSlot}</span>
                          </div>
                        </td>
                        <td style={{ padding: '14px 20px' }}>
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'space-between', 
                            background: '#fcf8fe', 
                            border: '1px solid #f0e6f5', 
                            borderRadius: '8px', 
                            padding: '8px 14px' 
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ color: '#94a3b8', fontSize: '12px', fontWeight: 700 }}>:::</span>
                              <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '14px' }}>{slot.subject}</span>
                            </div>
                            <span style={{ 
                              background: 'rgba(95, 53, 104, 0.08)', 
                              color: '#5F3568', 
                              border: '1px solid rgba(95, 53, 104, 0.15)',
                              padding: '3px 12px', 
                              borderRadius: '12px', 
                              fontSize: '12px', 
                              fontWeight: 700 
                            }}>
                              {slot.maxMarks} Marks
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ padding: '36px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                  No examination timetable slots configured for {selectedModalClassTab}.
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  )
}
