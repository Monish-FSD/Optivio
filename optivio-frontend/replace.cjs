const fs = require('fs');
const path = require('path');

const dir = 'd:/Complete Set/Final Year Project/Optivio/src';

const replacements = {
  // Theme Backgrounds
  '#05070f': '#0b1120', // bg-primary
  '#0b0f1e': '#0f172a', // bg-secondary
  '#0f1628': '#1e293b', // bg-card
  '#141c35': '#334155', // bg-card-hover

  // Accents
  '#6366f1': '#3b82f6', // primary -> blue-500
  '99, 102, 241': '59, 130, 246', // rgb for primary
  '99,102,241': '59,130,246', // rgb
  
  '#8b5cf6': '#60a5fa', // secondary -> blue-400
  '139, 92, 246': '96, 165, 250',
  '139,92,246': '96,165,250',
  
  '#06b6d4': '#0ea5e9', // cyan -> sky-500
  '6, 182, 212': '14, 165, 233',
  '6,182,212': '14,165,233',

  '#10b981': '#0d9488', // green -> teal-600 (cool green)
  '16, 185, 129': '13, 148, 136',
  '16,185,129': '13,148,136',

  '#f59e0b': '#64748b', // orange -> slate-500 (neutral)
  '245, 158, 11': '100, 116, 139',
  '245,158,11': '100,116,139',

  '#ef4444': '#334155', // red/danger -> slate-700
  '239, 68, 68': '51, 65, 85',
  '239,68,68': '51,65,85',

  '#ec4899': '#94a3b8', // pink -> slate-400
  '236, 72, 153': '148, 163, 184',
  '236,72,153': '148,163,184',
  
  '#3b82f6': '#bae6fd', // accent-blue override -> sky-200
  '59, 130, 246': '186, 230, 253',
};

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      results.push(file);
    }
  });
  return results;
}

const files = walk(dir);
files.forEach(file => {
  if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.css')) {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    
    // We must do a specific order, but object keys are not ordered predictably.
    // Instead of simple replace, let's just do it sequentially.
    // Notice that #3b82f6 is already in the values of the first replacement. 
    // We have to be careful not to double replace.
    // We can use a regex replacement with a function!
    // But since it's just raw strings, let's map them carefully.
    
    // Convert replacements to an array of [search, replace]
    const map = [
      ['#05070f', '#0b1120'],
      ['#0b0f1e', '#0f172a'],
      ['#0f1628', '#1e293b'],
      ['#141c35', '#334155'],
      
      // We process the 3b82f6 first before #6366f1 gets changed TO it!
      ['#3b82f6', '#bae6fd'],
      ['59, 130, 246', '186, 230, 253'],
      
      ['#6366f1', '#3b82f6'],
      ['99, 102, 241', '59, 130, 246'],
      ['99,102,241', '59,130,246'],
      
      ['#8b5cf6', '#60a5fa'],
      ['139, 92, 246', '96, 165, 250'],
      ['139,92,246', '96,165,250'],
      
      ['#06b6d4', '#0ea5e9'],
      ['6, 182, 212', '14, 165, 233'],
      ['6,182,212', '14,165,233'],
      
      ['#10b981', '#0d9488'],
      ['16, 185, 129', '13, 148, 136'],
      ['16,185,129', '13,148,136'],
      
      ['rgba(245, 158, 11,', 'rgba(100, 116, 139,'],
      ['rgba(245,158,11,', 'rgba(100,116,139,'],
      ['#f59e0b', '#64748b'],
      
      ['rgba(239, 68, 68,', 'rgba(51, 65, 85,'],
      ['rgba(239,68,68,', 'rgba(51,65,85,'],
      ['#ef4444', '#334155'],
      
      ['rgba(236, 72, 153,', 'rgba(148, 163, 184,'],
      ['rgba(236,72,153,', 'rgba(148,163,184,'],
      ['#ec4899', '#94a3b8']
    ];
    
    map.forEach(([search, replace]) => {
      // replaceAll equivalent
      content = content.split(search).join(replace);
    });
    
    if (content !== original) {
      fs.writeFileSync(file, content, 'utf8');
      console.log('Updated: ' + file);
    }
  }
});
