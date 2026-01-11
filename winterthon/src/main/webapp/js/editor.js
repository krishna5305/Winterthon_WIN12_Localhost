/**
 * WINTERTHON | Editor Core (Fixed & Integrated)
 * * Fixes Applied:
 * 1. Table Header Color: Now correctly targets <thead> cells.
 * 2. Scope Buttons: "Entire Row/Col" now toggle correctly and persist.
 * 3. Borders: "No Borders" option now overrides inline styles correctly.
 * 4. Alignment: Fixed logic to apply align/valign to the correct scope.
 * 5. Merging: Added 'Merge Down' (mergeRows) logic.
 */

/* ----------------------------------------
   1. Core Format Engine
   ---------------------------------------- */
function format(command, value = null) {
    const ed = document.getElementById('editor');
    if (ed) ed.focus();
    document.execCommand(command, false, value);
    if (ed) ed.focus();
}

/* ----------------------------------------
   2. Advanced List Handler
   ---------------------------------------- */
function applyListStyle(value) {
    if (!value) return;
    const editor = document.getElementById('editor');
    if (editor) editor.focus();

    if (['decimal', 'lower-alpha', 'upper-alpha', 'lower-roman', 'upper-roman'].includes(value)) {
        document.execCommand('insertOrderedList');
    } else {
        document.execCommand('insertUnorderedList');
    }

    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
        let node = selection.anchorNode;
        while (node && node.id !== 'editor') {
            if (node.tagName === 'UL' || node.tagName === 'OL') {
                node.style.listStyleType = value;
                break;
            }
            node = node.parentNode;
        }
    }

    const sel = document.querySelector('.list-select');
    if (sel) sel.value = "";
}

/* ----------------------------------------
   3. Custom Font Size (Pixels)
   ---------------------------------------- */
function customFontSize(px) {
    if (!px) return;
    const editorEl = document.getElementById('editor');
    if (editorEl) editorEl.focus();
    const selection = window.getSelection();

    try {
        if (selection.rangeCount > 0 && !selection.isCollapsed) {
            document.execCommand('insertHTML', false, `<span style="font-size:${px}">${selection.toString()}</span>`);
        } else {
            const span = document.createElement("span");
            span.style.fontSize = px;
            span.innerHTML = "&#8203;";
            if (selection.rangeCount === 0) {
                const range = document.createRange();
                range.setStart(editorEl, 0);
                range.collapse(true);
                selection.removeAllRanges();
                selection.addRange(range);
            }
            const range = selection.getRangeAt(0);
            range.insertNode(span);
            range.setStart(span, 1);
            range.setEnd(span, 1);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    } catch (err) {
        console.warn("customFontSize error:", err);
    }

    const fontSel = document.querySelector('.font-size');
    if (fontSel) fontSel.value = "";
}

/* ----------------------------------------
   4. Spacing Features
   ---------------------------------------- */
function changeLineHeight(value) {
    const ed = document.getElementById('editor');
    if (ed) ed.style.lineHeight = value;
}
function changeLetterSpacing(value) {
    const ed = document.getElementById('editor');
    if (ed) ed.style.letterSpacing = value;
}

/* ----------------------------------------
   5. Utilities
   ---------------------------------------- */
function insertLink() {
    const url = prompt("Enter URL:", "https://");
    if (url) format('createLink', url);
}
function toggleDarkMode() { document.body.classList.toggle('dark-mode'); }
function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen();
    else if (document.exitFullscreen) document.exitFullscreen();
}

/* ----------------------------------------
   6. Save Simulation
   ---------------------------------------- */
