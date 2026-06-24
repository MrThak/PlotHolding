// PlotHolding UI Controller and Main Execution (Multi-Project Edition with Lock)

// Active tab indicator
let activeTab = 'stories'; // Default tab to let user choose/see their stories on launch
let worldSubtab = 'all';
let focusedRelationCharId = null;
let isStorySelected = false; // Tracks if a story has been activated
let activeDbPreviewTab = 'characters'; // Current active database preview tab
let activeSpreadsheetTab = 'characters'; // Current active spreadsheet tab
let spreadsheetSortCol = null;      // Column key being sorted
let spreadsheetSortDir = 'asc';     // 'asc' or 'desc'

// Global reference lists for selectors
let allCharacters = [];
let allWorldSettings = [];

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
  // Initialize state
  initAppState();
  
  // Refresh UI data
  refreshCachedData();
  
  // Explicitly lock navigation on launch since we start on 'stories' tab
  lockNavigation();
  
  // Setup default active states in sidebar DOM
  setupDefaultActiveNav();

  renderAll();

  // Tab switching setup
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tabId = item.getAttribute('data-tab');
      
      // If clicking 'Stories' tab, go back to stories list and lock other tabs
      if (tabId === 'stories') {
        lockNavigation();
      }
      
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      switchTab(tabId);
    });
  });

  // World Building Sub-tab switching
  const subtabs = document.querySelectorAll('.world-subtab');
  subtabs.forEach(subtab => {
    subtab.addEventListener('click', () => {
      subtabs.forEach(s => s.classList.remove('active'));
      subtab.classList.add('active');
      worldSubtab = subtab.getAttribute('data-world-type');
      renderWorldSettings();
    });
  });

  // Search input events
  document.getElementById('char-search').addEventListener('input', renderCharacters);
  document.getElementById('char-filter-role').addEventListener('change', renderCharacters);
  document.getElementById('world-search').addEventListener('input', renderWorldSettings);
  document.getElementById('timeline-search').addEventListener('input', renderTimeline);

  // Edit project info listeners (save on blur/unfocus)
  const projTitle = document.getElementById('proj-title');
  const projDesc = document.getElementById('proj-desc');

  projTitle.addEventListener('blur', () => {
    const activeProj = getActiveProject();
    if (activeProj) {
      updateProjectDetails(activeProj.id, projTitle.textContent.trim(), projDesc.textContent.trim());
    }
  });
  projDesc.addEventListener('blur', () => {
    const activeProj = getActiveProject();
    if (activeProj) {
      updateProjectDetails(activeProj.id, projTitle.textContent.trim(), projDesc.textContent.trim());
    }
  });

  // Modals Forms Submission
  document.getElementById('form-project').addEventListener('submit', handleProjectSubmit);
  document.getElementById('form-character').addEventListener('submit', handleCharacterSubmit);
  document.getElementById('form-world').addEventListener('submit', handleWorldSubmit);
  document.getElementById('form-timeline').addEventListener('submit', handleTimelineSubmit);
  document.getElementById('form-season').addEventListener('submit', handleSeasonSubmit);
  document.getElementById('form-episode').addEventListener('submit', handleEpisodeSubmit);

  // Relationship edit field adder
  document.getElementById('btn-add-relation-field').addEventListener('click', () => {
    addRelationInputRow(null, '', document.getElementById('char-edit-id').value);
  });

  // Relationship reset filter button
  document.getElementById('btn-reset-relation-filter').addEventListener('click', () => {
    focusedRelationCharId = null;
    document.getElementById('btn-reset-relation-filter').style.display = 'none';
    
    const selectorItems = document.querySelectorAll('.rel-char-item');
    selectorItems.forEach(item => item.classList.remove('active'));
    
    renderRelations();
  });

  // Storage and Backup Events
  document.getElementById('btn-export-json').addEventListener('click', exportActiveProjectJSON);
  document.getElementById('import-json-file').addEventListener('change', importProjectJSON);
  
  document.getElementById('btn-export-csv-chars').addEventListener('click', () => downloadCSV(exportCharacters(getActiveProject().characters), 'characters.csv'));
  document.getElementById('btn-export-csv-world').addEventListener('click', () => downloadCSV(exportWorldSettings(getActiveProject().worldSettings), 'world_settings.csv'));
  document.getElementById('btn-export-csv-timeline').addEventListener('click', () => downloadCSV(exportTimelineEvents(getActiveProject().timelineEvents), 'timeline_events.csv'));

  document.getElementById('import-csv-chars').addEventListener('change', (e) => importCSV(e, 'characters'));
  document.getElementById('import-csv-world').addEventListener('change', (e) => importCSV(e, 'world'));
  document.getElementById('import-csv-timeline').addEventListener('change', (e) => importCSV(e, 'timeline'));

  document.getElementById('btn-wipe-data').addEventListener('click', handleWipeData);

  // Database Preview Tab Switching
  const dbTabs = document.querySelectorAll('.db-tab');
  dbTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      dbTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeDbPreviewTab = tab.getAttribute('data-db-type');
      renderDatabasePreview();
    });
  });

  // Spreadsheet Sub-tab Switching
  const ssTabs = document.querySelectorAll('.ss-tab');
  ssTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      ssTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeSpreadsheetTab = tab.getAttribute('data-ss-type');
      spreadsheetSortCol = null;
      spreadsheetSortDir = 'asc';
      document.getElementById('ss-search-input').value = '';
      renderSpreadsheet();
    });
  });
});

// Helper to lock all navigation tabs (hide them) and show Stories tab
function lockNavigation() {
  isStorySelected = false;
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    const tabId = item.getAttribute('data-tab');
    if (tabId && tabId !== 'stories') {
      item.classList.add('nav-hidden');
      item.classList.add('nav-locked');
      item.setAttribute('disabled', 'true');
    }
  });
  // Show stories tab
  const storiesTab = document.getElementById('nav-stories-tab');
  if (storiesTab) {
    storiesTab.classList.remove('nav-hidden');
  }
  // Hide sidebar back button
  const backBtn = document.getElementById('sidebar-back-btn');
  if (backBtn) {
    backBtn.classList.add('nav-hidden');
  }
}

// Helper to unlock all navigation tabs (show them) and hide Stories tab
function unlockNavigation() {
  isStorySelected = true;
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    const tabId = item.getAttribute('data-tab');
    if (tabId && tabId !== 'stories') {
      item.classList.remove('nav-hidden');
      item.classList.remove('nav-locked');
      item.removeAttribute('disabled');
    }
  });
  // Hide stories tab
  const storiesTab = document.getElementById('nav-stories-tab');
  if (storiesTab) {
    storiesTab.classList.add('nav-hidden');
  }
  // Show sidebar back button
  const backBtn = document.getElementById('sidebar-back-btn');
  if (backBtn) {
    backBtn.classList.remove('nav-hidden');
  }
}

// Global function to go back to stories list and lock navigation
function goBackToStories() {
  lockNavigation();
  
  // Set active state on the stories tab in the sidebar
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(n => {
    if (n.getAttribute('data-tab') === 'stories') {
      n.classList.add('active');
    } else {
      n.classList.remove('active');
    }
  });
  
  switchTab('stories');
}
window.goBackToStories = goBackToStories;


// Setup sidebar navigation default active states matching activeTab variable
function setupDefaultActiveNav() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    if (item.getAttribute('data-tab') === activeTab) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
  
  const tabContents = document.querySelectorAll('.tab-content');
  tabContents.forEach(content => {
    if (content.id === `tab-${activeTab}`) {
      content.classList.add('active');
    } else {
      content.classList.remove('active');
    }
  });
}

// Refresh local cache lists for the active project
function refreshCachedData() {
  const activeProj = getActiveProject();
  if (activeProj && isStorySelected) {
    allCharacters = activeProj.characters || [];
    allWorldSettings = activeProj.worldSettings || [];
  } else {
    allCharacters = [];
    allWorldSettings = [];
  }
}

// Switching tab panel display
function switchTab(tabId) {
  activeTab = tabId;
  const tabContents = document.querySelectorAll('.tab-content');
  tabContents.forEach(content => {
    content.classList.remove('active');
  });
  
  const targetTab = document.getElementById(`tab-${tabId}`);
  if (targetTab) {
    targetTab.classList.add('active');
  }

  renderAll();
}

// ----------------------------------------------------
// GENERAL RENDER TRIGGERS
// ----------------------------------------------------
function renderAll() {
  const activeProj = getActiveProject();
  
  if (activeTab === 'stories') {
    renderStories();
    return;
  }
  
  if (!activeProj) {
    goBackToStories();
    return;
  }

  refreshCachedData();
  
  // Active Project info titles (Dashboard)
  document.getElementById('proj-title').textContent = activeProj.title;
  document.getElementById('proj-desc').textContent = activeProj.description;
  
  // Dashboard counters
  document.getElementById('stat-char-count').textContent = allCharacters.length;
  document.getElementById('stat-loc-count').textContent = allWorldSettings.filter(w => w.type === 'Location').length;
  document.getElementById('stat-fact-count').textContent = allWorldSettings.filter(w => w.type === 'Faction').length;
  document.getElementById('stat-event-count').textContent = (activeProj.timelineEvents || []).length;

  switch (activeTab) {
    case 'stories':
      renderStories();
      break;
    case 'dashboard':
      renderDashboard();
      break;
    case 'characters':
      renderCharacters();
      break;
    case 'world':
      renderWorldSettings();
      break;
    case 'timeline':
      renderTimeline();
      break;
    case 'relations':
      renderRelations();
      break;
    case 'story':
      renderStory();
      break;
    case 'storage':
      renderDatabasePreview();
      break;
    case 'spreadsheet':
      renderSpreadsheet();
      break;
  }
}

