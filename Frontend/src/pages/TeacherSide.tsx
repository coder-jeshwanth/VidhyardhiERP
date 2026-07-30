import { useRoutes } from 'react-router-dom'
import { getUserName } from '../utils/apiService'
import TeacherLayout from '../components/TeacherLayout'
import Dashboard from './teacher/Dashboard'
import Classes from './teacher/Classes'
import Students from './teacher/Students'
import Attendance from './teacher/Attendance'
import Assessment from './teacher/Assessment'
import Timetable from './teacher/Timetable'
import LeaveApproval from './teacher/LeaveApproval'
import Assignments from './teacher/Assignments'
import Marks from './teacher/Marks'

export default function TeacherSide() {
  const username = getUserName() || 'Teacher User'

  const routes = useRoutes([
    {
      path: '/',
      element: <TeacherLayout username={username}><Dashboard /></TeacherLayout>
    },
    {
      path: 'dashboard',
      element: <TeacherLayout username={username}><Dashboard /></TeacherLayout>
    },
    {
      path: 'classes',
      element: <TeacherLayout username={username}><Classes /></TeacherLayout>
    },
    {
      path: 'students',
      element: <TeacherLayout username={username}><Students /></TeacherLayout>
    },
    {
      path: 'attendance',
      element: <TeacherLayout username={username}><Attendance /></TeacherLayout>
    },
    {
      path: 'assignments',
      element: <TeacherLayout username={username}><Assignments /></TeacherLayout>
    },
    {
      path: 'assignment-approvals',
      element: <TeacherLayout username={username}><Assignments /></TeacherLayout>
    },
    {
      path: 'assessment',
      element: <TeacherLayout username={username}><Assessment /></TeacherLayout>
    },
    {
      path: 'marks',
      element: <TeacherLayout username={username}><Marks /></TeacherLayout>
    },
    {
      path: 'timetable',
      element: <TeacherLayout username={username}><Timetable /></TeacherLayout>
    },
    {
      path: 'leave-approval',
      element: <TeacherLayout username={username}><LeaveApproval /></TeacherLayout>
    }
  ])

  return routes
}
