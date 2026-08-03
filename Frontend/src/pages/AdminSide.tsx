import { useRoutes } from 'react-router-dom'
import { getUserName } from '../utils/apiService'
import AdminLayout from '../components/AdminLayout'
import Dashboard from './admin/Dashboard'
import ManageStudents from './admin/ManageStudents'
import ManageTeachers from './admin/ManageTeachers'
import ManageAdmins from './admin/ManageAdmins'
import ManageAcademicYear from './admin/ManageAcademicYear'
import ManageClasses from './admin/ManageClasses'
import ManageTimetable from './admin/ManageTimetable'
import ManageAttendance from './admin/ManageAttendance'
import ManageAssessments from './admin/ManageAssessments'
import ManageMarks from './admin/ManageMarks'
import ManageAssignments from './admin/ManageAssignments'
import ManageLeave from './admin/ManageLeave'
import ManageEvents from './admin/ManageEvents'
import ManageQueries from './admin/ManageQueries'
import ManageComplaints from './admin/ManageComplaints'
import ManageFeedback from './admin/ManageFeedback'



export default function AdminSide() {
  const username = getUserName() || 'Admin User'

  const routes = useRoutes([
    {
      path: '/',
      element: <AdminLayout username={username}><Dashboard /></AdminLayout>
    },
    {
      path: 'dashboard',
      element: <AdminLayout username={username}><Dashboard /></AdminLayout>
    },
    {
      path: 'students',
      element: <AdminLayout username={username}><ManageStudents /></AdminLayout>
    },
    {
      path: 'teachers',
      element: <AdminLayout username={username}><ManageTeachers /></AdminLayout>
    },
    {
      path: 'admins',
      element: <AdminLayout username={username}><ManageAdmins /></AdminLayout>
    },
    {
      path: 'academic-year',
      element: <AdminLayout username={username}><ManageAcademicYear /></AdminLayout>
    },
    {
      path: 'classes',
      element: <AdminLayout username={username}><ManageClasses /></AdminLayout>
    },
    {
      path: 'timetable',
      element: <AdminLayout username={username}><ManageTimetable /></AdminLayout>
    },
    {
      path: 'attendance',
      element: <AdminLayout username={username}><ManageAttendance /></AdminLayout>
    },
    {
      path: 'assessments',
      element: <AdminLayout username={username}><ManageAssessments /></AdminLayout>
    },
    {
      path: 'marks',
      element: <AdminLayout username={username}><ManageMarks /></AdminLayout>
    },
    {
      path: 'assignments',
      element: <AdminLayout username={username}><ManageAssignments /></AdminLayout>
    },
    {
      path: 'complaints',
      element: <AdminLayout username={username}><ManageComplaints /></AdminLayout>
    },
    {
      path: 'feedback',
      element: <AdminLayout username={username}><ManageFeedback /></AdminLayout>
    },
    {
      path: 'leave-approvals',
      element: <AdminLayout username={username}><ManageLeave /></AdminLayout>
    },
    {
      path: 'events',
      element: <AdminLayout username={username}><ManageEvents /></AdminLayout>
    },
    {
      path: 'help-queries',
      element: <AdminLayout username={username}><ManageQueries /></AdminLayout>
    }
  ])

  return routes
}