// ----------------------------------------------------
// STORIES (PROJECTS) VIEW RENDER
// ----------------------------------------------------
function renderStories() {
  const container = document.getElementById('stories-container');
  container.innerHTML = '';
  
  const projects = appState.projects || [];
  
  projects.forEach(p => {
    const card = document.createElement('div');
    const isActive = p.id === appState.activeProjectId && isStorySelected;
    card.className = `story-card card-panel ${isActive ? 'active' : ''}`;
    
    const charsCount = p.characters ? p.characters.length : 0;
    const worldsCount = p.worldSettings ? p.worldSettings.length : 0;
    const eventsCount = p.timelineEvents ? p.timelineEvents.length : 0;
    
    card.innerHTML = `
      ${isActive ? '<span class="story-card-badge">กำลังเปิดใช้งาน</span>' : ''}
      <h3>${p.title}</h3>
      <p class="story-card-desc">${p.description || 'ไม่มีคำอธิบายหรือเรื่องย่อบันทึกไว้'}</p>
      
      <div class="story-stats-row">
        <div>
          <div class="story-stat-val">${charsCount}</div>
          <div class="story-stat-lbl">ตัวละคร</div>
        </div>
        <div>
          <div class="story-stat-val">${worldsCount}</div>
          <div class="story-stat-lbl">ข้อมูลโลก</div>
        </div>
        <div>
          <div class="story-stat-val">${eventsCount}</div>
          <div class="story-stat-lbl">เหตุการณ์</div>
        </div>
      </div>
      
      <div class="story-card-actions">
        <button class="btn btn-primary" onclick="handleSwitchProject('${p.id}')">
          ${isActive ? 'เข้าสู่แดชบอร์ดเรื่องนี้' : 'เปิดใช้งานพล็อตนี้'}
        </button>
        <button class="btn btn-outline" onclick="openProjectEdit('${p.id}')">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><use href="#icon-edit"/></svg>
          แก้ไข
        </button>
        <button class="btn btn-outline text-danger delete" onclick="handleDeleteProject('${p.id}')">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;color:var(--danger-color);"><use href="#icon-trash"/></svg>
          ลบ
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

function handleSwitchProject(id) {
  switchProject(id);
  focusedRelationCharId = null;
  document.getElementById('btn-reset-relation-filter').style.display = 'none';
  
  // Unlock navigation tabs since project is now selected
  unlockNavigation();
  
  // Update sidebar classes to show Dashboard is now active
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(n => {
    if (n.getAttribute('data-tab') === 'dashboard') {
      n.classList.add('active');
    } else {
      n.classList.remove('active');
    }
  });

  switchTab('dashboard'); // Jump straight to Dashboard
}

function openProjectEdit(id) {
  openModal('modal-project', id);
}

function handleDeleteProject(id) {
  const project = appState.projects.find(p => p.id === id);
  if (confirm(`⚠️ ยืนยันการลบเรื่อง "${project ? project.title : 'นี้'}"?\nข้อมูล ตัวละคร แผนภาพความสัมพันธ์ และไทม์ไลน์ทั้งหมดของเรื่องนี้จะถูกลบออกถาวร!`)) {
    const isDeletingActive = (appState.activeProjectId === id);
    deleteProject(id);
    if (isDeletingActive) {
      goBackToStories();
    } else {
      renderAll();
    }
  }
}

// ----------------------------------------------------
// DASHBOARD VIEW RENDER
// ----------------------------------------------------
function renderDashboard() {
  const container = document.getElementById('recent-events');
  container.innerHTML = '';
  
  const activeProj = getActiveProject();
  const events = activeProj ? (activeProj.timelineEvents || []) : [];
  if (events.length === 0) {
    container.innerHTML = '<p class="empty-msg">ยังไม่มีข้อมูลเหตุการณ์ไทม์ไลน์</p>';
    return;
  }

  const sorted = [...events].slice(-3).reverse();
  
  sorted.forEach(ev => {
    const item = document.createElement('div');
    item.className = 'recent-item';
    
    let impactTag = '';
    if (ev.impact === 'Major') impactTag = '<span class="timeline-impact-lbl imp-lbl-major">Major</span>';
    else if (ev.impact === 'Climax') impactTag = '<span class="timeline-impact-lbl imp-lbl-climax">Climax</span>';

    item.innerHTML = `
      <span class="recent-seq">${ev.sequence || 'ไม่มีลำดับ'}</span>
      <div class="recent-details">
        <h4>${ev.title} ${impactTag}</h4>
        <p>${ev.desc ? ev.desc.substring(0, 100) + (ev.desc.length > 100 ? '...' : '') : 'ไม่มีคำอธิบาย'}</p>
      </div>
    `;
    container.appendChild(item);
  });
}

// ----------------------------------------------------
// CHARACTERS VIEW RENDER
// ----------------------------------------------------
function renderCharacters() {
  const container = document.getElementById('characters-container');
  container.innerHTML = '';
  
  const searchVal = document.getElementById('char-search').value.toLowerCase();
  const roleFilter = document.getElementById('char-filter-role').value;
  
  const filtered = allCharacters.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchVal) || c.desc.toLowerCase().includes(searchVal);
    const matchesRole = roleFilter === 'all' || c.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (filtered.length === 0) {
    container.innerHTML = '<p class="empty-msg" style="grid-column: 1/-1;">ไม่พบตัวละครที่ตรงตามเงื่อนไขค้นหา</p>';
    return;
  }

  filtered.forEach(c => {
    const card = document.createElement('div');
    card.className = 'char-card';
    
    const initials = c.name ? c.name.substring(0, 2).toUpperCase() : '??';
    
    let roleThai = 'อื่นๆ';
    if (c.role === 'Protagonist') roleThai = 'ตัวเอก (Protagonist)';
    else if (c.role === 'Antagonist') roleThai = 'ตัวร้าย (Antagonist)';
    else if (c.role === 'Deuteragonist') roleThai = 'ตัวเอกรอง';
    else if (c.role === 'Supporting') roleThai = 'ตัวละครสนับสนุน';

    const badgeClass = `badge-${c.role.toLowerCase()}`;
    const traitsHtml = c.traits ? c.traits.split(',').map(t => `<span class="trait-tag">${t.trim()}</span>`).join('') : '';

    // Build color palette strip (5 colors)
    const palette = c.colorPalette || [c.color || '#6366f1', '#818cf8', '#c7d2fe', '#1e1b4b', '#f1f5f9'];
    const paletteHtml = palette.map(col => `<span class="palette-strip-dot" style="background:${col};"></span>`).join('');

    // Avatar: show image if available, else show initials
    const avatarHtml = c.image
      ? `<img class="char-avatar char-avatar-img" src="${c.image}" alt="${c.name}" style="background-color:${c.color || '#6366f1'};">`
      : `<div class="char-avatar" style="background-color: ${c.color || '#6366f1'}; background-image: linear-gradient(135deg, ${c.color || '#6366f1'}, ${palette[1] || '#818cf8'});">${initials}</div>`;

    // Artworks preview strip (up to 3 thumbnails)
    const artworks = c.artworks || [];
    const artworksHtml = artworks.length > 0 ? `
      <div class="char-artworks-strip">
        ${artworks.slice(0, 3).map(url => `<img src="${url}" alt="artwork" class="artwork-thumb" onerror="this.style.display='none'">`).join('')}
        ${artworks.length > 3 ? `<span class="artwork-more">+${artworks.length - 3}</span>` : ''}
      </div>
    ` : '';

    card.innerHTML = `
      <div class="char-header">
        ${avatarHtml}
        <div class="char-meta">
          <h3>${c.name}</h3>
          <span class="char-badge ${badgeClass}">${roleThai}</span>
        </div>
      </div>
      <div class="char-palette-strip" title="Color Palette">${paletteHtml}</div>
      <p class="char-desc" title="${c.desc}">${c.desc || 'ไม่มีรายละเอียดสรุป'}</p>
      ${artworksHtml}
      <div class="char-traits-row">
        ${traitsHtml}
      </div>
      <div class="char-actions">
        <button class="action-btn" onclick="openCharacterEdit('${c.id}')" title="แก้ไขตัวละคร">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-edit"/></svg>
        </button>
        <button class="action-btn delete" onclick="deleteCharacterItem('${c.id}')" title="ลบตัวละคร">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-trash"/></svg>
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}


function openCharacterEdit(id) {
  openModal('modal-character', id);
}

function deleteCharacterItem(id) {
  const char = allCharacters.find(c => c.id === id);
  if (confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบตัวละคร "${char ? char.name : 'นี้'}"?\n(การลบจะเป็นผลถาวรและลบประวัติความสัมพันธ์ด้วย)`)) {
    deleteCharacter(id);
    renderAll();
  }
}

// ----------------------------------------------------
// WORLD SETTINGS VIEW RENDER
// ----------------------------------------------------
function renderWorldSettings() {
  const tbody = document.getElementById('world-table-body');
  tbody.innerHTML = '';
  
  const searchVal = document.getElementById('world-search').value.toLowerCase();
  
  const filtered = allWorldSettings.filter(w => {
    const matchesSearch = w.name.toLowerCase().includes(searchVal) || w.desc.toLowerCase().includes(searchVal);
    const matchesSubtab = worldSubtab === 'all' || w.type === worldSubtab;
    return matchesSearch && matchesSubtab;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-msg">ไม่พบข้อมูลตามคำค้นหา</td></tr>';
    return;
  }

  filtered.forEach(w => {
    const tr = document.createElement('tr');
    
    let typeThai = 'สถานที่';
    if (w.type === 'Faction') typeThai = 'กลุ่ม/องค์กร';
    else if (w.type === 'Rules') typeThai = 'กฎ/ระบบเวทมนตร์';
    else if (w.type === 'History') typeThai = 'ประวัติศาสตร์/Lore';

    const tagsHtml = w.tags ? w.tags.split(',').map(t => `<span class="trait-tag" style="margin-right: 4px; display:inline-block;">${t.trim()}</span>`).join('') : '-';

    tr.innerHTML = `
      <td><strong>${w.name}</strong></td>
      <td><span class="world-type-badge">${typeThai}</span></td>
      <td style="white-space: pre-line;">${w.desc || 'ไม่มีรายละเอียด'}</td>
      <td>${tagsHtml}</td>
      <td style="text-align: center;">
        <div style="display: flex; justify-content: center; gap: 8px;">
          <button class="action-btn" onclick="openWorldEdit('${w.id}')" title="แก้ไขข้อมูล">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-edit"/></svg>
          </button>
          <button class="action-btn delete" onclick="deleteWorldItem('${w.id}')" title="ลบข้อมูล">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-trash"/></svg>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function openWorldEdit(id) {
  openModal('modal-world', id);
}

function deleteWorldItem(id) {
  const setting = allWorldSettings.find(w => w.id === id);
  if (confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลตั้งค่าโลก "${setting ? setting.name : 'นี้'}"?`)) {
    deleteWorldSetting(id);
    renderAll();
  }
}

// ----------------------------------------------------
// TIMELINE VIEW RENDER
// ----------------------------------------------------
function renderTimeline() {
  const container = document.getElementById('timeline-container');
  container.innerHTML = '';
  
  const searchVal = document.getElementById('timeline-search').value.toLowerCase();
  
  const activeProj = getActiveProject();
  const events = activeProj ? (activeProj.timelineEvents || []) : [];
  
  const filtered = events.filter(e => {
    const charNames = (e.characters || []).map(cid => {
      const c = allCharacters.find(ch => ch.id === cid);
      return c ? c.name.toLowerCase() : '';
    }).join(' ');

    const locNames = (e.locations || []).map(lid => {
      const l = allWorldSettings.find(ws => ws.id === lid);
      return l ? l.name.toLowerCase() : '';
    }).join(' ');

    const matchesSearch = e.title.toLowerCase().includes(searchVal) || 
                          e.desc.toLowerCase().includes(searchVal) || 
                          e.sequence.toLowerCase().includes(searchVal) ||
                          charNames.includes(searchVal) ||
                          locNames.includes(searchVal);
    return matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = '<p class="empty-msg">ไม่พบเหตุการณ์บนไทม์ไลน์ตามเงื่อนไขค้นหา</p>';
    return;
  }

  filtered.forEach(ev => {
    const node = document.createElement('div');
    const impactClass = ev.impact ? `impact-${ev.impact.toLowerCase()}` : '';
    node.className = `timeline-event-node ${impactClass}`;
    
    let impactTag = '';
    if (ev.impact === 'Major') impactTag = '<span class="timeline-impact-lbl imp-lbl-major">Major</span>';
    else if (ev.impact === 'Climax') impactTag = '<span class="timeline-impact-lbl imp-lbl-climax">Climax</span>';

    const charTags = (ev.characters || []).map(cid => {
      const char = allCharacters.find(c => c.id === cid);
      if (!char) return null;
      return `<span class="ref-item-tag" style="border-color: ${char.color || '#fff'}33; background-color: ${char.color || '#fff'}15;">${char.name}</span>`;
    }).filter(tag => tag !== null).join('');

    const locTags = (ev.locations || []).map(lid => {
      const loc = allWorldSettings.find(w => w.id === lid);
      if (!loc) return null;
      return `<span class="ref-item-tag">${loc.name}</span>`;
    }).filter(tag => tag !== null).join('');

    node.innerHTML = `
      <div class="timeline-marker"></div>
      <div class="timeline-header-meta">
        <span class="timeline-seq">${ev.sequence || 'ไม่มีลำดับเวลา'}</span>
        ${impactTag}
      </div>
      <div class="timeline-box">
        <h3>${ev.title}</h3>
        <p style="white-space: pre-line;">${ev.desc || 'ไม่มีรายละเอียดเหตุการณ์'}</p>
        
        <div class="timeline-references">
          ${charTags ? `
            <div class="ref-row">
              <span class="ref-lbl">ตัวละครหลัก:</span>
              <div class="ref-items">${charTags}</div>
            </div>
          ` : ''}
          ${locTags ? `
            <div class="ref-row">
              <span class="ref-lbl">สถานที่:</span>
              <div class="ref-items">${locTags}</div>
            </div>
          ` : ''}
        </div>

        <div class="timeline-actions">
          <button class="action-btn" onclick="openTimelineEdit('${ev.id}')" title="แก้ไขเหตุการณ์">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-edit"/></svg>
          </button>
          <button class="action-btn delete" onclick="deleteTimelineItem('${ev.id}')" title="ลบเหตุการณ์">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-trash"/></svg>
          </button>
        </div>
      </div>
    `;
    container.appendChild(node);
  });
}

function openTimelineEdit(id) {
  openModal('modal-timeline', id);
}

function deleteTimelineItem(id) {
  const activeProj = getActiveProject();
  const ev = activeProj ? activeProj.timelineEvents.find(e => e.id === id) : null;
  if (confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบเหตุการณ์ "${ev ? ev.title : 'นี้'}" จากเส้นเวลา?`)) {
    deleteTimelineEvent(id);
    renderAll();
  }
}

// ----------------------------------------------------
// RELATIONSHIPS TAB RENDER
// ----------------------------------------------------
function renderRelations() {
  const charListContainer = document.getElementById('relations-char-selector');
  charListContainer.innerHTML = '';
  
  if (allCharacters.length === 0) {
    charListContainer.innerHTML = '<p class="empty-msg">สร้างตัวละครก่อนเพื่อระบุความสัมพันธ์</p>';
    document.getElementById('relations-list-container').innerHTML = '<p class="empty-msg">ยังไม่มีข้อมูลตัวละคร</p>';
    return;
  }

  allCharacters.forEach(c => {
    const btn = document.createElement('button');
    btn.className = `rel-char-item ${focusedRelationCharId === c.id ? 'active' : ''}`;
    btn.innerHTML = `
      <span class="rel-char-dot" style="background-color: ${c.color || '#fff'}"></span>
      <span class="rel-char-name">${c.name}</span>
    `;
    btn.addEventListener('click', () => {
      focusedRelationCharId = c.id;
      document.getElementById('btn-reset-relation-filter').style.display = 'block';
      
      const selectorItems = document.querySelectorAll('.rel-char-item');
      selectorItems.forEach(item => item.classList.remove('active'));
      btn.classList.add('active');
      
      renderRelations();
    });
    charListContainer.appendChild(btn);
  });

  const cardsContainer = document.getElementById('relations-list-container');
  cardsContainer.innerHTML = '';
  
  const titleHeader = document.getElementById('relation-focused-name');
  if (focusedRelationCharId) {
    const fc = allCharacters.find(ch => ch.id === focusedRelationCharId);
    titleHeader.textContent = `ความสัมพันธ์ของ: ${fc ? fc.name : ''}`;
  } else {
    titleHeader.textContent = 'ความสัมพันธ์ทั้งหมด';
  }

  let hasRelations = false;

  allCharacters.forEach(c => {
    if (c.relationships && c.relationships.length > 0) {
      c.relationships.forEach(rel => {
        const targetChar = allCharacters.find(tc => tc.id === rel.targetId);
        if (!targetChar) return;

        if (focusedRelationCharId) {
          if (c.id !== focusedRelationCharId && rel.targetId !== focusedRelationCharId) {
            return;
          }
        }

        hasRelations = true;
        const card = document.createElement('div');
        card.className = 'relation-card';
        card.innerHTML = `
          <div class="rel-card-header">
            <div>
              <strong style="color: ${c.color}">${c.name}</strong>
              <span style="color: var(--text-muted); font-size:11px; margin: 0 4px;">&rarr;</span>
              <strong style="color: ${targetChar.color}">${targetChar.name}</strong>
            </div>
            <span class="rel-type-txt">${rel.type}</span>
          </div>
          <p class="rel-card-desc">${rel.desc || 'ไม่มีรายละเอียดอธิบายความสัมพันธ์'}</p>
        `;
        cardsContainer.appendChild(card);
      });
    }
  });

  if (!hasRelations) {
    cardsContainer.innerHTML = '<p class="empty-msg" style="grid-column: 1/-1;">ไม่มีความสัมพันธ์ที่ต้องแสดงตามตัวเลือกนี้</p>';
  }
}

// ----------------------------------------------------
// STORY (SEASON & EPISODE) RENDER
// ----------------------------------------------------
function renderStory() {
  const container = document.getElementById('story-container');
  if (!container) return;
  container.innerHTML = '';

  const activeProj = getActiveProject();
  if (!activeProj) return;

  // Ensure seasons exist
  const seasons = activeProj.seasons || [];

  if (seasons.length === 0) {
    container.innerHTML = '<p class="empty-msg">ยังไม่มีข้อมูลเนื้อเรื่อง (Season/Act) <br>คลิก "เพิ่ม Season/Act ใหม่" เพื่อเริ่มต้นแบ่งพล็อต</p>';
    return;
  }

  seasons.forEach((season, index) => {
    const seasonCard = document.createElement('div');
    seasonCard.className = 'season-card card-panel';
    seasonCard.style.marginBottom = '20px';

    const seasonHeader = document.createElement('div');
    seasonHeader.className = 'season-header';
    seasonHeader.style.display = 'flex';
    seasonHeader.style.justifyContent = 'space-between';
    seasonHeader.style.alignItems = 'flex-start';
    seasonHeader.style.borderBottom = '1px solid var(--border-color)';
    seasonHeader.style.paddingBottom = '12px';
    seasonHeader.style.marginBottom = '16px';

    const titleArea = document.createElement('div');
    titleArea.innerHTML = `
      <h3 style="margin:0; font-size: 1.25rem; font-family: var(--font-title); color: var(--primary-color);">
        ${season.title}
      </h3>
      ${season.note ? `<p style="margin: 6px 0 0; font-size: 0.9rem; color: var(--text-muted);">${season.note}</p>` : ''}
      ${season.events && season.events.length > 0 ? `<div style="margin-top: 12px;"><h5 style="margin:0 0 6px 0; font-size: 0.85rem; color: var(--text-light);">เหตุการณ์สำคัญ:</h5><ul style="margin: 0; padding-left: 20px; font-size: 0.85rem; color: var(--text-color);">${season.events.map(ev => `<li>${ev}</li>`).join('')}</ul></div>` : ''}
    `;

    const actionArea = document.createElement('div');
    actionArea.style.display = 'flex';
    actionArea.style.gap = '8px';
    actionArea.innerHTML = `
      <button class="btn btn-sm btn-outline" onclick="openEpisodeModal('${season.id}')">
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><use href="#icon-plus"/></svg>
        เพิ่มตอน
      </button>
      <button class="btn btn-sm btn-outline" onclick="openSeasonModal('${season.id}')">
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><use href="#icon-edit"/></svg>
        แก้ไข
      </button>
      <button class="btn btn-sm btn-outline text-danger delete" onclick="handleDeleteSeason('${season.id}')">
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;color:var(--danger-color);"><use href="#icon-trash"/></svg>
        ลบ
      </button>
    `;

    seasonHeader.appendChild(titleArea);
    seasonHeader.appendChild(actionArea);
    seasonCard.appendChild(seasonHeader);

    const episodesGrid = document.createElement('div');
    episodesGrid.className = 'episodes-grid';
    episodesGrid.style.display = 'grid';
    episodesGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(280px, 1fr))';
    episodesGrid.style.gap = '16px';

    const episodes = season.episodes || [];
    if (episodes.length === 0) {
      episodesGrid.innerHTML = '<p class="empty-msg" style="grid-column: 1/-1; text-align: left; margin: 0; padding: 12px; font-size: 0.9rem;">ยังไม่มีตอนใน Season นี้</p>';
    } else {
      episodes.forEach(ep => {
        const epCard = document.createElement('div');
        epCard.className = 'episode-card';
        epCard.style.backgroundColor = 'var(--bg-lighter)';
        epCard.style.padding = '12px 16px';
        epCard.style.borderRadius = 'var(--radius)';
        epCard.style.border = '1px solid var(--border-color)';
        
        epCard.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
            <h4 style="margin: 0; font-size: 1rem; color: var(--text-light);">${ep.title}</h4>
            <div style="display: flex; gap: 4px;">
              <button class="action-btn" onclick="openEpisodeModal('${season.id}', '${ep.id}')" title="แก้ไขตอน">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><use href="#icon-edit"/></svg>
              </button>
              <button class="action-btn delete" onclick="handleDeleteEpisode('${season.id}', '${ep.id}')" title="ลบตอน">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;color:var(--danger-color);"><use href="#icon-trash"/></svg>
              </button>
            </div>
          </div>
          ${ep.desc ? `<p style="margin: 0 0 8px; font-size: 0.85rem; color: var(--text-color);">${ep.desc}</p>` : ''}
          ${ep.note ? `<div style="background: var(--bg-dark); padding: 8px; border-radius: 4px; font-size: 0.8rem; color: var(--text-muted); border-left: 2px solid var(--accent-color); margin-bottom: 8px;"><strong>Note:</strong> ${ep.note}</div>` : ''}
          ${ep.events && ep.events.length > 0 ? `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--border-color);"><h5 style="margin:0 0 6px 0; font-size: 0.8rem; color: var(--text-light);">เหตุการณ์ในตอน:</h5><ul style="margin: 0; padding-left: 18px; font-size: 0.8rem; color: var(--text-color);">${ep.events.map(ev => `<li>${ev}</li>`).join('')}</ul></div>` : ''}
        `;
        episodesGrid.appendChild(epCard);
      });
    }

    seasonCard.appendChild(episodesGrid);
    container.appendChild(seasonCard);
  });
}

// ----------------------------------------------------
// MODALS OPEN/CLOSE CONTROL
// ----------------------------------------------------
function openModal(modalId, editId = null) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  if (modalId === 'modal-project') {
    document.getElementById('form-project').reset();
    document.getElementById('project-edit-id').value = '';
    document.getElementById('project-modal-title').textContent = 'สร้างพล็อตเรื่องใหม่';

    if (editId) {
      const proj = appState.projects.find(p => p.id === editId);
      if (proj) {
        document.getElementById('project-edit-id').value = proj.id;
        document.getElementById('project-modal-title').textContent = 'แก้ไขรายละเอียดพล็อตเรื่อง';
        document.getElementById('project-name').value = proj.title;
        document.getElementById('project-desc-input').value = proj.description;
      }
    }
  }

  else if (modalId === 'modal-character') {
    document.getElementById('form-character').reset();
    document.getElementById('char-edit-id').value = '';
    document.getElementById('char-modal-title').textContent = 'สร้างตัวละครใหม่';
    document.getElementById('char-relation-inputs').innerHTML = '';
    // Reset artwork gallery
    document.getElementById('artwork-gallery-editor').innerHTML = '';
    // Reset image preview
    const prevWrap = document.getElementById('char-image-preview-wrap');
    if (prevWrap) { prevWrap.style.display = 'none'; }
    // Reset palette to defaults
    document.getElementById('char-color').value = '#6366f1';
    document.getElementById('char-color-2').value = '#818cf8';
    document.getElementById('char-color-3').value = '#c7d2fe';
    document.getElementById('char-color-4').value = '#1e1b4b';
    document.getElementById('char-color-5').value = '#f1f5f9';

    if (editId) {
      const char = allCharacters.find(c => c.id === editId);
      if (char) {
        document.getElementById('char-edit-id').value = char.id;
        document.getElementById('char-modal-title').textContent = 'แก้ไขตัวละคร';
        document.getElementById('char-name').value = char.name;
        document.getElementById('char-role').value = char.role;
        document.getElementById('char-color').value = char.color || '#6366f1';
        document.getElementById('char-desc').value = char.desc;
        document.getElementById('char-bio').value = char.bio;
        document.getElementById('char-traits').value = char.traits;
        document.getElementById('char-image').value = char.image || '';
        document.getElementById('char-concept').value = char.concept || '';
        
        // Populate color palette
        const palette = char.colorPalette || [char.color || '#6366f1', '#818cf8', '#c7d2fe', '#1e1b4b', '#f1f5f9'];
        document.getElementById('char-color').value = palette[0] || '#6366f1';
        if (palette[1]) document.getElementById('char-color-2').value = palette[1];
        if (palette[2]) document.getElementById('char-color-3').value = palette[2];
        if (palette[3]) document.getElementById('char-color-4').value = palette[3];
        if (palette[4]) document.getElementById('char-color-5').value = palette[4];

        // Preview main image
        if (char.image) {
          const img = document.getElementById('char-image-preview');
          const wrap = document.getElementById('char-image-preview-wrap');
          img.src = char.image;
          wrap.style.display = 'flex';
        }

        // Populate artworks gallery
        (char.artworks || []).forEach(url => addArtworkSlot(url));
        
        if (char.relationships && char.relationships.length > 0) {
          char.relationships.forEach(rel => {
            addRelationInputRow(rel.targetId, rel.type, char.id, rel.desc);
          });
        }
      }
    } else {
      addRelationInputRow(null, '', null);
    }
  } 
  
  else if (modalId === 'modal-world') {
    document.getElementById('form-world').reset();
    document.getElementById('world-edit-id').value = '';
    document.getElementById('world-modal-title').textContent = 'เพิ่มข้อมูลตั้งค่าโลก';

    if (editId) {
      const setting = allWorldSettings.find(w => w.id === editId);
      if (setting) {
        document.getElementById('world-edit-id').value = setting.id;
        document.getElementById('world-modal-title').textContent = 'แก้ไขข้อมูลตั้งค่าโลก';
        document.getElementById('world-name').value = setting.name;
        document.getElementById('world-type').value = setting.type;
        document.getElementById('world-desc').value = setting.desc;
        document.getElementById('world-tags').value = setting.tags;
      }
    }
  } 
  
  else if (modalId === 'modal-timeline') {
    document.getElementById('form-timeline').reset();
    document.getElementById('timeline-edit-id').value = '';
    document.getElementById('timeline-modal-title').textContent = 'เพิ่มเหตุการณ์ไทม์ไลน์';
    
    populateTimelineFormChecklists(null);

    if (editId) {
      const activeProj = getActiveProject();
      const ev = activeProj ? activeProj.timelineEvents.find(e => e.id === editId) : null;
      if (ev) {
        document.getElementById('timeline-edit-id').value = ev.id;
        document.getElementById('timeline-modal-title').textContent = 'แก้ไขเหตุการณ์ไทม์ไลน์';
        document.getElementById('time-sequence').value = ev.sequence;
        document.getElementById('time-impact').value = ev.impact || 'Normal';
        document.getElementById('time-title').value = ev.title;
        document.getElementById('time-desc').value = ev.desc;
        
        populateTimelineFormChecklists(ev);
      }
    }
  }

  modal.style.display = 'flex';
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'none';
  }
}

function openSeasonModal(editId = null) {
  const modal = document.getElementById('modal-season');
  if (!modal) return;
  document.getElementById('form-season').reset();
  document.getElementById('season-edit-id').value = '';
  document.getElementById('season-modal-title').textContent = 'เพิ่ม Season/Act';
  document.getElementById('season-events-inputs').innerHTML = '';

  if (editId) {
    const activeProj = getActiveProject();
    if (activeProj && activeProj.seasons) {
      const season = activeProj.seasons.find(s => s.id === editId);
      if (season) {
        document.getElementById('season-edit-id').value = season.id;
        document.getElementById('season-modal-title').textContent = 'แก้ไข Season/Act';
        document.getElementById('season-title').value = season.title;
        document.getElementById('season-note').value = season.note || '';
        if (season.events && season.events.length > 0) {
          season.events.forEach(ev => addSeasonEventInput(ev));
        } else {
          addSeasonEventInput();
        }
      }
    }
  } else {
    addSeasonEventInput();
  }
  modal.style.display = 'flex';
}

function openEpisodeModal(seasonId, editId = null) {
  const modal = document.getElementById('modal-episode');
  if (!modal) return;
  document.getElementById('form-episode').reset();
  document.getElementById('episode-edit-id').value = '';
  document.getElementById('episode-season-id').value = seasonId;
  document.getElementById('episode-modal-title').textContent = 'เพิ่ม Episode';
  document.getElementById('episode-events-inputs').innerHTML = '';

  if (editId) {
    const activeProj = getActiveProject();
    if (activeProj && activeProj.seasons) {
      const season = activeProj.seasons.find(s => s.id === seasonId);
      if (season && season.episodes) {
        const ep = season.episodes.find(e => e.id === editId);
        if (ep) {
          document.getElementById('episode-edit-id').value = ep.id;
          document.getElementById('episode-modal-title').textContent = 'แก้ไข Episode';
          document.getElementById('episode-title').value = ep.title;
          document.getElementById('episode-desc').value = ep.desc || '';
          document.getElementById('episode-note').value = ep.note || '';
          if (ep.events && ep.events.length > 0) {
            ep.events.forEach(ev => addEpisodeEventInput(ev));
          } else {
            addEpisodeEventInput();
          }
        }
      }
    }
  } else {
    addEpisodeEventInput();
  }
  modal.style.display = 'flex';
}

// ----------------------------------------------------
// DYNAMIC MODAL INPUT BUILDERS
// ----------------------------------------------------
function addSeasonEventInput(value = '') {
  const container = document.getElementById('season-events-inputs');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'dynamic-input-row';
  row.style.display = 'flex';
  row.style.gap = '8px';
  row.style.marginBottom = '8px';
  
  row.innerHTML = `
    <input type="text" class="season-event-val" placeholder="เช่น ตัวเอกพ่ายแพ้ให้กับมือสังหารลึกลับ..." value="${value.replace(/"/g, '&quot;')}" style="flex: 1;">
    <button type="button" class="btn-sm btn-outline text-danger" onclick="this.parentElement.remove()" title="ลบเหตุการณ์">×</button>
  `;
  container.appendChild(row);
}

function addEpisodeEventInput(value = '') {
  const container = document.getElementById('episode-events-inputs');
  if (!container) return;
  const row = document.createElement('div');
  row.className = 'dynamic-input-row';
  row.style.display = 'flex';
  row.style.gap = '8px';
  row.style.marginBottom = '8px';
  
  row.innerHTML = `
    <input type="text" class="episode-event-val" placeholder="เช่น การปะทะครั้งแรกกับอัศวินทมิฬ..." value="${value.replace(/"/g, '&quot;')}" style="flex: 1;">
    <button type="button" class="btn-sm btn-outline text-danger" onclick="this.parentElement.remove()" title="ลบเหตุการณ์">×</button>
  `;
  container.appendChild(row);
}
function addRelationInputRow(selectedTargetId = null, relationshipType = '', currentCharId = null, description = '') {
  const container = document.getElementById('char-relation-inputs');
  
  const otherChars = allCharacters.filter(c => c.id !== currentCharId);
  
  if (otherChars.length === 0) {
    const msg = document.createElement('p');
    msg.className = 'help-text';
    msg.id = 'rel-no-char-msg';
    msg.textContent = 'กรุณาสร้างตัวละครอื่นอย่างน้อย 1 คนก่อนระบุความสัมพันธ์';
    
    if (!document.getElementById('rel-no-char-msg')) {
      container.appendChild(msg);
    }
    return;
  }

  const row = document.createElement('div');
  row.className = 'relation-input-row';
  
  let optionsHtml = '';
  otherChars.forEach(c => {
    const selectedAttr = c.id === selectedTargetId ? 'selected' : '';
    optionsHtml += `<option value="${c.id}" ${selectedAttr}>${c.name}</option>`;
  });

  row.innerHTML = `
    <select class="rel-target-select" style="width: 30%;">
      ${optionsHtml}
    </select>
    <input type="text" class="rel-type-input" value="${relationshipType}" placeholder="บทบาท (เช่น อาจารย์, ศัตรู)" style="width: 30%;">
    <input type="text" class="rel-desc-input" value="${description}" placeholder="อธิบายเพิ่มเติม" style="width: 35%;">
    <button type="button" class="action-btn delete" onclick="this.parentElement.remove()" title="ลบหัวข้อความสัมพันธ์" style="width: 5%;">
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><use href="#icon-close"/></svg>
    </button>
  `;
  container.appendChild(row);
}

// ----------------------------------------------------
// IMAGE & ARTWORK HELPER FUNCTIONS
// ----------------------------------------------------
function previewCharImage() {
  const url = document.getElementById('char-image').value.trim();
  const img = document.getElementById('char-image-preview');
  const wrap = document.getElementById('char-image-preview-wrap');
  if (url) {
    img.src = url;
    wrap.style.display = 'flex';
  } else {
    wrap.style.display = 'none';
  }
}

function handleCharImageFile(input, targetInputId) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target.result;
    document.getElementById(targetInputId).value = dataUrl;
    previewCharImage();
  };
  reader.readAsDataURL(file);
}

function clearCharImage(inputId, wrapId) {
  document.getElementById(inputId).value = '';
  const wrap = document.getElementById(wrapId);
  if (wrap) wrap.style.display = 'none';
}

let artworkSlotCount = 0;
function addArtworkSlot(url = '') {
  const container = document.getElementById('artwork-gallery-editor');
  artworkSlotCount++;
  const slotId = `artwork-slot-${artworkSlotCount}`;
  const previewId = `artwork-preview-${artworkSlotCount}`;
  const inputId = `artwork-input-${artworkSlotCount}`;
  const fileId = `artwork-file-${artworkSlotCount}`;

  const slot = document.createElement('div');
  slot.className = 'artwork-slot';
  slot.id = slotId;
  slot.innerHTML = `
    <div class="artwork-slot-inner">
      ${url ? `<img class="artwork-slot-preview" id="${previewId}" src="${url}" alt="artwork">` : `<div class="artwork-slot-preview artwork-slot-empty" id="${previewId}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:28px;height:28px;opacity:.35;"><path d="M3 3h18v18H3zM3 9h18M9 21V9"/></svg></div>`}
      <div class="artwork-slot-controls">
        <input type="text" class="artwork-url-input" id="${inputId}" value="${url}" placeholder="URL รูป Artwork..." oninput="updateArtworkPreview('${previewId}', this.value)">
        <label class="btn-sm btn-outline file-pick-btn" for="${fileId}" title="อัปโหลดไฟล์">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:12px;height:12px;"><use href="#icon-upload"/></svg>
        </label>
        <input type="file" id="${fileId}" accept="image/*" style="display:none;" onchange="handleArtworkFile(this, '${previewId}', '${inputId}')">
        <button type="button" class="action-btn delete" onclick="document.getElementById('${slotId}').remove()" title="ลบ artwork" style="padding:4px 6px;">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:12px;height:12px;"><use href="#icon-close"/></svg>
        </button>
      </div>
    </div>
  `;
  container.appendChild(slot);
}

function updateArtworkPreview(previewId, url) {
  const el = document.getElementById(previewId);
  if (!el) return;
  if (url) {
    el.outerHTML = `<img class="artwork-slot-preview" id="${previewId}" src="${url}" alt="artwork" onerror="this.style.opacity='0.3'">`;
  }
}

function handleArtworkFile(input, previewId, inputId) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target.result;
    document.getElementById(inputId).value = dataUrl;
    const el = document.getElementById(previewId);
    if (el) {
      el.outerHTML = `<img class="artwork-slot-preview" id="${previewId}" src="${dataUrl}" alt="artwork">`;
    }
  };
  reader.readAsDataURL(file);
}

function populateTimelineFormChecklists(eventObj = null) {
  const charChecklist = document.getElementById('time-chars-select');
  charChecklist.innerHTML = '';
  
  if (allCharacters.length === 0) {
    charChecklist.innerHTML = '<span class="help-text">ไม่มีรายชื่อตัวละคร</span>';
  } else {
    allCharacters.forEach(c => {
      const isChecked = eventObj && eventObj.characters && eventObj.characters.includes(c.id) ? 'checked' : '';
      const label = document.createElement('label');
      label.className = 'checkbox-item';
      label.innerHTML = `
        <input type="checkbox" name="event-characters" value="${c.id}" ${isChecked}>
        <span class="rel-char-dot" style="background-color: ${c.color}; display:inline-block; vertical-align:middle; width:8px; height:8px;"></span>
        ${c.name}
      `;
      charChecklist.appendChild(label);
    });
  }

  const locChecklist = document.getElementById('time-locs-select');
  locChecklist.innerHTML = '';
  const locations = allWorldSettings.filter(w => w.type === 'Location');
  
  if (locations.length === 0) {
    locChecklist.innerHTML = '<span class="help-text">ไม่มีข้อมูลสถานที่ตั้งค่าไว้</span>';
  } else {
    locations.forEach(l => {
      const isChecked = eventObj && eventObj.locations && eventObj.locations.includes(l.id) ? 'checked' : '';
      const label = document.createElement('label');
      label.className = 'checkbox-item';
      label.innerHTML = `
        <input type="checkbox" name="event-locations" value="${l.id}" ${isChecked}>
        ${l.name}
      `;
      locChecklist.appendChild(label);
    });
  }
}

// ----------------------------------------------------
// FORM SUBMISSION EVENT HANDLERS
// ----------------------------------------------------
function handleProjectSubmit(e) {
  e.preventDefault();
  
  const editId = document.getElementById('project-edit-id').value;
  const name = document.getElementById('project-name').value.trim();
  const desc = document.getElementById('project-desc-input').value.trim();

  if (editId) {
    updateProjectDetails(editId, name, desc);
  } else {
    createProject(name, desc);
  }

  closeModal('modal-project');
  
  if (editId) {
    renderAll();
  } else {
    // New project created -> automatically unlock navigation and enter it
    unlockNavigation();
    
    // Update active nav class on sidebar to Dashboard
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(n => {
      if (n.getAttribute('data-tab') === 'dashboard') {
        n.classList.add('active');
      } else {
        n.classList.remove('active');
      }
    });
    switchTab('dashboard');
  }
}

function handleCharacterSubmit(e) {
  e.preventDefault();
  
  const editId = document.getElementById('char-edit-id').value;
  const name = document.getElementById('char-name').value.trim();
  const role = document.getElementById('char-role').value;
  const color = document.getElementById('char-color').value;
  const desc = document.getElementById('char-desc').value.trim();
  const bio = document.getElementById('char-bio').value.trim();
  const traits = document.getElementById('char-traits').value.trim();
  const image = document.getElementById('char-image').value.trim();
  const concept = document.getElementById('char-concept').value.trim();

  // Collect color palette (5 slots)
  const colorPalette = [
    document.getElementById('char-color').value,
    document.getElementById('char-color-2').value,
    document.getElementById('char-color-3').value,
    document.getElementById('char-color-4').value,
    document.getElementById('char-color-5').value,
  ];

  // Collect artworks
  const artworkInputs = document.querySelectorAll('.artwork-url-input');
  const artworks = [];
  artworkInputs.forEach(inp => {
    const v = inp.value.trim();
    if (v) artworks.push(v);
  });
  
  const relRows = document.querySelectorAll('.relation-input-row');
  const relationships = [];
  relRows.forEach(row => {
    const targetSelect = row.querySelector('.rel-target-select');
    if (!targetSelect) return;
    const targetId = targetSelect.value;
    const type = row.querySelector('.rel-type-input').value.trim() || 'ความสัมพันธ์';
    const descInput = row.querySelector('.rel-desc-input').value.trim();
    if (targetId) {
      relationships.push({ targetId, type, desc: descInput });
    }
  });

  const charData = { name, role, color, colorPalette, desc, bio, traits, image, artworks, concept, relationships };

  if (editId) {
    updateCharacter(editId, charData);
  } else {
    addCharacter(charData);
  }

  closeModal('modal-character');
  renderAll();
}

function handleWorldSubmit(e) {
  e.preventDefault();
  
  const editId = document.getElementById('world-edit-id').value;
  const name = document.getElementById('world-name').value.trim();
  const type = document.getElementById('world-type').value;
  const desc = document.getElementById('world-desc').value.trim();
  const tags = document.getElementById('world-tags').value.trim();

  const worldData = { name, type, desc, tags };

  if (editId) {
    updateWorldSetting(editId, worldData);
  } else {
    addWorldSetting(worldData);
  }

  closeModal('modal-world');
  renderAll();
}

function handleTimelineSubmit(e) {
  e.preventDefault();
  
  const editId = document.getElementById('timeline-edit-id').value;
  const sequence = document.getElementById('time-sequence').value.trim();
  const title = document.getElementById('time-title').value.trim();
  const desc = document.getElementById('time-desc').value.trim();
  const impact = document.getElementById('time-impact').value;

  const checkedChars = [];
  const charBoxes = document.querySelectorAll('input[name="event-characters"]:checked');
  charBoxes.forEach(box => checkedChars.push(box.value));

  const checkedLocs = [];
  const locBoxes = document.querySelectorAll('input[name="event-locations"]:checked');
  locBoxes.forEach(box => checkedLocs.push(box.value));

  const eventData = { sequence, title, desc, impact, characters: checkedChars, locations: checkedLocs };

  if (editId) {
    updateTimelineEvent(editId, eventData);
  } else {
    addTimelineEvent(eventData);
  }

  closeModal('modal-timeline');
  renderAll();
}

function handleSeasonSubmit(e) {
  e.preventDefault();
  const editId = document.getElementById('season-edit-id').value;
  const title = document.getElementById('season-title').value.trim();
  const note = document.getElementById('season-note').value.trim();

  const events = [];
  document.querySelectorAll('.season-event-val').forEach(input => {
    if (input.value.trim()) events.push(input.value.trim());
  });

  const seasonData = { title, note, events };

  if (editId) {
    updateSeason(editId, seasonData);
  } else {
    addSeason(seasonData);
  }

  closeModal('modal-season');
  renderAll();
}

function handleEpisodeSubmit(e) {
  e.preventDefault();
  const seasonId = document.getElementById('episode-season-id').value;
  const editId = document.getElementById('episode-edit-id').value;
  const title = document.getElementById('episode-title').value.trim();
  const desc = document.getElementById('episode-desc').value.trim();
  const note = document.getElementById('episode-note').value.trim();

  const events = [];
  document.querySelectorAll('.episode-event-val').forEach(input => {
    if (input.value.trim()) events.push(input.value.trim());
  });

  const episodeData = { title, desc, note, events };

  if (editId) {
    updateEpisode(seasonId, editId, episodeData);
  } else {
    addEpisode(seasonId, episodeData);
  }

  closeModal('modal-episode');
  renderAll();
}

function handleDeleteSeason(seasonId) {
  if (confirm("แน่ใจหรือไม่ว่าต้องการลบ Season นี้? ตอนทั้งหมดในนี้จะถูกลบไปด้วย")) {
    deleteSeason(seasonId);
    renderAll();
  }
}

function handleDeleteEpisode(seasonId, episodeId) {
  if (confirm("แน่ใจหรือไม่ว่าต้องการลบตอนนี้?")) {
    deleteEpisode(seasonId, episodeId);
    renderAll();
  }
}

// ----------------------------------------------------
// DATABASE FILES IMPORT / EXPORT LOGIC
// ----------------------------------------------------

// JSON Full backup download for the ACTIVE project only
function exportActiveProjectJSON() {
  const activeProj = getActiveProject();
  if (!activeProj) return;
  
  const jsonString = JSON.stringify(activeProj, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  
  const filename = (activeProj.title || 'plot_story').replace(/\s+/g, '_') + '_backup.json';
  a.download = filename;
  
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// JSON Full backup upload to overwrite the ACTIVE project
function importProjectJSON(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const importedData = JSON.parse(evt.target.result);
      if (importedData.title && (importedData.characters || importedData.worldSettings || importedData.timelineEvents)) {
        if (confirm("คุณต้องการกู้คืนและเขียนข้อมูลทับเรื่องราวปัจจุบันด้วยไฟล์ JSON นี้หรือไม่?\n(ข้อมูลเดิมในเรื่องนี้จะสูญหาย)")) {
          importActiveProjectJSON(importedData);
          renderAll();
          alert("นำเข้าและเขียนทับข้อมูลพล็อตเรื่องสำเร็จ!");
        }
      } else {
        alert("โครงสร้างไฟล์ JSON ไม่ถูกต้องสำหรับเรื่องราวเดี่ยว");
      }
    } catch(err) {
      alert("ไม่สามารถอ่านไฟล์ JSON ได้: รูปแบบโค้ดไม่ถูกต้อง");
    }
  };
  reader.readAsText(file);
  e.target.value = ''; // Reset
}

// Helper to trigger browser CSV file download
function downloadCSV(csvContent, filename) {
  const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
  const blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Handle CSV File Upload and Merging
function importCSV(e, type) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    const text = evt.target.result;
    const project = getActiveProject();
    if (!project) return;
    
    if (type === 'characters') {
      const imported = parseCharactersCSV(text);
      if (imported.length > 0) {
        if (confirm(`พบข้อมูลตัวละครจำนวน ${imported.length} คน นำเข้าร่วมกับข้อมูลปัจจุบันหรือไม่?`)) {
          imported.forEach(newChar => {
            const exists = project.characters.some(c => c.id === newChar.id);
            if (exists) {
              const idx = project.characters.findIndex(c => c.id === newChar.id);
              project.characters[idx] = newChar;
            } else {
              project.characters.push(newChar);
            }
          });
          saveAppState();
          renderAll();
          alert("นำเข้าข้อมูลตัวละครเสร็จสมบูรณ์!");
        }
      } else {
        alert("ไม่มีข้อมูลตัวละครที่ถูกต้องในไฟล์ CSV");
      }
    } 
    
    else if (type === 'world') {
      const imported = parseWorldCSV(text);
      if (imported.length > 0) {
        if (confirm(`พบข้อมูลโลกจำนวน ${imported.length} หัวข้อ นำเข้าร่วมกับข้อมูลปัจจุบันหรือไม่?`)) {
          imported.forEach(newSet => {
            const exists = project.worldSettings.some(w => w.id === newSet.id);
            if (exists) {
              const idx = project.worldSettings.findIndex(w => w.id === newSet.id);
              project.worldSettings[idx] = newSet;
            } else {
              project.worldSettings.push(newSet);
            }
          });
          saveAppState();
          renderAll();
          alert("นำเข้าข้อมูลโลกเสร็จสมบูรณ์!");
        }
      } else {
        alert("ไม่มีข้อมูลโลกที่ถูกต้องในไฟล์ CSV");
      }
    } 
    
    else if (type === 'timeline') {
      const imported = parseTimelineCSV(text);
      if (imported.length > 0) {
        if (confirm(`พบข้อมูลเหตุการณ์จำนวน ${imported.length} แถว นำเข้าร่วมกับข้อมูลปัจจุบันหรือไม่?`)) {
          imported.forEach(newEvent => {
            const exists = project.timelineEvents.some(e => e.id === newEvent.id);
            if (exists) {
              const idx = project.timelineEvents.findIndex(e => e.id === newEvent.id);
              project.timelineEvents[idx] = newEvent;
            } else {
              project.timelineEvents.push(newEvent);
            }
          });
          saveAppState();
          renderAll();
          alert("นำเข้าข้อมูลไทม์ไลน์เสร็จสมบูรณ์!");
        }
      } else {
        alert("ไม่มีข้อมูลไทม์ไลน์ที่ถูกต้องในไฟล์ CSV");
      }
    }
  };
  
  reader.readAsText(file);
  e.target.value = ''; // Reset
}

// Wipe active project data
function handleWipeData() {
  const activeProj = getActiveProject();
  if (confirm(`⚠️ คำเตือนสูงสุด!\nคุณแน่ใจว่าต้องการล้างข้อมูลในพล็อตเรื่อง "${activeProj ? activeProj.title : ''}" เป็นค่าว่างหรือไม่?\nตัวละคร สถานที่ และเส้นเวลาของเรื่องนี้จะหายไปทั้งหมด!`)) {
    wipeActiveProject();
    renderAll();
    alert("ล้างข้อมูลเรียบร้อยแล้ว เริ่มพล็อตเรื่องนี้ใหม่ได้เลย!");
  }
}

// ----------------------------------------------------
// DATABASE PREVIEW RENDER
// ----------------------------------------------------
function renderDatabasePreview() {
  const activeProj = getActiveProject();
  const thead = document.getElementById('db-preview-thead');
  const tbody = document.getElementById('db-preview-tbody');
  
  if (!thead || !tbody) return;
  
  thead.innerHTML = '';
  tbody.innerHTML = '';
  
  if (!activeProj || !isStorySelected) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-msg">กรุณาเปิดใช้งานพล็อตเรื่องก่อนเพื่อดูตารางฐานข้อมูล</td></tr>';
    return;
  }
  
  const characters = activeProj.characters || [];
  const worldSettings = activeProj.worldSettings || [];
  const timelineEvents = activeProj.timelineEvents || [];
  
  if (activeDbPreviewTab === 'characters') {
    thead.innerHTML = `
      <tr>
        <th style="width: 20%;">ชื่อตัวละคร</th>
        <th style="width: 15%;">บทบาท</th>
        <th style="width: 30%;">รายละเอียด</th>
        <th style="width: 20%;">ลักษณะเด่น</th>
        <th style="width: 15%;">ความสัมพันธ์</th>
      </tr>
    `;
    
    if (characters.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-msg">ไม่มีข้อมูลตัวละครในพล็อตเรื่องนี้</td></tr>';
      return;
    }
    
    characters.forEach(c => {
      let roleThai = 'อื่นๆ';
      if (c.role === 'Protagonist') roleThai = 'ตัวเอก (Protagonist)';
      else if (c.role === 'Antagonist') roleThai = 'ตัวร้าย (Antagonist)';
      else if (c.role === 'Deuteragonist') roleThai = 'ตัวเอกรอง';
      else if (c.role === 'Supporting') roleThai = 'ตัวละครสนับสนุน';
      
      const badgeClass = `badge-${c.role.toLowerCase()}`;
      const traitsHtml = c.traits ? c.traits.split(',').map(t => `<span class="trait-tag" style="margin-right: 4px; display: inline-block; margin-bottom: 2px;">${t.trim()}</span>`).join('') : '-';
      
      const relsHtml = c.relationships && c.relationships.length > 0 ? c.relationships.map(rel => {
        const target = characters.find(ch => ch.id === rel.targetId);
        const name = target ? target.name : 'ตัวละครลบแล้ว';
        return `<div style="font-size: 11px; margin-bottom: 2px;"><span style="color:var(--accent-color);">&rarr;</span> ${name} (${rel.type})</div>`;
      }).join('') : '-';
      
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong style="color: ${c.color || '#fff'}">${c.name}</strong></td>
        <td><span class="char-badge ${badgeClass}">${roleThai}</span></td>
        <td style="white-space: pre-line;">${c.desc || '-'}</td>
        <td>${traitsHtml}</td>
        <td>${relsHtml}</td>
      `;
      tbody.appendChild(tr);
    });
  } 
  
  else if (activeDbPreviewTab === 'world') {
    thead.innerHTML = `
      <tr>
        <th style="width: 25%;">ชื่อหัวข้อ</th>
        <th style="width: 15%;">ประเภท</th>
        <th style="width: 45%;">รายละเอียด / คำอธิบาย</th>
        <th style="width: 15%;">แท็ก</th>
      </tr>
    `;
    
    if (worldSettings.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="empty-msg">ไม่มีข้อมูลตั้งค่าโลกในพล็อตเรื่องนี้</td></tr>';
      return;
    }
    
    worldSettings.forEach(w => {
      let typeThai = 'สถานที่';
      if (w.type === 'Faction') typeThai = 'กลุ่ม/องค์กร';
      else if (w.type === 'Rules') typeThai = 'กฎ/ระบบวิทยาการ';
      else if (w.type === 'History') typeThai = 'ประวัติศาสตร์/Lore';
      
      const tagsHtml = w.tags ? w.tags.split(',').map(t => `<span class="trait-tag" style="margin-right: 4px; display: inline-block; margin-bottom: 2px;">${t.trim()}</span>`).join('') : '-';
      
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${w.name}</strong></td>
        <td><span class="world-type-badge">${typeThai}</span></td>
        <td style="white-space: pre-line;">${w.desc || '-'}</td>
        <td>${tagsHtml}</td>
      `;
      tbody.appendChild(tr);
    });
  } 
  
  else if (activeDbPreviewTab === 'timeline') {
    thead.innerHTML = `
      <tr>
        <th style="width: 20%;">ลำดับเวลา</th>
        <th style="width: 25%;">หัวข้อเหตุการณ์</th>
        <th style="width: 35%;">รายละเอียดเหตุการณ์</th>
        <th style="width: 20%;">ตัวละคร & สถานที่ร่วม</th>
      </tr>
    `;
    
    if (timelineEvents.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="empty-msg">ไม่มีเหตุการณ์บนไทม์ไลน์ในพล็อตเรื่องนี้</td></tr>';
      return;
    }
    
    timelineEvents.forEach(ev => {
      let impactTag = '';
      if (ev.impact === 'Major') impactTag = '<span class="timeline-impact-lbl imp-lbl-major">Major</span>';
      else if (ev.impact === 'Climax') impactTag = '<span class="timeline-impact-lbl imp-lbl-climax">Climax</span>';
      
      const charTags = (ev.characters || []).map(cid => {
        const char = characters.find(c => c.id === cid);
        if (!char) return null;
        return `<span class="ref-item-tag" style="border-color: ${char.color || '#fff'}33; background-color: ${char.color || '#fff'}15; font-size:10px; margin: 2px; display:inline-block;">${char.name}</span>`;
      }).filter(tag => tag !== null).join('');
      
      const locTags = (ev.locations || []).map(lid => {
        const loc = worldSettings.find(w => w.id === lid);
        if (!loc) return null;
        return `<span class="ref-item-tag" style="font-size:10px; margin: 2px; display:inline-block;">${loc.name}</span>`;
      }).filter(tag => tag !== null).join('');
      
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="timeline-seq">${ev.sequence || '-'}</span></td>
        <td><strong>${ev.title}</strong> <div style="margin-top: 4px;">${impactTag}</div></td>
        <td style="white-space: pre-line;">${ev.desc || '-'}</td>
        <td>
          ${charTags ? `<div style="margin-bottom: 4px;"><strong>ตัวละคร:</strong> ${charTags}</div>` : ''}
          ${locTags ? `<div><strong>สถานที่:</strong> ${locTags}</div>` : ''}
          ${!charTags && !locTags ? '-' : ''}
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
}

// ----------------------------------------------------
// SPREADSHEET DATABASE (GOOGLE SHEETS-LIKE) LOGIC
// ----------------------------------------------------
function renderTextWithLinks(textVal) {
  if (!textVal) return '-';
  const activeProj = getActiveProject();
  if (!activeProj) return textVal;
  
  // Look for exact character name match
  const charMatch = (activeProj.characters || []).find(c => c.name === textVal);
  if (charMatch) {
    return `<span class="ref-item-tag ss-link-badge" style="border-color: ${charMatch.color || '#fff'}33; background-color: ${charMatch.color || '#fff'}15; cursor: pointer;" onclick="navigateToEntity('character', '${charMatch.id}')">${charMatch.name}</span>`;
  }
  
  // Look for exact world setting name match
  const worldMatch = (activeProj.worldSettings || []).find(w => w.name === textVal);
  if (worldMatch) {
    const isLoc = worldMatch.type === 'Location';
    return `<span class="ref-item-tag ss-link-badge" style="cursor: pointer; border-color: ${isLoc ? '#3b82f633' : '#a855f733'}; background-color: ${isLoc ? '#3b82f615' : '#a855f715'};" onclick="navigateToEntity('world', '${worldMatch.id}')">${worldMatch.name}</span>`;
  }
  
  return textVal;
}

function navigateToEntity(type, id) {
  if (typeof event !== 'undefined' && event) {
    event.stopPropagation();
    event.preventDefault();
  }
  
  if (type === 'character') {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(n => {
      if (n.getAttribute('data-tab') === 'characters') n.classList.add('active');
      else n.classList.remove('active');
    });
    
    document.getElementById('char-search').value = '';
    document.getElementById('char-filter-role').value = 'all';
    
    switchTab('characters');
    
    setTimeout(() => {
      const cards = document.querySelectorAll('.char-card');
      let foundCard = null;
      cards.forEach(card => {
        const editBtn = card.querySelector('button[onclick*="openCharacterEdit"]');
        if (editBtn && editBtn.getAttribute('onclick').includes(id)) {
          foundCard = card;
        }
      });
      
      if (foundCard) {
        foundCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        foundCard.classList.add('highlight-pulse');
        setTimeout(() => foundCard.classList.remove('highlight-pulse'), 2500);
      }
    }, 150);
  } 
  
  else if (type === 'world') {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(n => {
      if (n.getAttribute('data-tab') === 'world') n.classList.add('active');
      else n.classList.remove('active');
    });
    
    document.getElementById('world-search').value = '';
    worldSubtab = 'all';
    const subtabs = document.querySelectorAll('.world-subtab');
    subtabs.forEach(s => {
      if (s.getAttribute('data-world-type') === 'all') s.classList.add('active');
      else s.classList.remove('active');
    });
    
    switchTab('world');
    
    setTimeout(() => {
      const rows = document.querySelectorAll('#world-table-body tr');
      let foundRow = null;
      rows.forEach(row => {
        const editBtn = row.querySelector('button[onclick*="openWorldEdit"]');
        if (editBtn && editBtn.getAttribute('onclick').includes(id)) {
          foundRow = row;
        }
      });
      
      if (foundRow) {
        foundRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        foundRow.classList.add('highlight-pulse-row');
        setTimeout(() => foundRow.classList.remove('highlight-pulse-row'), 2500);
      }
    }, 150);
  }
}
window.navigateToEntity = navigateToEntity;

let ssSelectedCell = null;
let ssEditingCell = null;
let ssEditingInput = null;
let ssOriginalValue = null;

function renderSpreadsheet() {
  const activeProj = getActiveProject();
  if (activeProj) {
    if (!activeProj.customColumns) {
      activeProj.customColumns = { characters: [], world: [], timeline: [], relations: [] };
    }
  }
  const thead = document.getElementById('ss-thead');
  const tbody = document.getElementById('ss-tbody');
  const rowCountEl = document.getElementById('ss-row-count');
  const filterStatusEl = document.getElementById('ss-filter-status');
  const sortStatusEl = document.getElementById('ss-sort-status');
  const sortDividerEl = document.querySelector('.ss-sort-divider');
  const clearSortBtn = document.getElementById('ss-clear-sort-btn');
  const emptyState = document.getElementById('ss-empty-state');
  const tableWrapper = document.getElementById('ss-table-wrapper');
  const addRowBar = document.getElementById('ss-add-row-bar');
  
  if (!thead || !tbody) return;
  
  // Close any open editors / popovers before rendering
  closeCellEditor(false);
  
  thead.innerHTML = '';
  tbody.innerHTML = '';
  
  if (!activeProj || !isStorySelected) {
    tbody.innerHTML = '<tr><td class="empty-msg">กรุณาเปิดใช้งานพล็อตเรื่องก่อนเพื่อใช้ตารางภาพรวม</td></tr>';
    if (rowCountEl) rowCountEl.textContent = '0 แถว';
    return;
  }
  
  // 1. Fetch raw data
  let rawItems = [];
  let columns = [];
  
  if (activeSpreadsheetTab === 'characters') {
    rawItems = activeProj.characters || [];
    columns = [
      { key: 'name', label: 'ชื่อตัวละคร', type: 'text', width: '20%' },
      { key: 'role', label: 'บทบาท', type: 'select', width: '15%', options: [
        { value: 'Protagonist', label: 'ตัวเอก (Protagonist)' },
        { value: 'Antagonist', label: 'ตัวร้าย (Antagonist)' },
        { value: 'Deuteragonist', label: 'ตัวเอกรอง (Deuteragonist)' },
        { value: 'Supporting', label: 'ตัวละครสนับสนุน (Supporting)' },
        { value: 'Other', label: 'อื่นๆ (Other)' }
      ]},
      { key: 'color', label: 'สีประจำตัว', type: 'color', width: '12%' },
      { key: 'desc', label: 'คำอธิบายย่อ', type: 'text', width: '23%' },
      { key: 'bio', label: 'ประวัติและเป้าหมาย', type: 'text', width: '25%' },
      { key: 'traits', label: 'ลักษณะเด่น', type: 'text', width: '20%' }
    ];
  } else if (activeSpreadsheetTab === 'world') {
    rawItems = activeProj.worldSettings || [];
    columns = [
      { key: 'name', label: 'ชื่อหัวข้อ', type: 'text', width: '25%' },
      { key: 'type', label: 'ประเภท', type: 'select', width: '20%', options: [
        { value: 'Location', label: 'สถานที่ (Location)' },
        { value: 'Faction', label: 'กลุ่ม / องค์กร (Faction)' },
        { value: 'Rules', label: 'กฎ / ระบบเวทมนตร์ (Rules)' },
        { value: 'History', label: 'ประวัติศาสตร์ / Lore (History)' }
      ]},
      { key: 'desc', label: 'รายละเอียด', type: 'text', width: '45%' },
      { key: 'tags', label: 'แท็ก', type: 'text', width: '20%' }
    ];
  } else if (activeSpreadsheetTab === 'timeline') {
    rawItems = activeProj.timelineEvents || [];
    columns = [
      { key: 'sequence', label: 'ลำดับ/เวลา', type: 'text', width: '15%' },
      { key: 'title', label: 'หัวข้อเหตุการณ์', type: 'text', width: '25%' },
      { key: 'desc', label: 'รายละเอียดเหตุการณ์', type: 'text', width: '35%' },
      { key: 'impact', label: 'ผลกระทบ', type: 'select', width: '15%', options: [
        { value: 'Normal', label: 'ทั่วไป (Normal)' },
        { value: 'Major', label: 'สำคัญ (Major)' },
        { value: 'Climax', label: 'จุดสูงสุด (Climax)' }
      ]},
      { key: 'characters', label: 'ตัวละครร่วม', type: 'multiselect_chars', width: '20%' },
      { key: 'locations', label: 'สถานที่เกิดเหตุ', type: 'multiselect_locs', width: '20%' }
    ];
  } else if (activeSpreadsheetTab === 'relations') {
    // Flatten relationships into relationsData
    let rels = [];
    (activeProj.characters || []).forEach(c => {
      if (c.relationships) {
        c.relationships.forEach((r, idx) => {
          const flatRel = {
            id: `${c.id}_rel_${idx}`, // Virtual ID
            sourceCharId: c.id,
            targetId: r.targetId,
            type: r.type || 'ความสัมพันธ์',
            desc: r.desc || '',
            relIndex: idx
          };
          // Copy any custom column values stored in the relationship
          Object.keys(r).forEach(k => {
            if (k.startsWith('custom_col_')) {
              flatRel[k] = r[k];
            }
          });
          rels.push(flatRel);
        });
      }
    });
    rawItems = rels;
    
    // Build character options for relationship dropdowns
    const charOptions = (activeProj.characters || []).map(c => ({ value: c.id, label: c.name }));
    columns = [
      { key: 'sourceCharId', label: 'ตัวละครต้นทาง', type: 'relation_source', width: '25%', options: charOptions },
      { key: 'targetId', label: 'ตัวละครปลายทาง', type: 'relation_target', width: '25%', options: charOptions },
      { key: 'type', label: 'ความสัมพันธ์', type: 'text', width: '20%' },
      { key: 'desc', label: 'รายละเอียด', type: 'text', width: '30%' }
    ];
  }
  
  // Append custom columns
  const customCols = (activeProj.customColumns && activeProj.customColumns[activeSpreadsheetTab]) || [];
  columns = [...columns, ...customCols];
  
  // 2. Real-time Search Filter
  const searchVal = document.getElementById('ss-search-input').value.trim().toLowerCase();
  let filteredItems = rawItems;
  if (searchVal) {
    filteredItems = rawItems.filter(item => {
      return columns.some(col => {
        let val = '';
        if (activeSpreadsheetTab === 'relations') {
          if (col.key === 'sourceCharId') {
            const char = (activeProj.characters || []).find(c => c.id === item.sourceCharId);
            val = char ? char.name : '';
          } else if (col.key === 'targetId') {
            const char = (activeProj.characters || []).find(c => c.id === item.targetId);
            val = char ? char.name : '';
          } else {
            val = item[col.key];
          }
        } else if (activeSpreadsheetTab === 'timeline' && (col.key === 'characters' || col.key === 'locations')) {
          if (col.key === 'characters') {
            val = (item.characters || []).map(cid => {
              const c = (activeProj.characters || []).find(ch => ch.id === cid);
              return c ? c.name : '';
            }).join(' ');
          } else {
            val = (item.locations || []).map(lid => {
              const l = (activeProj.worldSettings || []).find(ws => ws.id === lid);
              return l ? l.name : '';
            }).join(' ');
          }
        } else {
          val = item[col.key];
        }
        return String(val || '').toLowerCase().includes(searchVal);
      });
    });
  }
  
  // Update UI row count & search details
  if (rowCountEl) rowCountEl.textContent = `${filteredItems.length} แถว`;
  if (filterStatusEl) {
    if (searchVal) {
      filterStatusEl.textContent = `(ค้นพบจากคำค้น "${searchVal}")`;
      filterStatusEl.style.display = 'inline';
    } else {
      filterStatusEl.textContent = '';
      filterStatusEl.style.display = 'none';
    }
  }
  
  // 3. Sort logic
  if (spreadsheetSortCol) {
    filteredItems.sort((a, b) => {
      let valA = '';
      let valB = '';
      
      const col = columns.find(c => c.key === spreadsheetSortCol);
      if (col) {
        if (activeSpreadsheetTab === 'relations' && col.key === 'sourceCharId') {
          const cA = (activeProj.characters || []).find(c => c.id === a.sourceCharId);
          const cB = (activeProj.characters || []).find(c => c.id === b.sourceCharId);
          valA = cA ? cA.name : '';
          valB = cB ? cB.name : '';
        } else if (activeSpreadsheetTab === 'relations' && col.key === 'targetId') {
          const cA = (activeProj.characters || []).find(c => c.id === a.targetId);
          const cB = (activeProj.characters || []).find(c => c.id === b.targetId);
          valA = cA ? cA.name : '';
          valB = cB ? cB.name : '';
        } else if (activeSpreadsheetTab === 'timeline' && col.key === 'characters') {
          valA = (a.characters || []).length;
          valB = (b.characters || []).length;
        } else if (activeSpreadsheetTab === 'timeline' && col.key === 'locations') {
          valA = (a.locations || []).length;
          valB = (b.locations || []).length;
        } else {
          valA = a[spreadsheetSortCol] || '';
          valB = b[spreadsheetSortCol] || '';
        }
      }
      
      if (typeof valA === 'string') {
        return spreadsheetSortDir === 'asc' 
          ? valA.localeCompare(valB, 'th') 
          : valB.localeCompare(valA, 'th');
      } else {
        return spreadsheetSortDir === 'asc' ? valA - valB : valB - valA;
      }
    });
    
    if (sortStatusEl) {
      const col = columns.find(c => c.key === spreadsheetSortCol);
      sortStatusEl.textContent = `เรียงตาม: ${col ? col.label : spreadsheetSortCol} (${spreadsheetSortDir === 'asc' ? 'ก-ฮ' : 'ฮ-ก'})`;
      sortStatusEl.style.display = 'inline';
    }
    if (sortDividerEl) sortDividerEl.style.display = 'inline';
    if (clearSortBtn) clearSortBtn.style.display = 'inline';
  } else {
    if (sortStatusEl) {
      sortStatusEl.textContent = '';
      sortStatusEl.style.display = 'none';
    }
    if (sortDividerEl) sortDividerEl.style.display = 'none';
    if (clearSortBtn) clearSortBtn.style.display = 'none';
  }
  
  // 4. Handle Empty State
  if (filteredItems.length === 0) {
    if (emptyState) emptyState.style.display = 'flex';
    if (tableWrapper) tableWrapper.style.display = 'none';
    if (addRowBar) addRowBar.style.display = 'none';
    return;
  } else {
    if (emptyState) emptyState.style.display = 'none';
    if (tableWrapper) tableWrapper.style.display = 'block';
    if (addRowBar) addRowBar.style.display = 'flex';
  }
  
  // 5. Draw Header
  const trHead = document.createElement('tr');
  const thNum = document.createElement('th');
  thNum.className = 'ss-row-num-cell';
  thNum.textContent = '#';
  thNum.style.width = '45px';
  trHead.appendChild(thNum);
  
  columns.forEach(col => {
    const th = document.createElement('th');
    th.style.width = col.width || '15%';
    th.setAttribute('data-col-key', col.key);
    
    const labelSpan = document.createElement('span');
    let indicator = '';
    if (spreadsheetSortCol === col.key) {
      indicator = spreadsheetSortDir === 'asc' ? ' ▲' : ' ▼';
    }
    labelSpan.textContent = col.label + indicator;
    labelSpan.style.cursor = 'pointer';
    labelSpan.addEventListener('click', () => sortSpreadsheet(col.key));
    th.appendChild(labelSpan);
    
    if (col.key && col.key.startsWith('custom_col_')) {
      const delBtn = document.createElement('button');
      delBtn.className = 'ss-header-delete-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'ลบคอลัมน์นี้';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteSpreadsheetColumn(col.key);
      });
      th.appendChild(delBtn);
    }
    
    trHead.appendChild(th);
  });
  
  const thAction = document.createElement('th');
  thAction.className = 'ss-action-cell';
  thAction.style.width = '60px';
  thAction.textContent = 'จัดการ';
  trHead.appendChild(thAction);
  thead.appendChild(trHead);
  
  // 6. Draw Rows
  filteredItems.forEach((item, rowIndex) => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-row-id', item.id);
    
    const tdNum = document.createElement('td');
    tdNum.className = 'ss-row-num-cell';
    tdNum.textContent = rowIndex + 1;
    tr.appendChild(tdNum);
    
    columns.forEach(col => {
      const td = document.createElement('td');
      td.setAttribute('data-id', item.id);
      td.setAttribute('data-field', col.key);
      td.setAttribute('data-type', col.type);
      
      let rawVal = item[col.key];
      
      if (activeSpreadsheetTab === 'relations') {
        td.setAttribute('data-source-id', item.sourceCharId);
        td.setAttribute('data-rel-index', item.relIndex);
        if (col.key === 'sourceCharId') {
          rawVal = item.sourceCharId;
        } else if (col.key === 'targetId') {
          rawVal = item.targetId;
        }
      }
      
      if (col.type === 'color') {
        const color = rawVal || '#ffffff';
        td.innerHTML = `<span class="ss-color-dot" style="background-color: ${color}"></span><span style="font-family: monospace;">${color}</span>`;
      } 
      
      else if (col.type === 'select') {
        const option = col.options.find(o => o.value === rawVal);
        td.textContent = option ? option.label : (rawVal || '-');
      } 
      
      else if (col.type === 'relation_source' || col.type === 'relation_target') {
        const option = col.options.find(o => o.value === rawVal);
        td.textContent = option ? option.label : 'โปรดระบุตัวละคร';
        if (!option) td.style.color = 'var(--text-muted)';
      }
      
      else if (col.type === 'multiselect_chars') {
        const ids = rawVal || [];
        if (ids.length === 0) {
          td.textContent = '-';
          td.style.color = 'var(--text-muted)';
        } else {
          const tags = ids.map(cid => {
            const char = (activeProj.characters || []).find(c => c.id === cid);
            if (!char) return null;
            return `<span class="ref-item-tag" style="border-color: ${char.color || '#fff'}33; background-color: ${char.color || '#fff'}15; font-size:11px; margin: 1px; display:inline-block;">${char.name}</span>`;
          }).filter(t => t !== null).join('');
          td.innerHTML = `<div class="ss-multi-select-display">${tags || '-'}</div>`;
        }
      } 
      
      else if (col.type === 'multiselect_locs') {
        const ids = rawVal || [];
        if (ids.length === 0) {
          td.textContent = '-';
          td.style.color = 'var(--text-muted)';
        } else {
          const tags = ids.map(lid => {
            const loc = (activeProj.worldSettings || []).find(w => w.id === lid);
            if (!loc) return null;
            return `<span class="ref-item-tag" style="font-size:11px; margin: 1px; display:inline-block;">${loc.name}</span>`;
          }).filter(t => t !== null).join('');
          td.innerHTML = `<div class="ss-multi-select-display">${tags || '-'}</div>`;
        }
      } 
      
      else {
        if (!rawVal) {
          td.textContent = '-';
          td.style.color = 'var(--text-muted)';
        } else {
          td.innerHTML = renderTextWithLinks(rawVal);
          td.style.color = '';
        }
      }
      
      td.addEventListener('click', handleCellClick);
      td.addEventListener('dblclick', handleCellDblClick);
      
      tr.appendChild(td);
    });
    
    const tdAction = document.createElement('td');
    tdAction.className = 'ss-action-cell';
    
    const delBtn = document.createElement('button');
    delBtn.className = 'ss-delete-row-btn';
    delBtn.title = 'ลบแถวนี้';
    delBtn.innerHTML = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-trash"/></svg>`;
    
    if (activeSpreadsheetTab === 'relations') {
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteSpreadsheetRow(item.id, item.sourceCharId, item.targetId, item.relIndex);
      });
    } else {
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteSpreadsheetRow(item.id);
      });
    }
    
    tdAction.appendChild(delBtn);
    tr.appendChild(tdAction);
    tbody.appendChild(tr);
  });
}

