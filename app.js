/* =============================================
   ATTEND EASE — Student Attendance System
   Data stored in localStorage
   ============================================= */

// ===== AUTH =====
const Auth = {
  getSession() {
    const s = sessionStorage.getItem('sas_session') || localStorage.getItem('sas_session');
    return s ? JSON.parse(s) : null;
  },
  logout() {
    sessionStorage.removeItem('sas_session');
    localStorage.removeItem('sas_session');
    window.location.href = 'login.html';
  },
};

// Guard: redirect to login if not authenticated
(function authGuard() {
  if (!Auth.getSession()) window.location.href = 'login.html';
})();

// ===== DATA LAYER =====
const DB = {
  getStudents() { return JSON.parse(localStorage.getItem('sas_students') || '[]'); },
  saveStudents(data) { localStorage.setItem('sas_students', JSON.stringify(data)); },
  getAttendance() { return JSON.parse(localStorage.getItem('sas_attendance') || '{}'); },
  saveAttendance(data) { localStorage.setItem('sas_attendance', JSON.stringify(data)); },
};

// ===== DATE HELPERS =====
const today = () => new Date().toISOString().slice(0, 10);
const formatDate = (d) => {
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
};
const shortDate = (d) => {
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  renderUserInfo();
  setDates();
  bindNav();
  bindSidebar();
  bindLogout();
  loadPage('dashboard');
  populateFilterStudents();
  setDefaultFilterDates();
});

function renderUserInfo() {
  const user = Auth.getSession();
  if (!user) return;
  const initial = user.name.charAt(0).toUpperCase();
  document.getElementById('userAvatarSidebar').textContent = initial;
  document.getElementById('userNameSidebar').textContent = user.name;
  document.getElementById('userEmailSidebar').textContent = user.email;
  document.getElementById('topbarAvatar').textContent = initial;
  document.getElementById('topbarUserName').textContent = user.name.split(' ')[0];
}

function bindLogout() {
  document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm('Are you sure you want to log out?')) Auth.logout();
  });
}

function setDates() {
  const d = formatDate(today());
  document.getElementById('sidebarDate').textContent = d;
  document.getElementById('topDate').textContent = d;
  document.getElementById('todaySummaryDate').textContent = shortDate(today());
  document.getElementById('attendanceDate').value = today();
}

// ===== NAV =====
function bindNav() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      const page = item.dataset.page;
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      loadPage(page);
    });
  });
}

function loadPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.getElementById('page-' + page).classList.remove('hidden');
  const titles = { dashboard: 'Dashboard', students: 'Students', attendance: 'Mark Attendance', reports: 'Reports' };
  document.getElementById('topbarTitle').textContent = titles[page] || page;

  if (page === 'dashboard') renderDashboard();
  if (page === 'students') renderStudentsPage();
  if (page === 'attendance') renderAttendancePage();
  if (page === 'reports') renderReports();
}

// ===== SIDEBAR TOGGLE =====
function bindSidebar() {
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('main');
  const toggle = document.getElementById('sidebarToggle');
  const menuBtn = document.getElementById('menuBtn');

  const doToggle = () => {
    sidebar.classList.toggle('collapsed');
    main.classList.toggle('expanded');
  };
  toggle.addEventListener('click', doToggle);
  menuBtn.addEventListener('click', doToggle);
}

