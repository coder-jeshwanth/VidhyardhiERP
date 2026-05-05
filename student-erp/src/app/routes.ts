import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Attendance } from './pages/Attendance';
import { Assessments } from './pages/Assessments';
import { Profile } from './pages/Profile';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'attendance', Component: Attendance },
      { path: 'assessments', Component: Assessments },
      { path: 'profile', Component: Profile },
    ],
  },
]);
