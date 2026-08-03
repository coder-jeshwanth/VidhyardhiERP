import { useRoutes } from 'react-router-dom'
import { getUserName } from '../utils/apiService'
import ParentLayout from '../components/ParentLayout'
import Dashboard from './parent/Dashboard'
import Attendance from './parent/Attendance'
import Assessment from './parent/Assessment'
import LeaveRequest from './parent/LeaveRequest'
import Assignments from './parent/Assignments'
import Timetable from './parent/Timetable'
import HelpQueries from './parent/HelpQueries'
import Events from './parent/Events'
import RaiseComplaint from './parent/RaiseComplaint'
import Feedback from './parent/Feedback'

export default function ParentSide() {
  const username = getUserName() || 'Parent User'

  const routes = useRoutes([
    {
      path: '/',
      element: <ParentLayout username={username}><Dashboard username={username} /></ParentLayout>
    },
    {
      path: 'dashboard',
      element: <ParentLayout username={username}><Dashboard username={username} /></ParentLayout>
    },
    {
      path: 'attendance',
      element: <ParentLayout username={username}><Attendance /></ParentLayout>
    },
    {
      path: 'assessment',
      element: <ParentLayout username={username}><Assessment /></ParentLayout>
    },
    {
      path: 'leave-request',
      element: <ParentLayout username={username}><LeaveRequest /></ParentLayout>
    },
    {
      path: 'assignments',
      element: <ParentLayout username={username}><Assignments /></ParentLayout>
    },
    {
      path: 'timetable',
      element: <ParentLayout username={username}><Timetable /></ParentLayout>
    },
    {
      path: 'raise-complaint',
      element: <ParentLayout username={username}><RaiseComplaint /></ParentLayout>
    },
    {
      path: 'feedback',
      element: <ParentLayout username={username}><Feedback /></ParentLayout>
    },
    {
      path: 'help-queries',
      element: <ParentLayout username={username}><HelpQueries /></ParentLayout>
    },
    {
      path: 'events',
      element: <ParentLayout username={username}><Events /></ParentLayout>
    }
  ])

  return routes
}
