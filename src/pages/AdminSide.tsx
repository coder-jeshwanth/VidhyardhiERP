import { useRoutes } from 'react-router-dom'
import AdminLayout from '../components/AdminLayout'
import Dashboard from './admin/Dashboard'
import ManageUsers from './admin/ManageUsers'
import ManageClasses from './admin/ManageClasses'
import ManageTimetable from './admin/ManageTimetable'
import ManageAttendance from './admin/ManageAttendance'
import ManageAssessments from './admin/ManageAssessments'
import ManageAssignments from './admin/ManageAssignments'
import ManageLeave from './admin/ManageLeave'
import ManageEvents from './admin/ManageEvents'
import ManageQueries from './admin/ManageQueries'

// Placeholder components for routes that don't exist yet
const Placeholder = ({ title }: { title: string }) => (
  <div>
    <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>
      {title}
    </h2>
    <p style={{ color: '#6b7280', fontSize: '14px', lineHeight: '1.6' }}>
      This page is under construction.
    </p>
  </div>
)

export default function AdminSide() {
  const username = 'Admin User' // This should come from auth context or props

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
      path: 'users',
      element: <AdminLayout username={username}><ManageUsers /></AdminLayout>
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
      path: 'assignments',
      element: <AdminLayout username={username}><ManageAssignments /></AdminLayout>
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