let currentSessionId = null;
function saveToDB() {
    const titleEl = document.getElementById('doc-title');
    const editorEl = document.getElementById('editor');

    let title = titleEl.value.trim();
    const content = editorEl.innerHTML;

    // FORCE NAME FOR UNTITLED
    if (!title || title === "Untitled Document") {
        document.getElementById('new-doc-modal').style.display = 'block';
        return;
    }

    if (!currentSessionId) {
        fetch("create-doc", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `title=${encodeURIComponent(title)}`
        })
        .then(r => {
            if (r.status === 409) throw "DUPLICATE";
            return r.text();
        })
        .then(id => {
            currentSessionId = id;
            saveToDB(); // now save content
        })
        .catch(() => alert("Document name already exists"));
        return;
    }

    document.getElementById('save-status').innerText = "Saving...";

    fetch("save", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `sessionId=${currentSessionId}&title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}`
    })
    .then(() => document.getElementById('save-status').innerText = "Saved")
    .catch(() => document.getElementById('save-status').innerText = "Save Failed");
}

let autoSaveEnabled = true;   // DEFAULT: ON
let autoSaveInterval = null;
const AUTO_SAVE_TIME = 30000; // 30 seconds
function startAutoSave() {
    stopAutoSave(); // safety
    autoSaveInterval = setInterval(() => {
        if (autoSaveEnabled) {
            saveToDB();
        }
    }, AUTO_SAVE_TIME);
}
function stopAutoSave() {
    if (autoSaveInterval) {
        clearInterval(autoSaveInterval);
        autoSaveInterval = null;
    }
}
function toggleAutoSave() {
    const toggleBtn = document.getElementById('autosave-toggle');
    const manualSaveBtn = document.getElementById('manual-save-btn');

    autoSaveEnabled = !autoSaveEnabled;

    toggleBtn.classList.toggle("off", !autoSaveEnabled); // ✅ ADD THIS LINE

    if (autoSaveEnabled) {
        toggleBtn.innerHTML = '<i class="ri-refresh-line"></i> Auto Save: ON';
        manualSaveBtn.style.display = 'none';
        startAutoSave();
    } else {
        toggleBtn.innerHTML = '<i class="ri-refresh-off-line"></i> Auto Save: OFF';
        manualSaveBtn.style.display = 'inline-flex';
        stopAutoSave();
    }
}

function signOut() {
    // Optional: clear session id
    currentSessionId = null;

    // Redirect to login page
    window.location.href = "login.html";
}

/* ----------------------------------------
   7. Security (Anti-Paste)
   ---------------------------------------- */
const editor = document.getElementById('editor');
if (editor) {
    editor.addEventListener('paste', (e) => {
        e.preventDefault();
        const t = document.getElementById('toast');
        if (t) { t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3000); }
    });
}

/* ----------------------------------------
   8. Metrics
   ---------------------------------------- */
if (editor) {
    editor.addEventListener('input', () => {
        const text = editor.innerText.trim();
        const words = text ? text.split(/\s+/).length : 0;
        const wc = document.getElementById('word-count');
        if (wc) wc.innerText = `${words} Words`;
        const status = document.getElementById('save-status');
        if (status) status.innerText = "Unsaved...";
    });
}

/* ----------------------------------------
   Table Helpers / Case / Layout / New Doc
   ---------------------------------------- */
function changeCase(type) {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;
    let text = selection.toString();
    if (type === 'uppercase') text = text.toUpperCase();
    else if (type === 'lowercase') text = text.toLowerCase();
    else if (type === 'capitalize') text = text.replace(/\b\w/g, c => c.toUpperCase());
    document.execCommand('insertText', false, text);
}
function changeMargins(val) { const ed = document.getElementById('editor'); if (ed) ed.style.padding = val; }
function newDocument() {
    const modal = document.getElementById('new-doc-modal');
    modal.style.display = 'block';
}
function closeNewDoc() {
    document.getElementById('new-doc-modal').style.display = 'none';
    document.getElementById('new-doc-title').value = "";
}

function createNewDoc() {
    const title = document.getElementById('new-doc-title').value.trim();
    if (!title) return;

    fetch("create-doc", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `title=${encodeURIComponent(title)}`
    })
    .then(r => {
        if (r.status === 409) throw "DUPLICATE";
        return r.text();
    })
    .then(id => {
        currentSessionId = id;
        document.getElementById('doc-title').value = title;
        document.getElementById('editor').innerHTML = "<p>Start writing...</p>";
        closeNewDoc();
    })
    .catch(() => alert("Document name already exists"));
}