function sortSpreadsheet(colKey) {
  if (spreadsheetSortCol === colKey) {
    spreadsheetSortDir = spreadsheetSortDir === 'asc' ? 'desc' : 'asc';
  } else {
    spreadsheetSortCol = colKey;
    spreadsheetSortDir = 'asc';
  }
  renderSpreadsheet();
}

function clearSpreadsheetSort() {
  spreadsheetSortCol = null;
  spreadsheetSortDir = 'asc';
  renderSpreadsheet();
}

function filterSpreadsheet() {
  renderSpreadsheet();
}
window.filterSpreadsheet = filterSpreadsheet;
window.clearSpreadsheetSort = clearSpreadsheetSort;

function promptAddSpreadsheetColumn() {
  const activeProj = getActiveProject();
  if (!activeProj) return;
  
  const colName = prompt("กรอกชื่อคอลัมน์ใหม่ที่ต้องการเพิ่ม:");
  if (!colName) return;
  
  const trimmedName = colName.trim();
  if (!trimmedName) return;
  
  // Initialize customColumns if not present
  if (!activeProj.customColumns) {
    activeProj.customColumns = { characters: [], world: [], timeline: [], relations: [] };
  }
  
  // Check duplicate
  let duplicate = false;
  let defaultCols = [];
  if (activeSpreadsheetTab === 'characters') {
    defaultCols = ['ชื่อตัวละคร', 'บทบาท', 'สีประจำตัว', 'คำอธิบายย่อ', 'ประวัติและเป้าหมาย', 'ลักษณะเด่น'];
  } else if (activeSpreadsheetTab === 'world') {
    defaultCols = ['ชื่อหัวข้อ', 'ประเภท', 'รายละเอียด', 'แท็ก'];
  } else if (activeSpreadsheetTab === 'timeline') {
    defaultCols = ['ลำดับ/เวลา', 'หัวข้อเหตุการณ์', 'รายละเอียดเหตุการณ์', 'ผลกระทบ', 'ตัวละครร่วม', 'สถานที่เกิดเหตุ'];
  } else if (activeSpreadsheetTab === 'relations') {
    defaultCols = ['ตัวละครต้นทาง', 'ตัวละครปลายทาง', 'ความสัมพันธ์', 'รายละเอียด'];
  }
  
  if (defaultCols.includes(trimmedName)) duplicate = true;
  
  const existingCustom = activeProj.customColumns[activeSpreadsheetTab] || [];
  if (existingCustom.some(c => c.label === trimmedName)) duplicate = true;
  
  if (duplicate) {
    alert("ขออภัย! มีคอลัมน์ชื่อนี้อยู่แล้วในตารางนี้");
    return;
  }
  
  // Detect Type
  let detectedType = 'text';
  const lowerLabel = trimmedName.toLowerCase();
  if (lowerLabel.includes('ตัวละคร') || lowerLabel.includes('character') || lowerLabel.includes('ผู้ใช้') || lowerLabel.includes('นักแสดง')) {
    detectedType = 'multiselect_chars';
  } else if (lowerLabel.includes('สถานที่') || lowerLabel.includes('location') || lowerLabel.includes('ดินแดน') || lowerLabel.includes('เมือง') || lowerLabel.includes('พิกัด') || lowerLabel.includes('โลก') || lowerLabel.includes('world') || lowerLabel.includes('สังกัด') || lowerLabel.includes('กลุ่ม') || lowerLabel.includes('องค์กร') || lowerLabel.includes('faction') || lowerLabel.includes('group') || lowerLabel.includes('สมาคม')) {
    detectedType = 'multiselect_locs';
  }
  
  const newCol = {
    key: 'custom_col_' + Date.now(),
    label: trimmedName,
    type: detectedType
  };
  
  if (!activeProj.customColumns[activeSpreadsheetTab]) {
    activeProj.customColumns[activeSpreadsheetTab] = [];
  }
  activeProj.customColumns[activeSpreadsheetTab].push(newCol);
  
  // Pre-initialize keys in items
  let items = [];
  if (activeSpreadsheetTab === 'characters') items = activeProj.characters || [];
  else if (activeSpreadsheetTab === 'world') items = activeProj.worldSettings || [];
  else if (activeSpreadsheetTab === 'timeline') items = activeProj.timelineEvents || [];
  else if (activeSpreadsheetTab === 'relations') {
    // relations items are computed dynamically, but they correspond to source character relationships
  }
  
  items.forEach(item => {
    if (item[newCol.key] === undefined) {
      item[newCol.key] = newCol.type.startsWith('multiselect') ? [] : '';
    }
  });
  
  saveAppState();
  renderAll();
}
window.promptAddSpreadsheetColumn = promptAddSpreadsheetColumn;

