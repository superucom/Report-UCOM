const XLSX = require('xlsx');
const fs = require('fs');

const wb = XLSX.readFile('เช็กส่งงาน.xlsx');

// Get ALL formulas from ส่งงาน Report and Active Report
const sendReport = wb.Sheets['ส่งงาน Report'];
const activeReport = wb.Sheets['Active Report'];
const memberSheet = wb.Sheets['Member'];

// Full ส่งงาน Report data
console.log('=== ส่งงาน Report ALL FORMULAS ===');
const sendCells = Object.keys(sendReport).filter(k => !k.startsWith('!'));
for (const cellAddr of sendCells) {
  const cell = sendReport[cellAddr];
  if (cell.f) {
    console.log(`${cellAddr}: FORMULA=${cell.f} | VALUE=${cell.v}`);
  }
}

// Full Active Report data
console.log('\n=== Active Report ALL FORMULAS ===');
const activeCells = Object.keys(activeReport).filter(k => !k.startsWith('!'));
for (const cellAddr of activeCells) {
  const cell = activeReport[cellAddr];
  if (cell.f) {
    console.log(`${cellAddr}: FORMULA=${cell.f} | VALUE=${cell.v}`);
  }
}

// Full data display
console.log('\n=== ส่งงาน Report FULL DATA (all rows) ===');
const sendData = XLSX.utils.sheet_to_json(sendReport, { header: 1, defval: '' });
for (let i = 0; i < sendData.length; i++) {
  const row = sendData[i];
  if (row.some(v => v !== '')) {
    console.log(`Row ${i+1}:`, JSON.stringify(row));
  }
}

console.log('\n=== Active Report FULL DATA (all rows) ===');
const activeData = XLSX.utils.sheet_to_json(activeReport, { header: 1, defval: '' });
for (let i = 0; i < activeData.length; i++) {
  const row = activeData[i];
  if (row.some(v => v !== '')) {
    console.log(`Row ${i+1}:`, JSON.stringify(row));
  }
}