/* ----------------------------------------
   Selection Tracker & Scope State
   ---------------------------------------- */
let activeCell = null;
let formattingScope = 'cell'; // 'cell', 'row', 'col', 'table'

document.addEventListener('click', (e) => {
    const ed = document.getElementById('editor');
    if (!ed) return;
    const tableModal = document.getElementById('table-modal');
    const toolbar = document.querySelector('.toolbar');
    const topBar = document.querySelector('.top-bar');

    // Ignore clicks inside UI panels - DON'T clear activeCell
    if ((tableModal && tableModal.contains(e.target)) ||
        (toolbar && toolbar.contains(e.target)) ||
        (topBar && topBar.contains(e.target))) {
        return; // Keep activeCell unchanged
    }

    const cell = e.target.closest ? e.target.closest('td,th') : null;
    if (cell && ed.contains(cell)) {
        activeCell = cell;
    } else if (!ed.contains(e.target)) {
        // Only clear if clicking outside editor AND outside modals
        activeCell = null;
    }
});


/* ----------------------------------------
   Table Utilities & Engine
   ---------------------------------------- */
function normalizeTable(table) {
    if (!table) return;
    // Ensure THEAD exists
    if (!table.querySelector('thead')) {
        const firstRow = table.querySelector('tr');
        if (firstRow && firstRow.parentElement && firstRow.parentElement.tagName !== 'THEAD') {
            const thead = document.createElement('thead');
            thead.appendChild(firstRow.cloneNode(true));
            firstRow.remove();
            table.insertBefore(thead, table.firstChild);
        }
    }
    // Normalize ColGroups
    let cols = table.querySelectorAll('col');
    const headerCells = table.querySelectorAll('thead th');
    const colCount = headerCells.length || (table.rows[0] ? table.rows[0].cells.length : 0);

    if (!table.querySelector('colgroup')) {
        const colgroup = document.createElement('colgroup');
        for (let i = 0; i < colCount; i++) {
            const col = document.createElement('col');
            col.style.width = (100 / Math.max(1, colCount)) + '%';
            colgroup.appendChild(col);
        }
        table.insertBefore(colgroup, table.firstChild);
    } else {
        cols = table.querySelectorAll('col');
        const colgroup = table.querySelector('colgroup');
        while (cols.length < colCount) {
            const col = document.createElement('col');
            col.style.width = (100 / Math.max(1, colCount)) + '%';
            colgroup.appendChild(col);
            cols = table.querySelectorAll('col');
        }
        while (cols.length > colCount) {
            colgroup.removeChild(cols[cols.length - 1]);
            cols = table.querySelectorAll('col');
        }
    }
    refreshResizerData(table);
}

function refreshResizerData(table) {
    const cols = table.querySelectorAll('col');
    const colCount = cols.length;
    Array.from(table.querySelectorAll('tr')).forEach(row => {
        Array.from(row.cells).forEach((cell, ci) => {
            const cr = cell.querySelector('.col-resizer');
            if (cr) cr.dataset.col = Math.min(ci, Math.max(0, colCount - 1));
        });
    });
    const thead = table.querySelector('thead');
    if (thead) {
        Array.from(thead.querySelectorAll('th')).forEach((th, idx) => {
            const cr = th.querySelector('.col-resizer');
            if (cr) cr.dataset.col = idx;
        });
    }
}

function removeDuplicateHeaders(table) {
    if (!table) return;
    const thead = table.querySelector('thead');
    const firstTbodyRow = table.querySelector('tbody tr');
    if (!thead || !firstTbodyRow) return;
    const theadRow = thead.querySelector('tr');
    if (theadRow && firstTbodyRow && theadRow.innerHTML.trim() === firstTbodyRow.innerHTML.trim()) firstTbodyRow.remove();
}