function deleteSpreadsheetColumn(colKey) {
  const activeProj = getActiveProject();
  if (!activeProj || !activeProj.customColumns) return;
  
  const customCols = activeProj.customColumns[activeSpreadsheetTab] || [];
  const colIndex = customCols.findIndex(c => c.key === colKey);
  if (colIndex === -1) return;
  
  const col = customCols[colIndex];
  if (confirm(`⚠️ ยืนยันการลบคอลัมน์ "${col.label}"?\nข้อมูลในคอลัมน์นี้ของทุกแถวจะถูกลบออกถาวร!`)) {
    customCols.splice(colIndex, 1);
    
    // Clean up from items
    let items = [];
    if (activeSpreadsheetTab === 'characters') items = activeProj.characters || [];
    else if (activeSpreadsheetTab === 'world') items = activeProj.worldSettings || [];
    else if (activeSpreadsheetTab === 'timeline') items = activeProj.timelineEvents || [];
    else if (activeSpreadsheetTab === 'relations') {
      (activeProj.characters || []).forEach(c => {
        if (c.relationships) {
          c.relationships.forEach(rel => {
            delete rel[colKey];
          });
        }
      });
    }
    
    items.forEach(item => {
      delete item[colKey];
    });
    
    saveAppState();
    renderAll();
  }
}
window.deleteSpreadsheetColumn = deleteSpreadsheetColumn;

