const fs = require('fs');

function replaceInFile(path, replacements) {
  let content = fs.readFileSync(path, 'utf8');
  for (const { search, replace } of replacements) {
    content = content.replace(search, replace);
  }
  fs.writeFileSync(path, content, 'utf8');
  console.log('Fixed', path);
}

// Fix missing PriorityLevel and SupportRequest fields
let supportContent = fs.readFileSync('src/types/support.ts', 'utf8');
if (!supportContent.includes('PriorityLevel')) {
  supportContent += '\nexport type PriorityLevel = "Low" | "Medium" | "High" | string;\n';
}
fs.writeFileSync('src/types/support.ts', supportContent, 'utf8');

replaceInFile('src/components/help/GeneralSupportModal.tsx', [
  { search: /import type \{ SupportRequest, PriorityLevel \} from '..\/..\/types\/support'\r?\n/g, replace: 'import type { PriorityLevel } from \'../../types/support\'\n' },
  { search: /import type \{ PriorityLevel, SupportRequest \} from '..\/..\/types\/support'\r?\n/g, replace: 'import type { PriorityLevel } from \'../../types/support\'\n' },
  { search: /import type \{ SupportRequest \} from '..\/..\/types\/support'\r?\n/g, replace: '' }
]);

replaceInFile('src/components/help/SupportConversation.tsx', [
  { search: /import type \{ SupportComment \} from '..\/..\/types\/support'\r?\n/g, replace: '' }
]);

replaceInFile('src/pages/AdminSide.tsx', [
  { search: /const Placeholder = \(\) => <div className="placeholder-page">Coming Soon<\/div>\r?\n/g, replace: '' }
]);

replaceInFile('src/pages/parent/Events.tsx', [
  { search: /Info,\s*/g, replace: '' },
  { search: /const monthsList = \['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'\];\r?\n/g, replace: '' }
]);