function insertTable() {
    const rows = parseInt(prompt("Rows:", "3") || 3, 10);
    const cols = parseInt(prompt("Cols:", "3") || 3, 10);

    let html = '<table class="table-standard" style="table-layout:fixed; width:100%; border:1px solid var(--border); border-collapse:collapse;">';
    html += '<colgroup>';
    for (let c = 0; c < cols; c++) html += `<col style="width:${Math.floor(100/cols)}%;">`;
    html += '</colgroup>';
    html += '<thead><tr>';
    for (let j = 0; j < cols; j++) html += `<th style="border:1px solid var(--border); padding:8px;">&nbsp;<div class="col-resizer" data-col="${j}"></div></th>`;
    html += '</tr></thead>';
    html += '<tbody>';
    for (let r = 0; r < rows - 1; r++) {
        html += '<tr>';
        for (let c = 0; c < cols; c++) {
            html += `<td style="border:1px solid var(--border); padding:8px;">&nbsp;<div class="col-resizer" data-col="${c}"></div><div class="row-resizer"></div></td>`;
        }
        html += '</tr>';
    }
    html += '</tbody></table><p></p>';

    const ed = document.getElementById('editor');
    if (!ed) return;
    ed.focus();
    document.execCommand('insertHTML', false, html);
    const table = ed.querySelector('table.table-standard:last-of-type');
    normalizeTable(table);
    removeDuplicateHeaders(table);
    initResizers();
}

/* ----------------------------------------
   Modal Scope Helpers & Focus Management
   ---------------------------------------- */
function selectScope(scope) {
    const modal = document.getElementById('table-modal');

    // Toggle logic: if clicking the active one, turn it off (return to cell mode)
    if (formattingScope === scope) {
        formattingScope = 'cell';
    } else {
        formattingScope = scope;
    }

    if (modal) modal._scope = formattingScope;

    // FIX: Explicitly toggle visual classes for buttons
    const rowBtn = document.getElementById('btn-scope-row');
    const colBtn = document.getElementById('btn-scope-col');

    if (rowBtn) {
        if (formattingScope === 'row') rowBtn.classList.add('active-scope');
        else rowBtn.classList.remove('active-scope');
    }
    if (colBtn) {
        if (formattingScope === 'col') colBtn.classList.add('active-scope');
        else colBtn.classList.remove('active-scope');
    }
}

function _getModalTableContext() {
    const modal = document.getElementById('table-modal');
    let table = null, cell = null, scope = formattingScope || 'cell';
    
    if (modal && modal.style.display === 'block') {
        table = modal._tableRef || null;
        cell = modal._cellRef || activeCell; // Fallback to activeCell
        scope = modal._scope || scope;
    }
    
    // Fallbacks if modal refs are missing
    if (!table) table = getActiveTable();
    if (!cell) cell = activeCell;
    
    return { table, cell, scope, modal };
}



/* Clear previously applied winter focus highlights in a table */
function _clearWinterFocus(table) {
    if (!table) return;
    const marked = table.querySelectorAll('[data-winter-focus="1"]');
    marked.forEach(el => {
        el.style.removeProperty('background-color');
        el.style.removeProperty('outline');
        el.style.removeProperty('box-shadow');
        el.removeAttribute('data-winter-focus');
    });
}

/* Apply a subtle focus style to provided elements (cells) */
function _applyFocusToCells(cells) {
    if (!cells || !cells.length) return;
    cells.forEach(cell => {
        cell.setAttribute('data-winter-focus', '1');
        cell.style.setProperty('background-color', 'rgba(216,67,21,0.06)', 'important');
        cell.style.setProperty('outline', '2px solid rgba(216,67,21,0.10)', 'important');
    });
}

/**
 * updateTableStyles - FIXED VERSION
 * Applies styles correctly based on scope and handles borders robustly.
 */