function addSpreadsheetRow() {
  const activeProj = getActiveProject();
  if (!activeProj) return;
  
  if (activeSpreadsheetTab === 'characters') {
    addCharacter({
      name: 'ตัวละครใหม่',
      role: 'Other',
      color: '#6366f1',
      desc: 'คำอธิบายตัวละครย่อ...',
      bio: '',
      traits: '',
      relationships: []
    });
  } 
  
  else if (activeSpreadsheetTab === 'world') {
    addWorldSetting({
      name: 'หัวข้อใหม่',
      type: 'Location',
      desc: 'กรอกรายละเอียดตรงนี้...',
      tags: ''
    });
  } 
  
  else if (activeSpreadsheetTab === 'timeline') {
    const seq = 'ลำดับที่ ' + ((activeProj.timelineEvents || []).length + 1);
    addTimelineEvent({
      sequence: seq,
      title: 'เหตุการณ์ใหม่',
      desc: 'กรอกคำอธิบายย่อเหตุการณ์ที่นี่...',
      impact: 'Normal',
      characters: [],
      locations: []
    });
  } 
  
  else if (activeSpreadsheetTab === 'relations') {
    const chars = activeProj.characters || [];
    if (chars.length < 2) {
      alert('จำเป็นต้องมีตัวละครอย่างน้อย 2 คนในเรื่อง เพื่อระบุความสัมพันธ์!');
      return;
    }
    
    const sourceChar = chars[0];
    const targetChar = chars[1];
    if (!sourceChar.relationships) sourceChar.relationships = [];
    sourceChar.relationships.push({
      targetId: targetChar.id,
      type: 'ความสัมพันธ์',
      desc: ''
    });
    saveAppState();
  }
  
  renderAll();
  
  setTimeout(() => {
    const tbody = document.getElementById('ss-tbody');
    if (tbody && tbody.lastElementChild) {
      const firstCell = tbody.lastElementChild.querySelector('td[data-field]');
      if (firstCell) {
        selectCellElement(firstCell);
        firstCell.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, 50);
}
window.addSpreadsheetRow = addSpreadsheetRow;

function deleteSpreadsheetRow(id, sourceCharId = null, targetId = null, relIndex = null) {
  const activeProj = getActiveProject();
  if (!activeProj) return;
  
  let label = 'แถวนี้';
  if (activeSpreadsheetTab === 'characters') {
    const item = activeProj.characters.find(c => c.id === id);
    label = item ? `ตัวละคร "${item.name}"` : label;
  } else if (activeSpreadsheetTab === 'world') {
    const item = activeProj.worldSettings.find(w => w.id === id);
    label = item ? `ข้อมูลโลก "${item.name}"` : label;
  } else if (activeSpreadsheetTab === 'timeline') {
    const item = activeProj.timelineEvents.find(e => e.id === id);
    label = item ? `เหตุการณ์ "${item.title}"` : label;
  } else if (activeSpreadsheetTab === 'relations') {
    const sChar = activeProj.characters.find(c => c.id === sourceCharId);
    const tChar = activeProj.characters.find(c => c.id === targetId);
    label = `ความสัมพันธ์ระหว่าง "${sChar ? sChar.name : ''}" กับ "${tChar ? tChar.name : ''}"`;
  }
  
  if (confirm(`⚠️ ยืนยันการลบ ${label}?\nการกระทำนี้ไม่สามารถย้อนกลับได้!`)) {
    if (activeSpreadsheetTab === 'characters') {
      deleteCharacter(id);
    } else if (activeSpreadsheetTab === 'world') {
      deleteWorldSetting(id);
    } else if (activeSpreadsheetTab === 'timeline') {
      deleteTimelineEvent(id);
    } else if (activeSpreadsheetTab === 'relations') {
      const char = activeProj.characters.find(c => c.id === sourceCharId);
      if (char && char.relationships) {
        char.relationships.splice(relIndex, 1);
        saveAppState();
      }
    }
    renderAll();
  }
}
window.deleteSpreadsheetRow = deleteSpreadsheetRow;

function selectCellElement(td) {
  if (ssSelectedCell) {
    ssSelectedCell.classList.remove('ss-cell-selected');
  }
  
  if (ssEditingCell && ssEditingCell !== td) {
    closeCellEditor(true);
  }
  
  ssSelectedCell = td;
  td.classList.add('ss-cell-selected');
}

// Global click handler for clearing spreadsheet selections
document.addEventListener('click', (e) => {
  if (activeTab !== 'spreadsheet') return;
  
  const isInsideTable = e.target.closest('#ss-table');
  const isInsidePopover = e.target.closest('.ss-popover');
  const isInsideToolbar = e.target.closest('.ss-toolbar') || e.target.closest('.ss-add-row-bar') || e.target.closest('.ss-stats-bar');
  
  if (!isInsideTable && !isInsidePopover && !isInsideToolbar) {
    closeCellEditor(true);
    if (ssSelectedCell) {
      ssSelectedCell.classList.remove('ss-cell-selected');
      ssSelectedCell = null;
    }
  }
});

function handleCellClick(e) {
  e.stopPropagation();
  const td = e.currentTarget;
  
  if (ssSelectedCell === td) {
    if (ssEditingCell !== td) {
      startCellEdit(td);
    }
  } else {
    selectCellElement(td);
  }
}

function handleCellDblClick(e) {
  e.stopPropagation();
  const td = e.currentTarget;
  selectCellElement(td);
  startCellEdit(td);
}

function startCellEdit(td) {
  if (ssEditingCell === td) return;
  
  if (ssEditingCell) {
    closeCellEditor(true);
  }
  
  ssEditingCell = td;
  const field = td.getAttribute('data-field');
  const type = td.getAttribute('data-type');
  const id = td.getAttribute('data-id');
  const activeProj = getActiveProject();
  if (!activeProj) return;
  
  let item = null;
  if (activeSpreadsheetTab === 'characters') {
    item = activeProj.characters.find(c => c.id === id);
  } else if (activeSpreadsheetTab === 'world') {
    item = activeProj.worldSettings.find(w => w.id === id);
  } else if (activeSpreadsheetTab === 'timeline') {
    item = activeProj.timelineEvents.find(e => e.id === id);
  } else if (activeSpreadsheetTab === 'relations') {
    const sId = td.getAttribute('data-source-id');
    const relIndex = parseInt(td.getAttribute('data-rel-index'));
    const sourceChar = activeProj.characters.find(c => c.id === sId);
    if (sourceChar && sourceChar.relationships) {
      item = sourceChar.relationships[relIndex];
    }
  }
  
  if (!item) return;
  
  let val = '';
  if (activeSpreadsheetTab === 'relations' && field === 'sourceCharId') {
    val = td.getAttribute('data-source-id');
  } else {
    val = item[field];
  }
  ssOriginalValue = val;
  
  if (type === 'color') {
    const input = document.createElement('input');
    input.type = 'color';
    input.className = 'ss-cell-editor';
    input.value = val || '#6366f1';
    
    td.innerHTML = '';
    td.appendChild(input);
    input.focus();
    ssEditingInput = input;
    
    input.addEventListener('change', () => closeCellEditor(true));
  } 
  
  else if (type === 'select') {
    const select = document.createElement('select');
    select.className = 'ss-cell-select-editor';
    
    let options = [];
    if (activeSpreadsheetTab === 'characters' && field === 'role') {
      options = [
        { value: 'Protagonist', label: 'ตัวเอก (Protagonist)' },
        { value: 'Antagonist', label: 'ตัวร้าย (Antagonist)' },
        { value: 'Deuteragonist', label: 'ตัวเอกรอง (Deuteragonist)' },
        { value: 'Supporting', label: 'ตัวละครสนับสนุน (Supporting)' },
        { value: 'Other', label: 'อื่นๆ (Other)' }
      ];
    } else if (activeSpreadsheetTab === 'world' && field === 'type') {
      options = [
        { value: 'Location', label: 'สถานที่ (Location)' },
        { value: 'Faction', label: 'กลุ่ม / องค์กร (Faction)' },
        { value: 'Rules', label: 'กฎ / ระบบเวทมนตร์ (Rules)' },
        { value: 'History', label: 'ประวัติศาสตร์ / Lore (History)' }
      ];
    } else if (activeSpreadsheetTab === 'timeline' && field === 'impact') {
      options = [
        { value: 'Normal', label: 'ทั่วไป (Normal)' },
        { value: 'Major', label: 'สำคัญ (Major)' },
        { value: 'Climax', label: 'จุดสูงสุด (Climax)' }
      ];
    }
    
    options.forEach(o => {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      if (o.value === val) opt.selected = true;
      select.appendChild(opt);
    });
    
    td.innerHTML = '';
    td.appendChild(select);
    select.focus();
    ssEditingInput = select;
    
    select.addEventListener('change', () => closeCellEditor(true));
    select.addEventListener('blur', () => closeCellEditor(true));
  } 
  
  else if (type === 'relation_source' || type === 'relation_target') {
    const select = document.createElement('select');
    select.className = 'ss-cell-select-editor';
    
    const chars = activeProj.characters || [];
    chars.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      if (c.id === val) opt.selected = true;
      select.appendChild(opt);
    });
    
    td.innerHTML = '';
    td.appendChild(select);
    select.focus();
    ssEditingInput = select;
    
    select.addEventListener('change', () => closeCellEditor(true));
    select.addEventListener('blur', () => closeCellEditor(true));
  }
  
  else if (type === 'multiselect_chars' || type === 'multiselect_locs') {
    const displayDiv = td.querySelector('.ss-multi-select-display') || td;
    
    const popover = document.createElement('div');
    popover.className = 'ss-popover';
    
    const selectedIds = val || [];
    
    if (type === 'multiselect_chars') {
      const chars = activeProj.characters || [];
      if (chars.length === 0) {
        popover.innerHTML = '<span class="help-text">ไม่มีรายชื่อตัวละคร</span>';
      } else {
        chars.forEach(c => {
          const isChecked = selectedIds.includes(c.id) ? 'checked' : '';
          const label = document.createElement('label');
          label.innerHTML = `
            <input type="checkbox" value="${c.id}" ${isChecked}>
            <span class="rel-char-dot" style="background-color: ${c.color}; display:inline-block; width:8px; height:8px; border-radius:50%;"></span>
            ${c.name}
          `;
          popover.appendChild(label);
        });
      }
    } else {
      const locations = (activeProj.worldSettings || []).filter(w => w.type === 'Location');
      if (locations.length === 0) {
        popover.innerHTML = '<span class="help-text">ไม่มีข้อมูลสถานที่</span>';
      } else {
        locations.forEach(l => {
          const isChecked = selectedIds.includes(l.id) ? 'checked' : '';
          const label = document.createElement('label');
          label.innerHTML = `
            <input type="checkbox" value="${l.id}" ${isChecked}>
            ${l.name}
          `;
          popover.appendChild(label);
        });
      }
    }
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn-sm';
    saveBtn.style.marginTop = '8px';
    saveBtn.textContent = 'ตกลง';
    saveBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeCellEditor(true);
    });
    popover.appendChild(saveBtn);
    
    td.appendChild(popover);
    ssEditingInput = popover;
  }
  
  else {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'ss-cell-editor';
    input.value = val === '-' ? '' : (val || '');
    
    td.innerHTML = '';
    td.appendChild(input);
    input.focus();
    input.select();
    ssEditingInput = input;
    
    input.addEventListener('blur', () => closeCellEditor(true));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        closeCellEditor(true);
        moveSelection(0, 1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeCellEditor(false);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        closeCellEditor(true);
        moveSelection(1, 0);
      }
    });
  }
}