// ===== DASHBOARD =====
function renderDashboard() {
  const students = DB.getStudents();
  const att = DB.getAttendance();
  const todayRec = att[today()] || {};

  const presentCount = Object.values(todayRec).filter(s => s === 'present').length;
  const absentCount = Object.values(todayRec).filter(s => s === 'absent').length;
  const markedCount = Object.values(todayRec).length;
  const rate = students.length ? Math.round((presentCount / students.length) * 100) : 0;

  document.getElementById('stat-total').textContent = students.length;
  document.getElementById('stat-present').textContent = presentCount;
  document.getElementById('stat-absent').textContent = absentCount;
  document.getElementById('stat-rate').textContent = rate + '%';

  // Today's summary
  const summaryEl = document.getElementById('todaySummary');
  if (!markedCount || !students.length) {
    summaryEl.innerHTML = '<div class="no-data"><i class="fas fa-clipboard"></i><p>No attendance marked today</p></div>';
  } else {
    summaryEl.innerHTML = students.map(s => {
      const status = todayRec[s.id] || 'not-marked';
      const badge = status === 'present' ? 'badge-present' : status === 'absent' ? 'badge-absent' : status === 'late' ? 'badge-late' : '';
      const label = status === 'not-marked' ? '<span style="color:var(--text-muted)">—</span>' : `<span class="badge ${badge}">${status}</span>`;
      return `<div class="summary-item"><span>${s.name} <small style="color:var(--text-muted)">${s.roll}</small></span>${label}</div>`;
    }).join('');
  }

  // Recent activity (last 5 dated records)
  const recentEl = document.getElementById('recentActivity');
  const dates = Object.keys(att).sort((a, b) => b.localeCompare(a)).slice(0, 5);
  if (!dates.length) {
    recentEl.innerHTML = '<div class="no-data"><i class="fas fa-history"></i><p>No recent activity</p></div>';
  } else {
    recentEl.innerHTML = dates.map(d => {
      const rec = att[d];
      const p = Object.values(rec).filter(v => v === 'present').length;
      const total = students.length;
      const pct = total ? Math.round((p / total) * 100) : 0;
      const color = pct >= 75 ? 'var(--green)' : pct >= 50 ? 'var(--yellow)' : 'var(--red)';
      return `
        <div class="recent-item">
          <div class="recent-icon" style="background:${pct >= 75 ? 'var(--green-light)' : pct >= 50 ? 'var(--yellow-light)' : 'var(--red-light)'}">
            <i class="fas fa-calendar-check" style="color:${color}"></i>
          </div>
          <div class="recent-text">
            <strong>${shortDate(d)}</strong>
            <small>${p} / ${total} present (${pct}%)</small>
          </div>
        </div>`;
    }).join('');
  }
}

// ===== STUDENTS PAGE =====
function renderStudentsPage() {
  const students = DB.getStudents();
  renderStudentTable(students);
  document.getElementById('studentCount').textContent = students.length + ' student' + (students.length !== 1 ? 's' : '');

  // Search
  document.getElementById('studentSearch').oninput = function () {
    const q = this.value.toLowerCase();
    const filtered = DB.getStudents().filter(s =>
      s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q) || (s.class || '').toLowerCase().includes(q)
    );
    renderStudentTable(filtered);
  };

  document.getElementById('addStudentBtn').onclick = () => openAddModal();
}