function updateTableStyles() {
    const { table, cell, scope, modal } = _getModalTableContext();
    if (!table) {
        alert("No table selected.");
        return;
    }

    // Elements
    const hColorEl = document.getElementById('table-header-color');
    const bWidthEl = document.getElementById('table-border-width');
    const bStyleEl = document.getElementById('table-border-style');
    const noBordersCb = document.querySelector('input[value="table-no-borders"]');
    const zebraCb = document.querySelector('input[value="table-zebra"]');

    const hColor = hColorEl ? hColorEl.value : null;
    const bWidth = bWidthEl ? bWidthEl.value : '1px';
    const bStyle = bStyleEl ? bStyleEl.value : 'solid';
    const isNoBorders = noBordersCb ? noBordersCb.checked : false;

    // 1. Handle Borders (FIX: Toggle class vs Inline styles)
    if (isNoBorders) {
        table.classList.add('table-no-borders');
        table.style.border = "";
        table.querySelectorAll('td, th').forEach(c => c.style.border = "");
    } else {
        table.classList.remove('table-no-borders');
        // Apply inline styles to ensure visibility
        const borderString = `${bWidth} ${bStyle} var(--border)`;
        table.style.border = borderString;
        table.querySelectorAll('th, td').forEach(c => {
            c.style.border = borderString;
            c.style.borderColor = 'var(--border)';
        });
    }

    // 2. Handle Options (Zebra, etc.)
	document.querySelectorAll('.align-group button').forEach(btn => {
	    btn.addEventListener('click', (e) => {
	        e.preventDefault();
	        e.stopPropagation(); // Prevent bubbling
	        const align = btn.dataset.align || null;
	        const valign = btn.dataset.valign || null;
	        applyTableAlignment({ align, valign });
	    });
	});


    // 3. Handle Header Color (FIX: Target THEAD correctly)
    const thead = table.querySelector('thead');
    if (thead && hColor) {
        const headers = Array.from(thead.querySelectorAll('th'));
        const colIndex = cell ? cell.cellIndex : 0;

        if (scope === 'col') {
            // Only color specific column header
            if (headers[colIndex]) {
                headers[colIndex].style.backgroundColor = hColor;
                headers[colIndex].style.color = '#ffffff';
            }
        } else {
            // For 'row' (if header selected), 'table', or 'cell' -> Color all headers
            // (Standard behavior: Row scope usually implies styling that specific row, 
            // but for header configuration, usually users want the whole header row colored)
            headers.forEach(th => {
                th.style.backgroundColor = hColor;
                th.style.color = '#ffffff';
            });
        }
    }

    // 4. Visual Focus (Winter Focus)
    _clearWinterFocus(table);
    if (modal) {
        modal.style.display = 'none';
        // Reset Scope
        formattingScope = 'cell';
        selectScope('cell'); 
    }
    normalizeTable(table);
    initResizers();
}

/**
 * applyTableAlignment - FIXED VERSION
 * correctly gathers cells based on scope (row/col/table).
 */
function applyTableAlignment({ align = null, valign = null }) {
    const { table, cell, scope } = _getModalTableContext();
    if (!table) return;

    // remove old focus
    _clearWinterFocus(table);

    const collectTargets = () => {
        if (scope === 'table') {
            return Array.from(table.querySelectorAll('th, td'));
        }
        if (scope === 'row' && cell) {
            return Array.from(cell.parentElement.cells);
        }
        if (scope === 'col' && cell) {
            const idx = cell.cellIndex;
            const colCells = [];
            Array.from(table.rows).forEach(r => {
                if (r.cells[idx]) colCells.push(r.cells[idx]);
            });
            return colCells;
        }
        return cell ? [cell] : [];
    };

    const targets = collectTargets();

    targets.forEach(td => {
        if (align) td.style.setProperty('text-align', align, 'important');
        if (valign) td.style.setProperty('vertical-align', valign, 'important');
    });

    _applyFocusToCells(targets);
}

/* ----------------------------------------
   Structural Actions (Fixed Add/Merge Logic)
   ---------------------------------------- */