function closeCellEditor(commit = true) {
  if (!ssEditingCell) return;
  
  const td = ssEditingCell;
  const field = td.getAttribute('data-field');
  const type = td.getAttribute('data-type');
  const id = td.getAttribute('data-id');
  const activeProj = getActiveProject();
  
  let newValue = ssOriginalValue;
  
  if (commit && activeProj) {
    if (type === 'color' || type === 'select' || type === 'relation_source' || type === 'relation_target') {
      newValue = ssEditingInput.value;
    } 
    
    else if (type === 'multiselect_chars' || type === 'multiselect_locs') {
      const checkboxes = ssEditingInput.querySelectorAll('input[type="checkbox"]:checked');
      newValue = Array.from(checkboxes).map(cb => cb.value);
    } 
    
    else {
      newValue = ssEditingInput.value.trim();
    }
  }
  
  ssEditingCell = null;
  ssEditingInput = null;
  
  const valueChanged = JSON.stringify(newValue) !== JSON.stringify(ssOriginalValue);
  
  if (commit && valueChanged && activeProj) {
    if (activeSpreadsheetTab === 'characters') {
      const idx = activeProj.characters.findIndex(c => c.id === id);
      if (idx !== -1) {
        activeProj.characters[idx][field] = newValue;
      }
    } 
    
    else if (activeSpreadsheetTab === 'world') {
      const idx = activeProj.worldSettings.findIndex(w => w.id === id);
      if (idx !== -1) {
        activeProj.worldSettings[idx][field] = newValue;
      }
    } 
    
    else if (activeSpreadsheetTab === 'timeline') {
      const idx = activeProj.timelineEvents.findIndex(e => e.id === id);
      if (idx !== -1) {
        activeProj.timelineEvents[idx][field] = newValue;
      }
    } 
    
    else if (activeSpreadsheetTab === 'relations') {
      const sId = td.getAttribute('data-source-id');
      const relIndex = parseInt(td.getAttribute('data-rel-index'));
      const sourceChar = activeProj.characters.find(c => c.id === sId);
      
      if (sourceChar && sourceChar.relationships) {
        if (field === 'sourceCharId') {
          const relObj = sourceChar.relationships[relIndex];
          const newSourceChar = activeProj.characters.find(c => c.id === newValue);
          
          if (newSourceChar && newSourceChar.id !== sourceChar.id) {
            sourceChar.relationships.splice(relIndex, 1);
            if (!newSourceChar.relationships) newSourceChar.relationships = [];
            newSourceChar.relationships.push(relObj);
          }
        } else {
          sourceChar.relationships[relIndex][field] = newValue;
        }
      }
    }
    
    saveAppState();
    renderAll();
  } else {
    renderSpreadsheet();
  }
}