function renderStudentTable(students) {
  const att = DB.getAttendance();
  const tbody = document.getElementById('studentTableBody');
  if (!students.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="no-data-row"><i class="fas fa-user-slash"></i> No students found</td></tr>';
    return;
  }
  tbody.innerHTML = students.map((s, i) => {
    const pct = getStudentAttendancePct(s.id, att);
    const color = pct >= 75 ? 'var(--green)' : pct >= 50 ? 'var(--yellow)' : 'var(--red)';
    return `
      <tr>
        <td>${i + 1}</td>
        <td>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="avatar" style="width:32px;height:32px;font-size:13px">${s.name.charAt(0).toUpperCase()}</div>
            <div>
              <div style="font-weight:600">${escHtml(s.name)}</div>
              ${s.email ? `<div style="color:var(--text-muted);font-size:11px">${escHtml(s.email)}</div>` : ''}
            </div>
          </div>
        </td>
        <td>${escHtml(s.roll)}</td>
        <td>${escHtml(s.class || '—')}</td>
        <td>
          <div style="display:flex;align-items:center;gap:10px;min-width:120px">
            <span style="font-weight:700;color:${color};min-width:36px">${pct}%</span>
            <div class="attendance-bar" style="flex:1"><div class="attendance-bar-fill" style="width:${pct}%;background:${color}"></div></div>
          </div>
        </td>
        <td>
          <div style="display:flex;gap:6px">
            <button class="btn btn-sm btn-icon btn-edit" onclick="openEditModal('${s.id}')"><i class="fas fa-pen"></i></button>
            <button class="btn btn-sm btn-icon btn-del" onclick="openDeleteModal('${s.id}')"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

function getStudentAttendancePct(id, att) {
  const dates = Object.keys(att);
  if (!dates.length) return 0;
  let present = 0, total = 0;
  dates.forEach(d => { if (att[d][id]) { total++; if (att[d][id] === 'present') present++; } });
  return total ? Math.round((present / total) * 100) : 0;
}

// ===== ADD/EDIT STUDENT MODAL =====
function openAddModal() {
  document.getElementById('modalTitle').textContent = 'Add New Student';
  document.getElementById('editStudentId').value = '';
  document.getElementById('studentName').value = '';
  document.getElementById('studentRoll').value = '';
  document.getElementById('studentClass').value = '';
  document.getElementById('studentEmail').value = '';
  document.getElementById('addStudentModal').classList.remove('hidden');
  document.getElementById('studentName').focus();
}

function openEditModal(id) {
  const s = DB.getStudents().find(x => x.id === id);
  if (!s) return;
  document.getElementById('modalTitle').textContent = 'Edit Student';
  document.getElementById('editStudentId').value = s.id;
  document.getElementById('studentName').value = s.name;
  document.getElementById('studentRoll').value = s.roll;
  document.getElementById('studentClass').value = s.class || '';
  document.getElementById('studentEmail').value = s.email || '';
  document.getElementById('addStudentModal').classList.remove('hidden');
  document.getElementById('studentName').focus();
}

document.getElementById('closeModal').onclick =
document.getElementById('cancelModal').onclick = () => document.getElementById('addStudentModal').classList.add('hidden');

document.getElementById('addStudentModal').addEventListener('click', e => {
  if (e.target === document.getElementById('addStudentModal')) document.getElementById('addStudentModal').classList.add('hidden');
});

document.getElementById('saveStudent').onclick = () => {
  const name = document.getElementById('studentName').value.trim();
  const roll = document.getElementById('studentRoll').value.trim();
  const cls  = document.getElementById('studentClass').value.trim();
  const email = document.getElementById('studentEmail').value.trim();
  const editId = document.getElementById('editStudentId').value;

  if (!name) { shakeInput('studentName'); return; }
  if (!roll)  { shakeInput('studentRoll'); return; }

  const students = DB.getStudents();
  const dupRoll = students.find(s => s.roll === roll && s.id !== editId);
  if (dupRoll) { showToast('Roll number already exists!', true); return; }

  if (editId) {
    const idx = students.findIndex(s => s.id === editId);
    if (idx !== -1) { students[idx] = { ...students[idx], name, roll, class: cls, email }; }
  } else {
    students.push({ id: genId(), name, roll, class: cls, email, createdAt: Date.now() });
  }

  DB.saveStudents(students);
  document.getElementById('addStudentModal').classList.add('hidden');
  renderStudentsPage();
  populateFilterStudents();
  showToast(editId ? 'Student updated!' : 'Student added!');
};

// ===== DELETE STUDENT =====
let pendingDeleteId = null;

function openDeleteModal(id) {
  const s = DB.getStudents().find(x => x.id === id);
  if (!s) return;
  pendingDeleteId = id;
  document.getElementById('deleteStudentName').textContent = s.name;
  document.getElementById('deleteModal').classList.remove('hidden');
}

document.getElementById('closeDeleteModal').onclick =
document.getElementById('cancelDelete').onclick = () => { document.getElementById('deleteModal').classList.add('hidden'); pendingDeleteId = null; };

document.getElementById('confirmDelete').onclick = () => {
  if (!pendingDeleteId) return;
  const students = DB.getStudents().filter(s => s.id !== pendingDeleteId);
  DB.saveStudents(students);
  // remove from attendance
  const att = DB.getAttendance();
  Object.keys(att).forEach(d => { delete att[d][pendingDeleteId]; });
  DB.saveAttendance(att);
  pendingDeleteId = null;
  document.getElementById('deleteModal').classList.add('hidden');
  renderStudentsPage();
  populateFilterStudents();
  showToast('Student deleted.');
};

// ===== ATTENDANCE PAGE =====
function renderAttendancePage() {
  const dateInput = document.getElementById('attendanceDate');
  renderAttendanceList(dateInput.value);
  dateInput.onchange = () => renderAttendanceList(dateInput.value);

  document.getElementById('markAllPresent').onclick = () => setAllStatus('present');
  document.getElementById('markAllAbsent').onclick = () => setAllStatus('absent');
  document.getElementById('saveAttendanceBtn').onclick = saveAttendance;
}

let currentAttSession = {};

function renderAttendanceList(date) {
  const students = DB.getStudents();
  const att = DB.getAttendance();
  const existing = att[date] || {};
  currentAttSession = { ...existing };

  const container = document.getElementById('attendanceList');
  if (!students.length) {
    container.innerHTML = '<div class="no-data"><i class="fas fa-user-slash"></i><p>No students to show. Add students first.</p></div>';
    return;
  }

  container.innerHTML = students.map(s => {
    const status = currentAttSession[s.id] || '';
    return `
      <div class="attendance-row" id="row-${s.id}">
        <div class="student-info">
          <div class="avatar">${s.name.charAt(0).toUpperCase()}</div>
          <div>
            <div class="student-name">${escHtml(s.name)}</div>
            <div class="student-roll">Roll: ${escHtml(s.roll)}${s.class ? ' &nbsp;·&nbsp; ' + escHtml(s.class) : ''}</div>
          </div>
        </div>
        <div class="status-toggle">
          <button class="status-btn present ${status === 'present' ? 'active' : ''}" onclick="setStatus('${s.id}', 'present')">
            <i class="fas fa-check"></i> Present
          </button>
          <button class="status-btn late ${status === 'late' ? 'active' : ''}" onclick="setStatus('${s.id}', 'late')">
            <i class="fas fa-clock"></i> Late
          </button>
          <button class="status-btn absent ${status === 'absent' ? 'active' : ''}" onclick="setStatus('${s.id}', 'absent')">
            <i class="fas fa-times"></i> Absent
          </button>
        </div>
      </div>`;
  }).join('');
}

function setStatus(studentId, status) {
  if (currentAttSession[studentId] === status) {
    delete currentAttSession[studentId];
  } else {
    currentAttSession[studentId] = status;
  }
  const row = document.getElementById('row-' + studentId);
  if (!row) return;
  row.querySelectorAll('.status-btn').forEach(btn => {
    btn.classList.toggle('active', btn.classList.contains(status) && currentAttSession[studentId] === status);
  });
}

function setAllStatus(status) {
  const students = DB.getStudents();
  students.forEach(s => { currentAttSession[s.id] = status; });
  const date = document.getElementById('attendanceDate').value;
  renderAttendanceList(date);
  students.forEach(s => { currentAttSession[s.id] = status; });
  // re-apply since render resets
  document.querySelectorAll('.attendance-row').forEach(row => {
    row.querySelectorAll('.status-btn').forEach(btn => {
      btn.classList.toggle('active', btn.classList.contains(status));
    });
  });
}

function saveAttendance() {
  const date = document.getElementById('attendanceDate').value;
  if (!date) { showToast('Please select a date!', true); return; }
  const att = DB.getAttendance();
  att[date] = { ...currentAttSession };
  DB.saveAttendance(att);
  showToast('Attendance saved for ' + shortDate(date) + '!');
}

// ===== REPORTS =====
function populateFilterStudents() {
  const sel = document.getElementById('filterStudent');
  if (!sel) return;
  const students = DB.getStudents();
  const current = sel.value;
  sel.innerHTML = '<option value="all">All Students</option>' +
    students.map(s => `<option value="${s.id}">${escHtml(s.name)} (${escHtml(s.roll)})</option>`).join('');
  sel.value = current || 'all';
}

function setDefaultFilterDates() {
  const from = document.getElementById('filterFrom');
  const to = document.getElementById('filterTo');
  if (!from || !to) return;
  const t = today();
  const monthAgo = new Date(t); monthAgo.setMonth(monthAgo.getMonth() - 1);
  from.value = monthAgo.toISOString().slice(0, 10);
  to.value = t;
}

function renderReports() {
  document.getElementById('applyFilter').onclick = applyReportFilter;
  document.getElementById('resetFilter').onclick = () => { setDefaultFilterDates(); document.getElementById('filterStudent').value = 'all'; applyReportFilter(); };
  document.getElementById('exportBtn').onclick = exportCSV;
  applyReportFilter();
}

function applyReportFilter() {
  const from = document.getElementById('filterFrom').value;
  const to = document.getElementById('filterTo').value;
  const studentId = document.getElementById('filterStudent').value;
  const att = DB.getAttendance();
  const students = DB.getStudents();

  const filteredDates = Object.keys(att).filter(d => (!from || d >= from) && (!to || d <= to)).sort((a,b) => b.localeCompare(a));

  // Student-wise summary
  const targetStudents = studentId === 'all' ? students : students.filter(s => s.id === studentId);
  const reportBody = document.getElementById('reportTableBody');
  if (!targetStudents.length || !filteredDates.length) {
    reportBody.innerHTML = '<tr><td colspan="6" class="no-data-row">No data for selected filters</td></tr>';
  } else {
    reportBody.innerHTML = targetStudents.map(s => {
      let present = 0, absent = 0, late = 0, total = 0;
      filteredDates.forEach(d => {
        const status = att[d][s.id];
        if (status) { total++; if (status === 'present') present++; else if (status === 'absent') absent++; else if (status === 'late') late++; }
      });
      const pct = total ? Math.round(((present + late) / total) * 100) : 0;
      const color = pct >= 75 ? 'var(--green)' : pct >= 50 ? 'var(--yellow)' : 'var(--red)';
      return `
        <tr>
          <td><strong>${escHtml(s.name)}</strong></td>
          <td>${escHtml(s.roll)}</td>
          <td><span class="badge badge-present">${present}</span></td>
          <td><span class="badge badge-absent">${absent}</span></td>
          <td>${total}</td>
          <td>
            <div style="display:flex;align-items:center;gap:8px">
              <strong style="color:${color};min-width:36px">${pct}%</strong>
              <div class="attendance-bar" style="width:80px"><div class="attendance-bar-fill" style="width:${pct}%;background:${color}"></div></div>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  // Day-wise records
  const dayBody = document.getElementById('dayReportBody');
  if (!filteredDates.length) {
    dayBody.innerHTML = '<tr><td colspan="5" class="no-data-row">No records found</td></tr>';
  } else {
    dayBody.innerHTML = filteredDates.map(d => {
      const rec = att[d];
      const total = students.length;
      const present = Object.values(rec).filter(v => v === 'present').length;
      const absent = Object.values(rec).filter(v => v === 'absent').length;
      const rate = total ? Math.round((present / total) * 100) : 0;
      const color = rate >= 75 ? 'var(--green)' : rate >= 50 ? 'var(--yellow)' : 'var(--red)';
      return `
        <tr>
          <td><strong>${shortDate(d)}</strong></td>
          <td><span class="badge badge-present">${present}</span></td>
          <td><span class="badge badge-absent">${absent}</span></td>
          <td><strong style="color:${color}">${rate}%</strong></td>
          <td><button class="btn btn-sm btn-outline" onclick="viewDayDetail('${d}')"><i class="fas fa-eye"></i> View</button></td>
        </tr>`;
    }).join('');
  }
}

function viewDayDetail(date) {
  document.getElementById('attendanceDate').value = date;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelector('[data-page="attendance"]').classList.add('active');
  loadPage('attendance');
}

function exportCSV() {
  const from = document.getElementById('filterFrom').value;
  const to = document.getElementById('filterTo').value;
  const studentId = document.getElementById('filterStudent').value;
  const att = DB.getAttendance();
  const students = DB.getStudents();
  const filteredDates = Object.keys(att).filter(d => (!from || d >= from) && (!to || d <= to)).sort();
  const targetStudents = studentId === 'all' ? students : students.filter(s => s.id === studentId);

  if (!filteredDates.length || !targetStudents.length) { showToast('No data to export', true); return; }

  let csv = 'Student Name,Roll No.,Class,' + filteredDates.join(',') + ',Present,Absent,Attendance %\n';
  targetStudents.forEach(s => {
    let present = 0, absent = 0;
    const row = [escCSV(s.name), escCSV(s.roll), escCSV(s.class || '')];
    filteredDates.forEach(d => {
      const st = att[d][s.id] || '';
      row.push(st);
      if (st === 'present') present++;
      else if (st === 'absent') absent++;
    });
    const total = present + absent;
    const pct = total ? Math.round((present / total) * 100) : 0;
    row.push(present, absent, pct + '%');
    csv += row.join(',') + '\n';
  });

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `attendance_${from}_to_${to}.csv`;
  a.click(); URL.revokeObjectURL(url);
  showToast('CSV exported!');
}

// ===== UTILS =====
function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function escCSV(s) { return '"' + String(s).replace(/"/g, '""') + '"'; }

let toastTimer;
function showToast(msg, isError = false) {
  const toast = document.getElementById('toast');
  const icon = toast.querySelector('i');
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.remove('hidden', 'error');
  icon.className = isError ? 'fas fa-exclamation-circle' : 'fas fa-check-circle';
  if (isError) toast.classList.add('error');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

function shakeInput(id) {
  const el = document.getElementById(id);
  el.style.borderColor = 'var(--red)';
  el.focus();
  setTimeout(() => el.style.borderColor = '', 1500);
}