function tableAction(type) {
    const { table, cell, scope, modal } = _getModalTableContext();
    if (!table) { alert("Select a table cell."); return; }

    const colsCount = () => {
        const cg = table.querySelector('colgroup');
        if (cg) return cg.children.length;
        return table.rows[0] ? table.rows[0].cells.length : 0;
    };

    let tbody = table.tBodies[0];
    if (!tbody) tbody = table.createTBody();

    // Determine current position
    let refRow = (cell && cell.parentElement && cell.parentElement.parentElement === tbody) ? cell.parentElement : tbody.rows[tbody.rows.length - 1];
    const refRowIndex = refRow ? refRow.sectionRowIndex : (tbody.rows.length - 1);
    const cellIndex = cell ? cell.cellIndex : (colsCount() - 1);

    // Helper to copy styles
    const copyStyles = (source, target) => {
        if (!source || !target) return;
        target.style.textAlign = source.style.textAlign;
        target.style.verticalAlign = source.style.verticalAlign;
        target.style.border = source.style.border;
        target.style.padding = source.style.padding;
    };

    switch (type) {
        case 'addRow': {
            const newRow = tbody.insertRow(refRowIndex + 1);
            const cols = colsCount();
            const sourceRow = tbody.rows[refRowIndex]; 
            
            for (let c = 0; c < cols; c++) {
                const newCell = newRow.insertCell(c);
                newCell.innerHTML = `&nbsp;<div class="col-resizer" data-col="${c}"></div><div class="row-resizer"></div>`;
                // INHERIT STYLES
                if (sourceRow && sourceRow.cells[c]) {
                    copyStyles(sourceRow.cells[c], newCell);
                } else {
                    newCell.style.border = '1px solid var(--border)';
                }
            }
            break;
        }
        case 'addCol': {
            let cg = table.querySelector('colgroup');
            const existingCols = colsCount();
            if (!cg) return;
            
            const insertPos = cellIndex + 1;
            const newCol = document.createElement('col');
            newCol.style.width = (100 / (existingCols + 1)) + '%';
            cg.insertBefore(newCol, cg.children[insertPos] || null);

            Array.from(table.rows).forEach(row => {
                const targetIndex = Math.min(insertPos, row.cells.length);
                const sourceCell = row.cells[Math.max(0, insertPos - 1)]; 
                
                let newCell;
                if (row.parentElement.tagName === 'THEAD') {
                    newCell = document.createElement('th');
                    newCell.innerHTML = `&nbsp;<div class="col-resizer" data-col="${insertPos}"></div>`;
                    if (sourceCell) newCell.style.cssText = sourceCell.style.cssText;
                } else {
                    newCell = document.createElement('td');
                    newCell.innerHTML = `&nbsp;<div class="col-resizer" data-col="${insertPos}"></div><div class="row-resizer"></div>`;
                    if (sourceCell) copyStyles(sourceCell, newCell);
                }
                
                if (targetIndex >= row.cells.length) row.appendChild(newCell);
                else row.insertBefore(newCell, row.cells[targetIndex]);
            });
            break;
        }
        case 'deleteRow': {
            if (tbody.rows.length > 1) refRow.remove();
            else alert("Cannot delete the last row.");
            break;
        }
        case 'deleteCol': {
            const cg = table.querySelector('colgroup');
            if (cg && cg.children.length > 1) cg.children[cellIndex].remove();
            Array.from(table.rows).forEach(r => { if(r.cells[cellIndex]) r.cells[cellIndex].remove(); });
            break;
        }
        case 'mergeCols': {
            if (!cell) return;
            const nextCell = cell.nextElementSibling;
            if (nextCell) {
                cell.colSpan = (cell.colSpan || 1) + (nextCell.colSpan || 1);
                nextCell.remove();
            }
            break;
        }
        case 'mergeRows': {
            // FIX: Added Merge Down Logic
            if (!cell) return;
            const parentRow = cell.parentElement;
            const nextRow = parentRow.nextElementSibling;
            if (nextRow) {
                const cellBelow = nextRow.cells[cell.cellIndex];
                if (cellBelow) {
                    cell.rowSpan = (cell.rowSpan || 1) + (cellBelow.rowSpan || 1);
                    cellBelow.remove();
                }
            }
            break;
        }
        case 'deleteTable': {
            if (confirm("Permanently delete this table?")) {
                if (modal) modal.style.display = 'none';
                table.remove();
            }
            break;
        }
    }
    normalizeTable(table);
    initResizers();
}

/* ----------------------------------------
   Init Resizers
   ---------------------------------------- */
