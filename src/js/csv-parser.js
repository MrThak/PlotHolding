// SagaCraft CSV and JSON Parser Utilities

// Helper to escape values for CSV format
function escapeCSVValue(val) {
  if (val === null || val === undefined) {
    return '""';
  }
  let str = String(val);
  // If value contains quotes, commas, or newlines, we must wrap it in quotes and escape internal quotes
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

// Convert Array of Objects to CSV string
function convertToCSV(dataArray, headers, fields) {
  const csvRows = [];
  
  // Header row
  csvRows.push(headers.join(','));
  
  // Data rows
  for (const row of dataArray) {
    const values = fields.map(field => {
      let val = row[field];
      if (typeof val === 'object') {
        // Handle arrays or objects (like relationships or list of characters) by stringifying them
        val = JSON.stringify(val);
      }
      return escapeCSVValue(val);
    });
    csvRows.push(values.join(','));
  }
  
  return csvRows.join('\n');
}

// Robust CSV parser to handle quotes, escaped quotes, and newlines in cells
function parseCSVText(text) {
  const rows = [];
  let currentRow = [''];
  rows.push(currentRow);
  let insideQuotes = false;
  let prevChar = '';
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    
    if (char === '"') {
      if (insideQuotes && text[i + 1] === '"') {
        // Escaped quote "" -> add a single quote to value
        currentRow[currentRow.length - 1] += '"';
        i++; // skip next quote
      } else {
        // Toggle quote state
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      // New column
      currentRow.push('');
    } else if ((char === '\n' || char === '\r') && !insideQuotes) {
      if (char === '\r' && text[i + 1] === '\n') {
        i++; // Skip standard Windows CRLF second char
      }
      // New row (only if we have content or it's not the very end of file)
      if (i < text.length - 1) {
        currentRow = [''];
        rows.push(currentRow);
      }
    } else {
      // Regular character
      currentRow[currentRow.length - 1] += char;
    }
    
    prevChar = char;
  }
  
  // Filter out any trailing empty rows
  return rows.filter(row => row.length > 1 || (row.length === 1 && row[0].trim() !== ''));
}

// ----------------------------------------------------
// CHARACTERS EXPORT / IMPORT
// ----------------------------------------------------
function exportCharacters(characters) {
  const headers = ['id', 'name', 'role', 'desc', 'bio', 'traits', 'color', 'relationships'];
  const fields = ['id', 'name', 'role', 'desc', 'bio', 'traits', 'color', 'relationships'];
  return convertToCSV(characters, headers, fields);
}

function parseCharactersCSV(csvText) {
  const parsedRows = parseCSVText(csvText);
  if (parsedRows.length <= 1) return []; // Empty or only headers
  
  const headers = parsedRows[0].map(h => h.trim().toLowerCase());
  const charArray = [];
  
  for (let i = 1; i < parsedRows.length; i++) {
    const row = parsedRows[i];
    if (row.length < 2) continue; // Skip invalid rows
    
    const charObj = {};
    headers.forEach((header, index) => {
      let val = row[index] || '';
      if (header === 'relationships') {
        try {
          val = val ? JSON.parse(val) : [];
        } catch(e) {
          val = [];
        }
      }
      charObj[header] = val;
    });
    
    // Ensure vital fields
    if (!charObj.id) charObj.id = 'char_' + Date.now() + '_' + i;
    if (!charObj.name) charObj.name = 'ตัวละครที่นำเข้า';
    if (!charObj.role) charObj.role = 'Other';
    if (!charObj.color) charObj.color = '#6366f1';
    if (!charObj.relationships) charObj.relationships = [];
    
    charArray.push(charObj);
  }
  
  return charArray;
}

// ----------------------------------------------------
// WORLD SETTINGS EXPORT / IMPORT
// ----------------------------------------------------
function exportWorldSettings(worldSettings) {
  const headers = ['id', 'name', 'type', 'desc', 'tags'];
  const fields = ['id', 'name', 'type', 'desc', 'tags'];
  return convertToCSV(worldSettings, headers, fields);
}

function parseWorldCSV(csvText) {
  const parsedRows = parseCSVText(csvText);
  if (parsedRows.length <= 1) return [];
  
  const headers = parsedRows[0].map(h => h.trim().toLowerCase());
  const worldArray = [];
  
  for (let i = 1; i < parsedRows.length; i++) {
    const row = parsedRows[i];
    if (row.length < 2) continue;
    
    const worldObj = {};
    headers.forEach((header, index) => {
      worldObj[header] = row[index] || '';
    });
    
    if (!worldObj.id) worldObj.id = 'world_' + Date.now() + '_' + i;
    if (!worldObj.name) worldObj.name = 'สถานที่หรือหัวข้อโลกที่นำเข้า';
    if (!worldObj.type) worldObj.type = 'Location';
    
    worldArray.push(worldObj);
  }
  
  return worldArray;
}

// ----------------------------------------------------
// TIMELINE EVENTS EXPORT / IMPORT
// ----------------------------------------------------
function exportTimelineEvents(timelineEvents) {
  const headers = ['id', 'sequence', 'title', 'desc', 'impact', 'characters', 'locations'];
  const fields = ['id', 'sequence', 'title', 'desc', 'impact', 'characters', 'locations'];
  return convertToCSV(timelineEvents, headers, fields);
}

function parseTimelineCSV(csvText) {
  const parsedRows = parseCSVText(csvText);
  if (parsedRows.length <= 1) return [];
  
  const headers = parsedRows[0].map(h => h.trim().toLowerCase());
  const timelineArray = [];
  
  for (let i = 1; i < parsedRows.length; i++) {
    const row = parsedRows[i];
    if (row.length < 2) continue;
    
    const eventObj = {};
    headers.forEach((header, index) => {
      let val = row[index] || '';
      if (header === 'characters' || header === 'locations') {
        try {
          val = val ? JSON.parse(val) : [];
        } catch(e) {
          // Fallback: If it's comma separated strings, split them
          val = val ? val.split(',').map(item => item.trim()) : [];
        }
      }
      eventObj[header] = val;
    });
    
    if (!eventObj.id) eventObj.id = 'event_' + Date.now() + '_' + i;
    if (!eventObj.sequence) eventObj.sequence = 'ลำดับที่ ' + i;
    if (!eventObj.title) eventObj.title = 'เหตุการณ์ที่นำเข้า';
    if (!eventObj.impact) eventObj.impact = 'Normal';
    if (!eventObj.characters) eventObj.characters = [];
    if (!eventObj.locations) eventObj.locations = [];
    
    timelineArray.push(eventObj);
  }
  
  return timelineArray;
}
