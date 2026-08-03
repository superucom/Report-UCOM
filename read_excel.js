const XLSX = require('xlsx');
const fs = require('fs');

const wb = XLSX.readFile('เช็กส่งงาน.xlsx');
console.log('Sheet names:', JSON.stringify(wb.SheetNames));

// Read each sheet
for (const sheetName of wb.SheetNames) {
  const ws = wb.Sheets[sheetName];
  console.log('\n=== Sheet:', sheetName, '===');
  
  // Get the range
  const range = ws['!ref'];
  console.log('Range:', range);
  
  // Get all cells with formulas
  const cells = Object.keys(ws).filter(k => !k.startsWith('!'));
  let formulaCells = [];
  let dataCells = [];
  
  for (const cellAddr of cells) {
    const cell = ws[cellAddr];
    if (cell.f) {
      formulaCells.push({ addr: cellAddr, formula: cell.f, value: cell.v });
    } else if (cell.v !== undefined) {
      dataCells.push({ addr: cellAddr, type: cell.t, value: cell.v });
    }
  }
  
  console.log(`Formula cells (${formulaCells.length}):`, JSON.stringify(formulaCells.slice(0, 50)));
  
  // Also get the data as array of arrays
  const data = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
  console.log('First 30 rows:', JSON.stringify(data.slice(0, 30)));
}