function initResizers() {
    const ed = document.getElementById('editor');
    if (!ed) return;

    document.onmousemove = null;
    document.onmouseup = null;

    ed.querySelectorAll('.col-resizer').forEach(r => {
        r.onmousedown = function(e) {
            e.preventDefault();
            const table = this.closest('table');
            if (!table) return;
            normalizeTable(table);

            const colIndex = parseInt(this.dataset.col, 10);
            const cols = table.querySelectorAll('col');
            const col = cols[colIndex];
            if (!col) return;

            const startX = e.clientX;
            const startWidth = col.getBoundingClientRect().width;

            document.onmousemove = function(ev) {
                const delta = ev.clientX - startX;
                const newWidth = Math.max(30, startWidth + delta);
                col.style.width = newWidth + 'px';
            };
            document.onmouseup = function() { document.onmousemove = document.onmouseup = null; };
        };
    });

    ed.querySelectorAll('.row-resizer').forEach(r => {
        r.onmousedown = function(e) {
            e.preventDefault();
            const cell = this.parentElement;
            if (!cell) return;
            const row = cell.parentElement;
            if (!row) return;

            const startY = e.clientY;
            const startHeight = row.getBoundingClientRect().height;

            document.onmousemove = function(ev) {
                const delta = ev.clientY - startY;
                const newHeight = Math.max(20, startHeight + delta);
                row.style.height = newHeight + 'px';
            };
            document.onmouseup = function() { document.onmousemove = document.onmouseup = null; };
        };
    });
}

function normalizeAllTablesInEditor() {
    const ed = document.getElementById('editor');
    if (!ed) return;
    const tables = ed.querySelectorAll('table');
    tables.forEach(t => normalizeTable(t));
    initResizers();
}

/* ----------------------------------------
   Fetch / Load Documents
   ---------------------------------------- */
   function fetchDocuments() {
       fetch("fetch-docs")
           .then(r => r.json())
           .then(list => openDocumentModal(list))
           .catch(err => console.error(err));
   }
   function openDocumentModal(list) {
       const modal = document.getElementById('open-doc-modal');
       const container = document.getElementById('doc-list');
       container.innerHTML = "";

       list.forEach(doc => {
           const row = document.createElement('div');
           row.className = "doc-item";

           row.innerHTML = `
               <div class="doc-meta">
                   <span class="doc-title">${doc.title}</span>
               </div>
               <div style="display:flex; gap:8px;">
                   <button class="btn-primary btn-open">Open</button>
                   <button class="btn-danger btn-delete">
                       <i class="ri-delete-bin-line"></i>
                   </button>
               </div>
           `;

           // OPEN
           row.querySelector(".btn-open").addEventListener("click", () => {
               openByName(doc.title.trim());
           });

           // DELETE
           row.querySelector(".btn-delete").addEventListener("click", () => {
               confirmDeleteDoc(doc.id, doc.title);
           });

           container.appendChild(row);
       });

       modal.style.display = 'block';
   }
   function confirmDeleteDoc(docId, title) {
       const ok = confirm(`Delete document "${title}"?\nThis action cannot be undone.`);
       if (!ok) return;

       fetch("delete-doc", {
           method: "POST",
           headers: { "Content-Type": "application/x-www-form-urlencoded" },
           body: `id=${docId}`
       })
       .then(r => {
           if (!r.ok) throw new Error();
           return r.text();
       })
       .then(() => {
           // If currently open doc is deleted
           if (currentSessionId == docId) {
               currentSessionId = null;
               document.getElementById('doc-title').value = "Untitled Document";
               document.getElementById('editor').innerHTML = "<p>Start writing...</p>";
               document.getElementById('save-status').innerText = "Document deleted";
           }

           // Refresh list
           fetchDocuments();
       })
       .catch(() => alert("Failed to delete document"));
   }


   function openByName(title) {

       fetch(`load-doc-by-title?title=${encodeURIComponent(title.trim())}`)
           .then(r => {
               if (!r.ok) throw new Error("NOT_FOUND");
               return r.json();
           })
           .then(doc => {
               closeOpenDocModal();

               currentSessionId = doc.id;
               document.getElementById('doc-title').value = doc.title;
               document.getElementById('editor').innerHTML = doc.content;
               document.getElementById('save-status').innerText = "Document loaded";

               normalizeAllTablesInEditor();
           })
           .catch(() => {
               alert("Document not found");
           });
   }






   function closeOpenDocModal() {
       const modal = document.getElementById('open-doc-modal');
       if (modal) modal.style.display = 'none';
   }


   function openByInputName() {
       const input = document.getElementById("open-doc-name");
       const title = input.value.trim();

       if (!title) {
           alert("Enter a document name");
           return;
       }

       openByName(title);
   }