function moveSelection(colOffset, rowOffset) {
  if (!ssSelectedCell) return;
  
  // Re-bind to the newly rendered cell if it was detached during re-render
  if (!ssSelectedCell.isConnected) {
    const rowId = ssSelectedCell.getAttribute('data-id');
    const field = ssSelectedCell.getAttribute('data-field');
    const sourceId = ssSelectedCell.getAttribute('data-source-id');
    const relIndex = ssSelectedCell.getAttribute('data-rel-index');
    
    let selector = `#ss-tbody td[data-id="${rowId}"][data-field="${field}"]`;
    if (activeSpreadsheetTab === 'relations') {
      selector = `#ss-tbody td[data-source-id="${sourceId}"][data-rel-index="${relIndex}"][data-field="${field}"]`;
    }
    
    const newCell = document.querySelector(selector);
    if (newCell) {
      ssSelectedCell = newCell;
      ssSelectedCell.classList.add('ss-cell-selected'); // Restore selection visual
    } else {
      return; // Cannot relocate cell
    }
  }
  
  const tr = ssSelectedCell.parentElement;
  if (!tr) return;
  const tbody = tr.parentElement;
  if (!tbody) return;
  
  const cells = Array.from(tr.querySelectorAll('td[data-field]'));
  const currentColIndex = cells.indexOf(ssSelectedCell);
  
  let targetColIndex = currentColIndex + colOffset;
  let targetRow = tr;
  
  if (rowOffset !== 0) {
    const rows = Array.from(tbody.rows);
    const currentRowIndex = rows.indexOf(tr);
    const targetRowIndex = currentRowIndex + rowOffset;
    
    if (targetRowIndex >= 0 && targetRowIndex < rows.length) {
      targetRow = rows[targetRowIndex];
    }
  }
  
  const targetCells = Array.from(targetRow.querySelectorAll('td[data-field]'));
  if (targetColIndex >= 0 && targetColIndex < targetCells.length) {
    const targetCell = targetCells[targetColIndex];
    selectCellElement(targetCell);
    targetCell.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

document.addEventListener('keydown', (e) => {
  if (activeTab !== 'spreadsheet') return;
  if (!ssSelectedCell) return;
  if (ssEditingCell) return;
  
  let handled = true;
  switch (e.key) {
    case 'ArrowRight':
      moveSelection(1, 0);
      break;
    case 'ArrowLeft':
      moveSelection(-1, 0);
      break;
    case 'ArrowDown':
      moveSelection(0, 1);
      break;
    case 'ArrowUp':
      moveSelection(0, -1);
      break;
    case 'Enter':
      startCellEdit(ssSelectedCell);
      break;
    case 'Tab':
      e.preventDefault();
      moveSelection(e.shiftKey ? -1 : 1, 0);
      break;
    case 'Delete':
    case 'Backspace':
      const field = ssSelectedCell.getAttribute('data-field');
      const type = ssSelectedCell.getAttribute('data-type');
      if (type !== 'select' && type !== 'color' && type !== 'relation_source' && type !== 'relation_target' && type !== 'multiselect_chars' && type !== 'multiselect_locs') {
        const id = ssSelectedCell.getAttribute('data-id');
        const activeProj = getActiveProject();
        if (activeProj) {
          if (activeSpreadsheetTab === 'characters') {
            const idx = activeProj.characters.findIndex(c => c.id === id);
            if (idx !== -1) activeProj.characters[idx][field] = '';
          } else if (activeSpreadsheetTab === 'world') {
            const idx = activeProj.worldSettings.findIndex(w => w.id === id);
            if (idx !== -1) activeProj.worldSettings[idx][field] = '';
          } else if (activeSpreadsheetTab === 'timeline') {
            const idx = activeProj.timelineEvents.findIndex(e => e.id === id);
            if (idx !== -1) activeProj.timelineEvents[idx][field] = '';
          } else if (activeSpreadsheetTab === 'relations') {
            const sId = ssSelectedCell.getAttribute('data-source-id');
            const relIndex = parseInt(ssSelectedCell.getAttribute('data-rel-index'));
            const sourceChar = activeProj.characters.find(c => c.id === sId);
            if (sourceChar && sourceChar.relationships) {
              sourceChar.relationships[relIndex][field] = '';
            }
          }
          saveAppState();
          renderAll();
        }
      }
      break;
    default:
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        startCellEdit(ssSelectedCell);
        setTimeout(() => {
          if (ssEditingInput && ssEditingInput.type === 'text') {
            ssEditingInput.value = e.key;
          }
        }, 10);
      } else {
        handled = false;
      }
  }
  
  if (handled) {
    e.preventDefault();
  }
});

function exportCurrentSpreadsheet() {
  const activeProj = getActiveProject();
  if (!activeProj) return;
  
  const customCols = (activeProj.customColumns && activeProj.customColumns[activeSpreadsheetTab]) || [];
  
  if (activeSpreadsheetTab === 'characters') {
    const headers = ['id', 'name', 'role', 'desc', 'bio', 'traits', 'color', 'relationships', ...customCols.map(c => c.label)];
    const fields = ['id', 'name', 'role', 'desc', 'bio', 'traits', 'color', 'relationships', ...customCols.map(c => c.key)];
    downloadCSV(convertToCSV(activeProj.characters || [], headers, fields), 'characters.csv');
  } 
  
  else if (activeSpreadsheetTab === 'world') {
    const headers = ['id', 'name', 'type', 'desc', 'tags', ...customCols.map(c => c.label)];
    const fields = ['id', 'name', 'type', 'desc', 'tags', ...customCols.map(c => c.key)];
    downloadCSV(convertToCSV(activeProj.worldSettings || [], headers, fields), 'world_settings.csv');
  } 
  
  else if (activeSpreadsheetTab === 'timeline') {
    const headers = ['id', 'sequence', 'title', 'desc', 'impact', 'characters', 'locations', ...customCols.map(c => c.label)];
    const fields = ['id', 'sequence', 'title', 'desc', 'impact', 'characters', 'locations', ...customCols.map(c => c.key)];
    downloadCSV(convertToCSV(activeProj.timelineEvents || [], headers, fields), 'timeline_events.csv');
  } 
  
  else if (activeSpreadsheetTab === 'relations') {
    const headers = ['source_character_id', 'source_character_name', 'target_character_id', 'target_character_name', 'relation_type', 'description', ...customCols.map(c => c.label)];
    const fields = ['sourceCharId', 'sourceCharName', 'targetId', 'targetCharName', 'type', 'desc', ...customCols.map(c => c.key)];
    
    const rels = [];
    (activeProj.characters || []).forEach(c => {
      if (c.relationships) {
        c.relationships.forEach(r => {
          const target = (activeProj.characters || []).find(tc => tc.id === r.targetId);
          const flatRel = {
            sourceCharId: c.id,
            sourceCharName: c.name,
            targetId: r.targetId,
            targetCharName: target ? target.name : 'ตัวละครถูกลบแล้ว',
            type: r.type,
            desc: r.desc || ''
          };
          customCols.forEach(col => {
            flatRel[col.key] = r[col.key] || '';
          });
          rels.push(flatRel);
        });
      }
    });
    downloadCSV(convertToCSV(rels, headers, fields), 'relationships.csv');
  }
}
window.exportCurrentSpreadsheet = exportCurrentSpreadsheet;

function exportRelationsCSV() {
  const activeProj = getActiveProject();
  if (!activeProj) return '';
  
  const headers = ['source_character_id', 'source_character_name', 'target_character_id', 'target_character_name', 'relation_type', 'description'];
  const fields = ['sourceCharId', 'sourceCharName', 'targetId', 'targetCharName', 'type', 'desc'];
  
  const rels = [];
  (activeProj.characters || []).forEach(c => {
    if (c.relationships) {
      c.relationships.forEach(r => {
        const target = (activeProj.characters || []).find(tc => tc.id === r.targetId);
        rels.push({
          sourceCharId: c.id,
          sourceCharName: c.name,
          targetId: r.targetId,
          targetCharName: target ? target.name : 'ตัวละครถูกลบแล้ว',
          type: r.type,
          desc: r.desc || ''
        });
      });
    }
  });
  
  return convertToCSV(rels, headers, fields);
}

// ----------------------------------------------------
// STORY (SEASONS & EPISODES) RENDER
// ----------------------------------------------------
function renderStory() {
  const container = document.getElementById('story-container');
  container.innerHTML = '';
  
  const activeProj = getActiveProject();
  if (!activeProj || !activeProj.seasons || activeProj.seasons.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><use href="#icon-book-open"/></svg>
        <p>ยังไม่มีข้อมูล Season / Act</p>
        <button class="btn btn-primary" onclick="openSeasonModal()">เริ่มสร้าง Season แรกของคุณ</button>
      </div>
    `;
    return;
  }

  // Sort seasons by order
  const sortedSeasons = [...activeProj.seasons].sort((a, b) => a.order - b.order);

  sortedSeasons.forEach(season => {
    const seasonCard = document.createElement('div');
    seasonCard.className = 'season-card card-panel';
    
    const sortedEpisodes = (season.episodes || []).sort((a, b) => a.order - b.order);
    
    // Build episode HTML
    let epsHtml = '';
    if (sortedEpisodes.length === 0) {
      epsHtml = '<div class="empty-msg" style="margin: 16px 0; font-size: 14px;">ยังไม่มีตอนย่อยใน Season นี้</div>';
    } else {
      epsHtml = '<div class="episode-list">';
      sortedEpisodes.forEach(ep => {
        epsHtml += `
          <div class="episode-item">
            <div class="episode-header">
              <div class="episode-title-area">
                <span class="ep-order">${ep.order}.</span>
                <h4 class="ep-title">${ep.title}</h4>
              </div>
              <div class="card-actions">
                <button class="btn-sm btn-icon" onclick="openEpisodeModal('${season.id}', '${ep.id}')" title="แก้ไข"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-edit"/></svg></button>
                <button class="btn-sm btn-icon danger" onclick="deleteEpisodeItem('${season.id}', '${ep.id}')" title="ลบ"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-trash"/></svg></button>
              </div>
            </div>
            ${ep.desc ? `<p class="ep-desc">${ep.desc}</p>` : ''}
            ${ep.note ? `<div class="ep-note"><strong>Note:</strong> ${ep.note}</div>` : ''}
          </div>
        `;
      });
      epsHtml += '</div>';
    }

    seasonCard.innerHTML = `
      <div class="season-header">
        <div class="season-title-wrap">
          <h3 class="season-title">${season.title}</h3>
          <span class="season-badge">${sortedEpisodes.length} Episodes</span>
        </div>
        <div class="card-actions">
          <button class="btn btn-sm btn-outline" onclick="openEpisodeModal('${season.id}')">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-plus"/></svg> เพิ่ม Episode
          </button>
          <button class="btn-sm btn-icon" onclick="openSeasonModal('${season.id}')" title="แก้ไข"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-edit"/></svg></button>
          <button class="btn-sm btn-icon danger" onclick="deleteSeasonItem('${season.id}')" title="ลบ"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#icon-trash"/></svg></button>
        </div>
      </div>
      ${season.note ? `<div class="season-note"><strong>ขอบเขตเนื้อเรื่อง:</strong> ${season.note}</div>` : ''}
      <div class="season-body">
        ${epsHtml}
      </div>
    `;
    container.appendChild(seasonCard);
  });
}

function openSeasonModal(editId = null) {
  const titleInput = document.getElementById('season-title');
  const noteInput = document.getElementById('season-note');
  const idInput = document.getElementById('season-edit-id');
  const modalTitle = document.getElementById('season-modal-title');

  if (editId) {
    const activeProj = getActiveProject();
    const season = activeProj.seasons.find(s => s.id === editId);
    if (season) {
      titleInput.value = season.title;
      noteInput.value = season.note;
      idInput.value = season.id;
      modalTitle.textContent = 'แก้ไข Season/Act';
    }
  } else {
    titleInput.value = '';
    noteInput.value = '';
    idInput.value = '';
    modalTitle.textContent = 'เพิ่ม Season/Act';
  }
  openModal('modal-season');
}

function handleSeasonSubmit(e) {
  e.preventDefault();
  const editId = document.getElementById('season-edit-id').value;
  const title = document.getElementById('season-title').value.trim();
  const note = document.getElementById('season-note').value.trim();

  if (editId) {
    updateSeason(editId, { title, note });
  } else {
    addSeason({ title, note });
  }
  closeModal('modal-season');
  renderAll();
}

function deleteSeasonItem(id) {
  if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบ Season นี้? (Episode ทั้งหมดภายในจะถูกลบด้วย)')) {
    deleteSeason(id);
    renderAll();
  }
}

function openEpisodeModal(seasonId, editEpId = null) {
  const titleInput = document.getElementById('episode-title');
  const descInput = document.getElementById('episode-desc');
  const noteInput = document.getElementById('episode-note');
  const epIdInput = document.getElementById('episode-edit-id');
  const sIdInput = document.getElementById('episode-season-id');
  const modalTitle = document.getElementById('episode-modal-title');

  sIdInput.value = seasonId;

  if (editEpId) {
    const activeProj = getActiveProject();
    const season = activeProj.seasons.find(s => s.id === seasonId);
    const ep = season.episodes.find(e => e.id === editEpId);
    if (ep) {
      titleInput.value = ep.title;
      descInput.value = ep.desc || '';
      noteInput.value = ep.note || '';
      epIdInput.value = ep.id;
      modalTitle.textContent = 'แก้ไข Episode';
    }
  } else {
    titleInput.value = '';
    descInput.value = '';
    noteInput.value = '';
    epIdInput.value = '';
    modalTitle.textContent = 'เพิ่ม Episode';
  }
  openModal('modal-episode');
}

function handleEpisodeSubmit(e) {
  e.preventDefault();
  const seasonId = document.getElementById('episode-season-id').value;
  const editEpId = document.getElementById('episode-edit-id').value;
  const title = document.getElementById('episode-title').value.trim();
  const desc = document.getElementById('episode-desc').value.trim();
  const note = document.getElementById('episode-note').value.trim();

  if (editEpId) {
    updateEpisode(seasonId, editEpId, { title, desc, note });
  } else {
    addEpisode(seasonId, { title, desc, note });
  }
  closeModal('modal-episode');
  renderAll();
}

function deleteEpisodeItem(seasonId, episodeId) {
  if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบ Episode นี้?')) {
    deleteEpisode(seasonId, episodeId);
    renderAll();
  }
}


