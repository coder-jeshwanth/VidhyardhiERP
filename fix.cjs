const fs = require('fs');

function replaceInFile(path, replacements) {
  let content = fs.readFileSync(path, 'utf8');
  for (const { search, replace } of replacements) {
    content = content.replace(search, replace);
  }
  fs.writeFileSync(path, content, 'utf8');
  console.log('Fixed', path);
}

// 1. React unused
const reactFiles = [
  'src/components/help/AssessmentSupportModal.tsx',
  'src/components/help/AttendanceSupportModal.tsx',
  'src/components/help/GeneralSupportModal.tsx',
  'src/components/help/SupportConversation.tsx',
  'src/components/help/SupportFilters.tsx',
  'src/components/help/SupportRequestCard.tsx',
  'src/pages/admin/Dashboard.tsx',
  'src/pages/admin/ManageAssessments.tsx',
  'src/pages/admin/ManageAssignments.tsx',
  'src/pages/admin/ManageAttendance.tsx',
  'src/pages/admin/ManageEvents.tsx',
  'src/pages/admin/ManageLeave.tsx',
  'src/pages/admin/ManageQueries.tsx',
  'src/pages/admin/ManageTimetable.tsx',
  'src/pages/parent/Dashboard.tsx',
  'src/pages/parent/HelpQueries.tsx'
];

reactFiles.forEach(f => {
  replaceInFile(f, [
    { search: /import React, \{\s*/g, replace: 'import { ' },
    { search: /import React,\s*\{\s*/g, replace: 'import { ' },
    { search: /import React from 'react';?\r?\n/g, replace: '' }
  ]);
});

// 2. unused SupportRequest / SupportComment
replaceInFile('src/components/help/AssessmentSupportModal.tsx', [
  { search: /import type \{ SupportRequest \} from '..\/..\/types\/support'\r?\n/g, replace: '' }
]);
replaceInFile('src/components/help/AttendanceSupportModal.tsx', [
  { search: /import type \{ SupportRequest \} from '..\/..\/types\/support'\r?\n/g, replace: '' }
]);
replaceInFile('src/components/help/GeneralSupportModal.tsx', [
  { search: /import type \{ SupportRequest \} from '..\/..\/types\/support'\r?\n/g, replace: '' }
]);
replaceInFile('src/components/help/SupportConversation.tsx', [
  { search: /import type \{ SupportComment \} from '..\/..\/types\/support'\r?\n/g, replace: '' },
  { search: /User, /g, replace: '' } // User is never read
]);

// 3. Other unused variables
replaceInFile('src/pages/admin/ManageEvents.tsx', [
  { search: /const \[events, setEvents\] = useState/g, replace: 'const [events] = useState' }
]);
replaceInFile('src/pages/AdminSide.tsx', [
  { search: /const Placeholder = \(\) => <div className="placeholder-page">Coming Soon<\/div>\r?\n/g, replace: '' }
]);
replaceInFile('src/pages/parent/Events.tsx', [
  { search: /MapPin,\s*Clock,\s*ImageIcon,\s*Info,\s*/g, replace: '' },
  { search: /Clock,\s*/g, replace: '' },
  { search: /MapPin,\s*/g, replace: '' },
  { search: /ImageIcon,\s*/g, replace: '' },
  { search: /Info\s*\} from 'lucide-react'/g, replace: '} from \'lucide-react\'' },
  { search: /const monthsList = \[[\s\S]*?\]\r?\n/g, replace: '' },
  { search: /const getTypeColor = \(type: string\) => \{[\s\S]*?\}\r?\n/g, replace: '' }
]);
replaceInFile('src/pages/teacher/AssignmentApprovals.tsx', [
  { search: /Calendar as CalendarIcon,\s*/g, replace: '' },
  { search: /Users,\s*/g, replace: '' }
]);