/* ----------------------------------------
   Active Table Detector
   ---------------------------------------- */
function getActiveTable() {
    if (!activeCell) return null;
    let node = activeCell;
    while (node && node.id !== 'editor') {
        if (node.tagName === 'TABLE') return node;
        node = node.parentNode;
    }
    return null;
}

/* ----------------------------------------
   Toggle Table Modal (Fixed Sync)
   ---------------------------------------- */
function toggleTableModal() {
    const modal = document.getElementById('table-modal');
    const table = getActiveTable();
    if (!modal) return;
    
    // If open, close it
    if (modal.style.display === 'block') {
        modal._tableRef = null;
        modal._cellRef = null;
        modal._scope = 'cell';
        modal.style.display = 'none';
        return;
    }

    if (!table) { alert("Please click inside a table cell first."); return; }
    
    // Set Context
    modal._tableRef = table;
    modal._cellRef = activeCell;
    modal._scope = formattingScope || 'cell';
    
    // SYNC Checkboxes
    document.querySelectorAll('.table-opt').forEach(cb => { 
        if (cb && cb.value) cb.checked = table.classList.contains(cb.value); 
    });

    // SYNC Scope Buttons
    const rowBtn = document.getElementById('btn-scope-row');
    const colBtn = document.getElementById('btn-scope-col');
    if (rowBtn) {
        if (formattingScope === 'row') rowBtn.classList.add('active-scope');
        else rowBtn.classList.remove('active-scope');
    }
    if (colBtn) {
        if (formattingScope === 'col') colBtn.classList.add('active-scope');
        else colBtn.classList.remove('active-scope');
    }

    modal.style.display = 'block';
}

/* ----------------------------------------
   Make modal draggable
   ---------------------------------------- */
function makeModalDraggable(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    const header = modal.querySelector('h4');
    if (!header) return;
    let startX = 0, startY = 0;
    header.onmousedown = (e) => {
        e.preventDefault();
        startX = e.clientX - modal.offsetLeft;
        startY = e.clientY - modal.offsetTop;
        document.onmousemove = (ev) => {
            modal.style.left = (ev.clientX - startX) + 'px';
            modal.style.top = (ev.clientY - startY) + 'px';
            modal.style.transform = 'none';
        };
        document.onmouseup = () => { document.onmousemove = document.onmouseup = null; };
    };
}

/* ----------------------------------------
   Init on load
   ---------------------------------------- */
window.addEventListener('DOMContentLoaded', () => {
    const ed = document.getElementById('editor');
    if (ed) ed.focus();
    initResizers();
    makeModalDraggable('table-modal');

    const rowBtn = document.getElementById('btn-scope-row');
    const colBtn = document.getElementById('btn-scope-col');
    if (rowBtn) rowBtn.addEventListener('click', () => selectScope('row'));
    if (colBtn) colBtn.addEventListener('click', () => selectScope('col'));

    const applyBtn = document.querySelector('#table-modal .btn-primary');
    if (applyBtn) applyBtn.addEventListener('click', updateTableStyles);
    
    // Alignment buttons - Fixed event listener logic
    document.querySelectorAll('.align-group button').forEach(btn => {
        btn.addEventListener('click', () => {
            const align = btn.dataset.align || null;
            const valign = btn.dataset.valign || null;
            applyTableAlignment({ align, valign });
        });
    });
	// Start auto save by default
	startAutoSave();

});