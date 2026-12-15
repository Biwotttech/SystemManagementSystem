/* =========================================================
   ITEN BOYS HIGH SCHOOL
   STUDENT MANAGEMENT SYSTEM
   Supabase-connected application
   ========================================================= */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const SUPABASE_URL = window.SUPABASE_CONFIG?.url;
const SUPABASE_KEY = window.SUPABASE_CONFIG?.publishableKey;

if (!window.supabase || !SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error('Supabase configuration is missing. Check supabase-config.js.');
}

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let db = {};
let currentUser = null;
let currentPage = 'dashboard';
let editing = null;
let toastTimer;

const emptyDB = () => ({
  students: [],
  classes: [],
  parents: [],
  teachers: [],
  exams: [],
  results: [],
  attendance: [],
  fees: [],
  'fee-structure': [],
  users: [],
  next: {}
});

db = emptyDB();

const subjects = [
  ['101', 'English'],
  ['102', 'Kiswahili'],
  ['121', 'Mathematics'],
  ['231', 'Biology'],
  ['232', 'Physics'],
  ['233', 'Chemistry'],
  ['311', 'History & Government'],
  ['312', 'Geography'],
  ['313', 'CRE'],
  ['443', 'Agriculture'],
  ['451', 'Computer Studies'],
  ['565', 'Business Studies']
];

const schoolRoles = [
  'Administrator',
  'Head Teacher',
  'Deputy Head Teacher',
  'Finance',
  'Teacher',
  'Registrar',
  'Guidance & Counselling',
  'Librarian',
  'Boarding Master',
  'Storekeeper',
  'Secretary'
];

const titles = {
  dashboard: 'Dashboard',
  classes: 'Class Management',
  students: 'Student records',
  parents: 'Parents & guardians',
  teachers: 'Teacher records',
  exams: 'Examinations',
  results: 'Enter examination marks',
  attendance: 'Attendance register',
  fees: 'Fee payments',
  'fee-structure': 'Fee structure',
  reports: 'Reports & statements',
  users: 'User accounts',
  settings: 'Settings & backup'
};

/* =========================================================
   FORM DEFINITIONS
   ========================================================= */

const schemas = {
  classes: {
    title: 'Class Management',
    key: 'id',
    fields: [
      ['form', 'Form', 'select', true, ['1', '2', '3', '4']],
      ['stream', 'Stream name', 'select', false, ['East', 'West']],
      ['classTeacher', 'Class teacher', 'text', false],
      ['teacherTscNo', 'Teacher TSC number', 'teacher', false],
      ['academicYear', 'Academic year', 'number', true]
    ]
  },

  students: {
    title: 'Students',
    key: 'admNo',
    fields: [
      ['admNo', 'Admission number', 'number', true],
      ['firstName', 'First name', 'text', true],
      ['surname', 'Surname', 'text', true],
      ['otherNames', 'Other names', 'text', false],
      ['gender', 'Gender', 'select', true, ['Male', 'Female']],
      ['dateOfBirth', 'Date of birth', 'date', true],
      ['kcpeMarks', 'KCPE marks', 'number', false],
      ['town', 'Town', 'text', false],
      ['postalAddress', 'Postal address', 'text', false],
      ['previousSchool', 'Previous school', 'text', false],
      ['form', 'Form', 'select', true, ['1', '2', '3', '4']],
      ['class', 'Class / Stream', 'class', true],
      ['dormitory', 'Dormitory', 'text', false],
      ['religion', 'Religion', 'text', false],
      ['parentName', 'Parent / Guardian name', 'text', false],
      ['parentId', 'Linked parent record', 'parent', false]
    ]
  },

  parents: {
    title: 'Parents / Guardians',
    key: 'parentId',
    fields: [
      ['fullName', 'Full name', 'text', true],
      ['relationship', 'Relationship', 'select', false,
        ['Father', 'Mother', 'Guardian', 'Other']],
      ['idNo', 'National ID number', 'text', true],
      ['contact', 'Phone number', 'tel', true],
      ['postalAddress', 'Postal address', 'text', false],
      ['town', 'Town', 'text', false],
      ['occupation', 'Occupation', 'text', false]
    ]
  },

  teachers: {
    title: 'Teachers',
    key: 'tscNo',
    fields: [
      ['tscNo', 'TSC number', 'text', true],
      ['firstName', 'First name', 'text', true],
      ['surname', 'Surname', 'text', true],
      ['idNo', 'National ID number', 'text', true],
      ['gender', 'Gender', 'select', false, ['Male', 'Female']],
      ['department', 'Department', 'text', false],
      ['contact', 'Phone number', 'tel', false],
      ['email', 'Email', 'email', false],
      ['dateReported', 'Date reported', 'date', false],
      ['subjects', 'Subjects taught', 'multiselect', false,
        subjects.map(s => s[1])]
    ]
  },

  exams: {
    title: 'Examinations',
    key: 'examId',
    fields: [
      ['year', 'Year', 'number', true],
      ['term', 'Term', 'select', true, ['1', '2', '3']],
      ['examType', 'Examination type', 'select', true,
        ['Opener', 'Mid-term', 'End-term', 'Mock', 'KCSE']]
    ]
  },

  results: {
    title: 'Examination results',
    key: 'resultId',
    fields: [
      ['admNo', 'Student', 'student', true],
      ['examId', 'Examination', 'exam', true],
      ['subjectCode', 'Subject', 'subject', true],
      ['marks', 'Marks (0–100)', 'number', true]
    ]
  },

  attendance: {
    title: 'Attendance',
    key: 'attendanceId',
    fields: [
      ['admNo', 'Student', 'student', true],
      ['attDate', 'Date', 'date', true],
      ['status', 'Status', 'select', true,
        ['Present', 'Absent', 'Late', 'Excused']]
    ]
  },

  fees: {
    title: 'Fee payments',
    key: 'receiptNo',
    fields: [
      ['receiptNo', 'Receipt number', 'text', true],
      ['admNo', 'Student', 'student', true],
      ['term', 'Term', 'select', true, ['1', '2', '3']],
      ['year', 'Year', 'number', true],
      ['amountPaid', 'Amount paid (KSh)', 'number', true],
      ['paymentDate', 'Payment date', 'date', true]
    ]
  },

  'fee-structure': {
    title: 'Fee structure',
    key: 'form',
    fields: [
      ['form', 'Form', 'select', true, ['1', '2', '3', '4']],
      ['term', 'Term', 'select', true, ['1', '2', '3']],
      ['year', 'Year', 'number', true],
      ['amountDue', 'Amount due (KSh)', 'number', true]
    ]
  },

  users: {
    title: 'User accounts',
    key: 'id',
    fields: [
      ['email', 'Staff email address', 'email', true],
      ['username', 'Username', 'text', true],
      ['role', 'Role', 'select', true, schoolRoles]
    ]
  }
};

/* =========================================================
   DATABASE MAPPINGS
   ========================================================= */

const tableMap = {
  classes: 'classes',
  students: 'students',
  parents: 'parents',
  teachers: 'teachers',
  exams: 'exams',
  results: 'results',
  attendance: 'attendance',
  fees: 'fees',
  'fee-structure': 'fee_structure',
  users: 'profiles'
};

const primaryMap = {
  classes: 'id',
  students: 'admNo',
  parents: 'parentId',
  teachers: 'tscNo',
  exams: 'examId',
  results: 'resultId',
  attendance: 'attendanceId',
  fees: 'receiptNo',
  'fee-structure': null,
  users: 'id'
};

const camel = s => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const snake = s => s.replace(/[A-Z]/g, c => '_' + c.toLowerCase());

function fromRow(row) {
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    out[camel(key)] = value;
  }
  return out;
}

function toRow(obj) {
  const out = {};

  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || key === 'subjects') continue;
    out[snake(key)] = value;
  }

  return out;
}

function isAdmin() {
  const role = String(currentUser?.role || '').toLowerCase();
  return ['administrator', 'admin', 'super administrator', 'super admin'].includes(role);
}

function loadDB() {
  return emptyDB();
}

/* =========================================================
   GENERAL HELPERS
   ========================================================= */

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}

function toast(message) {
  const element = $('#toast');
  if (!element) return;

  element.textContent = message;
  element.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    element.classList.remove('show');
  }, 3000);
}

function labelFor(key) {
  return String(key)
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function cellValue(key, value) {
  if (value === null || value === undefined || value === '') return '—';

  if (key === 'admNo') {
    const student = db.students.find(s => String(s.admNo) === String(value));
    if (student) {
      return `${student.admNo} - ${student.firstName} ${student.surname}`;
    }
  }

  if (key === 'examId') {
    const exam = db.exams.find(x => String(x.examId) === String(value));
    if (exam) return `${exam.year} Term ${exam.term} ${exam.examType}`;
  }

  if (key === 'parentId') {
    const parent = db.parents.find(x => String(x.parentId) === String(value));
    if (parent) return parent.fullName;
  }

  if (typeof value === 'boolean') return value ? 'Yes' : 'No';

  return String(value);
}

function today() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
} 
/* =========================================================
   APPLICATION INITIALIZATION
   ========================================================= */

function init() {
  $('#loginForm')?.addEventListener('submit', login);
  $('#logoutBtn')?.addEventListener('click', logout);

  $('#navigation')?.addEventListener('click', event => {
    const button = event.target.closest('[data-page]');
    if (button) showPage(button.dataset.page);
  });

  $('#modalClose')?.addEventListener('click', closeModal);
  $('#cancelModal')?.addEventListener('click', closeModal);
  $('#recordForm')?.addEventListener('submit', saveRecord);

  $('#passwordSetupForm')?.addEventListener(
    'submit',
    setInvitedUserPassword
  );

  $('#backToLogin')?.addEventListener('click', () => {
    $('#passwordSetupScreen')?.classList.add('hidden');
    $('#loginScreen')?.classList.remove('hidden');
  });

  const loginUser = $('#loginUser');

  if (loginUser) {
    loginUser.type = 'email';
    loginUser.autocomplete = 'username';
  }

  const hint = $('.hint');

  if (hint) {
    hint.textContent =
      'Sign in using your registered Supabase email address and password.';
  }

  checkInvitationLink();
}

/* =========================================================
   STAFF INVITATION AND PASSWORD SETUP
   ========================================================= */

function checkInvitationLink() {
  const params = new URLSearchParams(window.location.search);

  if (params.get('invite') !== '1') return;

  const setupScreen = $('#passwordSetupScreen');
  const loginScreen = $('#loginScreen');
  const appScreen = $('#app');

  if (!setupScreen) {
    console.error('Password setup screen is missing from index.html.');
    return;
  }

  loginScreen?.classList.add('hidden');
  appScreen?.classList.add('hidden');
  setupScreen.classList.remove('hidden');

  $('#passwordSetupError').textContent = '';
  $('#passwordSetupSuccess').textContent = '';

  $('#inviteEmail')?.focus();
}

async function setInvitedUserPassword(event) {
  event.preventDefault();

  const errorBox = $('#passwordSetupError');
  const successBox = $('#passwordSetupSuccess');
  const button = $('#passwordSetupForm button[type="submit"]');

  errorBox.textContent = '';
  successBox.textContent = '';

  const email = $('#inviteEmail')?.value.trim().toLowerCase() || '';
  const token = $('#inviteToken')?.value.trim().replace(/\s/g, '') || '';
  const password = $('#newPassword')?.value || '';
  const confirmPassword = $('#confirmPassword')?.value || '';

  if (!email || !token) {
    errorBox.textContent =
      'Please enter your invited email address and verification code.';
    return;
  }

  if (password.length < 8) {
    errorBox.textContent =
      'Your password must contain at least 8 characters.';
    return;
  }

  if (password !== confirmPassword) {
    errorBox.textContent = 'The passwords do not match.';
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = 'Verifying invitation...';
  }

  try {
    const { data, error } = await sb.auth.verifyOtp({
      email,
      token,
      type: 'invite'
    });

    if (error) throw error;

    if (!data.session) {
      throw new Error(
        'Email verification did not create a session. Please request a new invitation.'
      );
    }

    const { error: passwordError } = await sb.auth.updateUser({
      password
    });

    if (passwordError) throw passwordError;

    successBox.textContent =
      'Your email has been verified and your password created successfully. You can now sign in.';

    $('#passwordSetupForm').reset();

    const { error: signOutError } = await sb.auth.signOut();

    if (signOutError) {
      console.warn('Sign-out warning:', signOutError.message);
    }

    window.history.replaceState(
      {},
      document.title,
      window.location.pathname
    );

    setTimeout(() => {
      $('#passwordSetupScreen')?.classList.add('hidden');
      $('#loginScreen')?.classList.remove('hidden');

      const loginError = $('#loginError');

      if (loginError) {
        loginError.textContent =
          'Password created successfully. Please sign in.';
      }
    }, 2500);

  } catch (error) {
    console.error('Invitation activation error:', error);

    errorBox.textContent =
      error.message ||
      'Unable to verify the invitation. Check your code and try again.';

  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = 'Verify and Create Password';
    }
  }
}

/* =========================================================
   LOGIN AND LOGOUT
   ========================================================= */

async function login(event) {
  event.preventDefault();

  const errorBox = $('#loginError');
  const button = $('#loginForm button[type="submit"]');

  errorBox.textContent = 'Signing in…';
  if (button) button.disabled = true;

  try {
    const { data, error } = await sb.auth.signInWithPassword({
      email: $('#loginUser').value.trim(),
      password: $('#loginPass').value
    });

    if (error) throw error;

    const { data: profile, error: profileError } = await sb
      .from('profiles')
      .select('id,username,role,email')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      throw new Error(
        'Login succeeded, but your school profile could not be loaded. ' +
        'Check that your account has a matching profiles record.'
      );
    }

    currentUser = {
      id: data.user.id,
      username: profile.username,
      role: profile.role,
      email: profile.email
    };

    await loadSchoolData();

    $('#loginScreen').classList.add('hidden');
    $('#app').classList.remove('hidden');

    $('#userLabel').textContent =
      `${profile.username} · ${profile.role}`;

    applyPermissions();
    showPage('dashboard');

    errorBox.textContent = '';

  } catch (error) {
    console.error('Login error:', error);
    errorBox.textContent = error.message || 'Unable to sign in.';
  } finally {
    if (button) button.disabled = false;
  }
}

async function logout() {
  try {
    await sb.auth.signOut();
  } catch (error) {
    console.error(error);
  }

  currentUser = null;
  db = loadDB();

  $('#app').classList.add('hidden');
  $('#loginScreen').classList.remove('hidden');
  $('#loginPass').value = '';
  $('#loginError').textContent = '';
}

/* =========================================================
   LOAD SCHOOL DATA
   ========================================================= */

async function loadSchoolData() {
  const pages = [
    'classes',
    'students',
    'parents',
    'teachers',
    'exams',
    'results',
    'attendance',
    'fees',
    'fee-structure',
    'users'
  ];

  for (const page of pages) {
    const table = tableMap[page];

    const { data, error } = await sb
      .from(table)
      .select('*');

    if (error) {
      console.warn(`Could not load ${table}:`, error.message);
      db[page] = [];
      continue;
    }

    db[page] = (data || []).map(fromRow);
  }

  const { data: teacherSubjects, error: subjectError } = await sb
    .from('teacher_subjects')
    .select('tsc_no,subject_code');

  if (subjectError) {
    console.warn(
      'Teacher subjects could not be loaded:',
      subjectError.message
    );
  }

  for (const teacher of db.teachers) {
    teacher.subjects = (teacherSubjects || [])
      .filter(x => x.tsc_no === teacher.tscNo)
      .map(x =>
        subjects.find(s => s[0] === x.subject_code)?.[1]
        || x.subject_code
      );
  }
}

async function refreshPage() {
  await loadSchoolData();
  showPage(currentPage);
} 
/* =========================================================
   ROLE PERMISSIONS
   ========================================================= */

const rolePages = {
  administrator: Object.keys(titles),
  admin: Object.keys(titles),
  'super administrator': Object.keys(titles),
  'super admin': Object.keys(titles),

  'head teacher': [
    'dashboard', 'classes', 'students', 'parents',
    'teachers', 'exams', 'results', 'attendance',
    'fees', 'fee-structure', 'reports'
  ],

  'deputy head teacher': [
    'dashboard', 'classes', 'students', 'parents',
    'teachers', 'exams', 'results', 'attendance',
    'fees', 'fee-structure', 'reports'
  ],

  teacher: [
    'dashboard', 'students', 'exams',
    'results', 'attendance', 'reports'
  ],

  finance: [
    'dashboard', 'students', 'fees', 'fee-structure', 'reports'
  ],

  registrar: [
    'dashboard', 'students', 'parents', 'classes', 'reports'
  ],

  librarian: ['dashboard', 'students'],
  'boarding master': ['dashboard', 'students', 'attendance'],

  secretary: [
    'dashboard', 'students', 'parents', 'teachers', 'reports'
  ],

  'guidance & counselling': ['dashboard', 'students'],
  storekeeper: ['dashboard']
};

function canAccessPage(page) {
  const role = String(currentUser?.role || '').toLowerCase();
  return (rolePages[role] || ['dashboard']).includes(page);
}

function applyPermissions() {
  $$('.nav').forEach(button => {
    const page = button.dataset.page;
    button.classList.toggle('hidden', !canAccessPage(page));
  });
}

/* =========================================================
   PAGE NAVIGATION
   ========================================================= */

function showPage(page) {
  if (!titles[page]) return;

  if (!canAccessPage(page)) {
    toast('You do not have permission to open this section.');
    return;
  }

  currentPage = page;

  $$('.nav').forEach(button => {
    button.classList.toggle('active', button.dataset.page === page);
  });

  $('#pageTitle').textContent = titles[page];

  $('#crumb').textContent =
    page === 'dashboard'
      ? 'OVERVIEW'
      : page.replace('-', ' ').toUpperCase();

  const content = $('#pageContent');

  if (page === 'dashboard') {
    content.innerHTML = dashboard();
  } else if (page === 'reports') {
    content.innerHTML = reportsPage();
  } else if (page === 'settings') {
    content.innerHTML = settingsPage();
  } else {
    content.innerHTML = modulePage(page);
  }

  bindPage();
}

/* =========================================================
   DASHBOARD
   ========================================================= */

function dashboard() {
  const todayDate = today();

  const present = db.attendance.filter(
    x => x.attDate === todayDate && x.status === 'Present'
  ).length;

  const paid = db.fees.reduce(
    (sum, item) => sum + Number(item.amountPaid || 0),
    0
  );

  return `
    <div class="welcome">
      <div>
        <p class="eyebrow">SCHOOL ADMINISTRATION PORTAL</p>
        <h3>Welcome, ${esc(currentUser?.username || 'User')}</h3>
        <p>Manage student records, academic performance, attendance and school finances.</p>
      </div>
      <div class="crest">IB</div>
    </div>

    <div class="stats">
      ${stat('Total students', db.students.length, '♙', 'Registered learners')}
      ${stat('Teachers', db.teachers.length, '♜', 'Teaching staff')}
      ${stat('Parents / guardians', db.parents.length, '♧', 'Registered contacts')}
      ${stat('Fees collected', 'KSh ' + paid.toLocaleString('en-KE'), 'KSh', 'Recorded payments')}
    </div>

    <div class="section-head"><h3>Quick access</h3></div>

    <div class="quick-grid">
      ${quick('♙', 'Register student', 'Add a new student', 'students')}
      ${quick('▦', 'Manage classes', 'Create forms and streams', 'classes')}
      ${quick('♧', 'Add parent', 'Create guardian record', 'parents')}
      ${quick('▤', 'Create examination', 'Set up an exam', 'exams')}
      ${quick('✓', 'Take attendance', 'Open class register', 'attendance')}
      ${quick('KSh', 'Record payment', 'Enter fee payment', 'fees')}
      ${quick('▥', 'View reports', 'Generate school reports', 'reports')}
      ${quick('♜', 'Add teacher', 'Register teaching staff', 'teachers')}
      ${isAdmin() ? quick('⚙', 'Manage accounts', 'Manage system users', 'users') : ''}
    </div>

    <div class="panel" style="margin-top:20px">
      <div class="section-head">
        <h3>Recently registered students</h3>
        <button class="outline small-btn" data-go="students">View students</button>
      </div>
      ${simpleTable('students',
        ['admNo', 'firstName', 'surname', 'form', 'class'], 5)}
    </div>

    <div class="panel" style="margin-top:20px">
      <h3>Today's attendance</h3>
      <p>${present} students marked present today.</p>
    </div>
  `;
}

function stat(label, value, icon, description) {
  return `
    <div class="stat">
      <div class="stat-top">
        <span>${esc(label)}</span>
        <span class="stat-icon">${esc(icon)}</span>
      </div>
      <strong>${esc(value)}</strong>
      <small>${esc(description)}</small>
    </div>
  `;
}

function quick(icon, title, description, page) {
  if (!canAccessPage(page)) return '';

  return `
    <button class="quick" type="button" data-go="${page}">
      <span>${icon}</span>
      <b>${esc(title)}</b>
      <small>${esc(description)}</small>
    </button>
  `;
}

/* =========================================================
   MODULE PAGES AND TABLES
   ========================================================= */

function modulePage(page) {
  const schema = schemas[page];

  if (!schema) {
    return '<p class="empty-state">Module not found.</p>';
  }

  const rows = db[page] || [];
  const canManage = page !== 'users' || isAdmin();

  return `
    <div class="page-heading">
      <div>
        <h2>${esc(schema.title)}</h2>
        <p>Manage ${esc(schema.title.toLowerCase())} records.</p>
      </div>
      ${canManage
        ? '<button class="primary" id="addRecord" type="button">+ Add New</button>'
        : ''}
    </div>

    <div class="table-container">
      ${renderTable(page, rows)}
    </div>
  `;
}

function renderTable(page, rows) {
  const schema = schemas[page];
  if (!schema) return '';

  if (!rows.length) {
    return '<p class="empty-state">No records found.</p>';
  }

  const fields = schema.fields.map(field => field[0]);

  return `
    <table>
      <thead>
        <tr>
          ${fields.map(key =>
            `<th>${esc(labelFor(key))}</th>`
          ).join('')}
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(row => `
          <tr>
            ${fields.map(key =>
              `<td>${esc(cellValue(key, row[key]))}</td>`
            ).join('')}
            <td class="actions">
              <button class="outline small-btn"
                data-edit="${esc(row[schema.key] ?? '')}"
                data-table="${page}">Edit</button>
              ${isAdmin() || page !== 'users'
                ? `<button class="danger small-btn"
                    data-delete="${esc(row[schema.key] ?? '')}"
                    data-table="${page}">Delete</button>`
                : ''}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function simpleTable(page, fields, limit = 10) {
  const rows = (db[page] || []).slice(0, limit);

  if (!rows.length) {
    return '<p class="empty-state">No records found.</p>';
  }

  return `
    <div class="table-container">
      <table>
        <thead>
          <tr>
            ${fields.map(key =>
              `<th>${esc(labelFor(key))}</th>`
            ).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr>
              ${fields.map(key =>
                `<td>${esc(cellValue(key, row[key]))}</td>`
              ).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

/* =========================================================
   PAGE EVENT HANDLERS
   ========================================================= */

function bindPage() {
  $('#addRecord')?.addEventListener('click', () => {
    openModal(currentPage);
  });

  $$('[data-edit]').forEach(button => {
    button.addEventListener('click', () => {
      editRecord(
        button.dataset.table,
        button.dataset.edit
      );
    });
  });

  $$('[data-delete]').forEach(button => {
    button.addEventListener('click', () => {
      deleteRecord(
        button.dataset.table,
        button.dataset.delete
      );
    });
  });

  $$('[data-go]').forEach(button => {
    button.addEventListener('click', () => {
      showPage(button.dataset.go);
    });
  });
} 
/* =========================================================
   FORM FIELD GENERATION
   ========================================================= */

function getChoices(type) {
  if (type === 'student') {
    return db.students.map(student => ({
      value: student.admNo,
      label: `${student.admNo} - ${student.firstName} ${student.surname}`
    }));
  }

  if (type === 'exam') {
    return db.exams.map(exam => ({
      value: exam.examId,
      label: `${exam.year} - Term ${exam.term} - ${exam.examType}`
    }));
  }

  if (type === 'subject') {
    return subjects.map(subject => ({
      value: subject[0],
      label: `${subject[0]} - ${subject[1]}`
    }));
  }

  if (type === 'teacher') {
    return db.teachers.map(teacher => ({
      value: teacher.tscNo,
      label: `${teacher.tscNo} - ${teacher.firstName} ${teacher.surname}`
    }));
  }

  if (type === 'class') {
    return db.classes.map(item => ({
      value: item.className || item.id,
      label: item.className || `${item.form} ${item.stream || ''}`
    }));
  }

  if (type === 'parent') {
    return db.parents.map(parent => ({
      value: parent.parentId,
      label: `${parent.fullName} (${parent.contact || ''})`
    }));
  }

  return [];
}

function fieldHTML(field, row = {}) {
  const [key, label, type = 'text', required = false, options = []] = field;
  const value = row[key] ?? '';
  const id = `field_${key}`;
  const requiredAttr = required ? 'required' : '';
  const requiredLabel = required ? ' *' : '';

  if (key === 'id' || key === 'createdAt') return '';

  if (key === 'email' && currentPage === 'users' && editing !== null) {
    return `
      <div class="form-group">
        <label for="${id}">${esc(label)}${requiredLabel}</label>
        <input id="${id}" name="${key}" type="email"
          value="${esc(value)}" readonly>
      </div>
    `;
  }

  if (type === 'select' || [
    'student', 'exam', 'subject', 'teacher', 'class', 'parent'
  ].includes(type)) {
    const choices = type === 'select'
      ? options.map(option => ({ value: option, label: option }))
      : getChoices(type);

    return `
      <div class="form-group">
        <label for="${id}">${esc(label)}${requiredLabel}</label>
        <select id="${id}" name="${key}" ${requiredAttr}>
          <option value="">Select ${esc(label)}</option>
          ${choices.map(option => `
            <option value="${esc(option.value)}"
              ${String(value) === String(option.value) ? 'selected' : ''}>
              ${esc(option.label)}
            </option>
          `).join('')}
        </select>
      </div>
    `;
  }

  if (type === 'multiselect') {
    const selected = Array.isArray(value) ? value : [];

    return `
      <div class="form-group">
        <label for="${id}">${esc(label)}</label>
        <select id="${id}" name="${key}" multiple>
          ${options.map(option => `
            <option value="${esc(option)}"
              ${selected.includes(option) ? 'selected' : ''}>
              ${esc(option)}
            </option>
          `).join('')}
        </select>
        <small>Hold Ctrl to select more than one subject.</small>
      </div>
    `;
  }

  if (type === 'textarea') {
    return `
      <div class="form-group">
        <label for="${id}">${esc(label)}${requiredLabel}</label>
        <textarea id="${id}" name="${key}" ${requiredAttr}>${esc(value)}</textarea>
      </div>
    `;
  }

  const allowedTypes = [
    'text', 'email', 'number', 'date', 'password', 'tel'
  ];

  const inputType = allowedTypes.includes(type) ? type : 'text';

  return `
    <div class="form-group">
      <label for="${id}">${esc(label)}${requiredLabel}</label>
      <input id="${id}" name="${key}" type="${inputType}"
        value="${esc(value)}" ${requiredAttr}
        ${inputType === 'number' ? 'step="any"' : ''}>
    </div>
  `;
}

/* =========================================================
   OPEN AND CLOSE RECORD MODAL
   ========================================================= */

function openModal(page, index = null) {
  if (!schemas[page]) return;

  if (page === 'users' && !isAdmin()) {
    toast('Only an Administrator can manage staff accounts.');
    return;
  }

  editing = index;

  const row = index === null ? {} : (db[page][index] || {});
  const schema = schemas[page];

  $('#modalTitle').textContent =
    `${index === null ? 'Add' : 'Edit'} ${schema.title}`;

  $('#modalEyebrow').textContent = schema.title.toUpperCase();

  $('#formFields').innerHTML =
    schema.fields.map(field => fieldHTML(field, row)).join('');

  $('#modal').classList.remove('hidden');
  $('#modal').classList.add('active');
}

function closeModal() {
  $('#modal')?.classList.remove('active');
  $('#modal')?.classList.add('hidden');

  $('#formFields').innerHTML = '';
  editing = null;
}

/* =========================================================
   FORM DATA PROCESSING
   ========================================================= */

function getFormData(form, page) {
  const data = Object.fromEntries(new FormData(form).entries());
  const schema = schemas[page];

  for (const field of schema.fields) {
    const [key, , type] = field;

    if (type === 'multiselect') {
      const select = form.elements[key];
      data[key] = select
        ? [...select.selectedOptions].map(option => option.value)
        : [];
      continue;
    }

    if (data[key] === '') {
      data[key] = null;
    } else if (type === 'number') {
      data[key] = Number(data[key]);
    }
  }

  return data;
}

/* =========================================================
   EDIT RECORD BY DATABASE KEY
   ========================================================= */

function editRecord(page, key) {
  const schema = schemas[page];
  if (!schema) return;

  const index = db[page].findIndex(
    row => String(row[schema.key]) === String(key)
  );

  if (index < 0) {
    toast('Record could not be found.');
    return;
  }

  openModal(page, index);
}

/* =========================================================
   SAVE RECORD
   ========================================================= */

async function saveRecord(event) {
  event.preventDefault();

  const page = currentPage;
  const schema = schemas[page];

  if (!schema) return;

  if (page === 'users' && !isAdmin()) {
    toast('Only an Administrator can manage staff accounts.');
    return;
  }

  const form = event.target;
  const button = form.querySelector('button[type="submit"]');

  const data = getFormData(form, page);

  if (page === 'results') {
    const marks = Number(data.marks);

    if (!Number.isInteger(marks) || marks < 0 || marks > 100) {
      toast('Marks must be a whole number between 0 and 100.');
      return;
    }

    const duplicate = db.results.some((result, index) => {
      if (editing !== null && index === editing) return false;

      return String(result.admNo) === String(data.admNo)
        && String(result.examId) === String(data.examId)
        && String(result.subjectCode) === String(data.subjectCode);
    });

    if (duplicate) {
      toast('A result for this student, exam and subject already exists.');
      return;
    }
  }

  if (page === 'students') {
    const duplicate = db.students.some((student, index) => {
      if (editing !== null && index === editing) return false;
      return String(student.admNo) === String(data.admNo);
    });

    if (duplicate) {
      toast('This admission number is already registered.');
      return;
    }
  }

  if (page === 'parents') {
    if (!data.fullName || !data.contact || !data.idNo) {
      toast('Enter the required parent or guardian details.');
      return;
    }
  }

  if (button) {
    button.disabled = true;
    button.textContent = 'Saving...';
  }

  try {
    const table = tableMap[page];
    const isEditing = editing !== null;
    const oldRow = isEditing ? db[page][editing] : null;

    const payload = { ...data };

    if (page === 'teachers') {
      delete payload.subjects;
    }

    const row = toRow(payload);

    let query;

    if (isEditing) {
      const primaryKey = primaryMap[page];

      if (!primaryKey) {
        throw new Error('This record type cannot be edited yet.');
      }

      query = sb
        .from(table)
        .update(row)
        .eq(snake(primaryKey), oldRow[primaryKey]);
    } else {
      query = sb
        .from(table)
        .insert(row);
    }

    const { error } = await query;

    if (error) throw error;

    if (page === 'teachers') {
      const teacherNo = data.tscNo;

      const { error: deleteError } = await sb
        .from('teacher_subjects')
        .delete()
        .eq('tsc_no', teacherNo);

      if (deleteError) {
        console.warn('Could not replace teacher subjects:', deleteError.message);
      }

      if (data.subjects?.length) {
        const subjectRows = data.subjects.map(name => {
          const subject = subjects.find(item => item[1] === name);

          return {
            tsc_no: teacherNo,
            subject_code: subject ? subject[0] : name
          };
        });

        const { error: insertError } = await sb
          .from('teacher_subjects')
          .insert(subjectRows);

        if (insertError) throw insertError;
      }
    }

    closeModal();
    await refreshPage();
    toast(isEditing ? 'Record updated successfully.' : 'Record saved successfully.');

  } catch (error) {
    console.error('Save record error:', error);
    toast(error.message || 'Unable to save record.');
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = 'Save Record';
    }
  }
} 
/* =========================================================
   SAVE RECORDS — COMPLETE VERSION
   ========================================================= */

async function saveRecord(event) {
  event.preventDefault();

  const page = currentPage;
  const wasEditing = editing !== null;
  const editIndex = editing;

  if (!schemas[page]) return;

  if (page === 'users' && !isAdmin()) {
    toast('Only the Administrator can manage staff accounts.');
    return;
  }

  const form = event.target;
  const data = getFormData(form, page);
  const submitButton = form.querySelector('button[type="submit"]');

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Saving...';
  }

  try {
    /* CLASS RECORD */
    if (page === 'classes') {
      data.className =
        `Form ${data.form}${data.stream ? ' ' + data.stream : ''}`;

      if (!data.academicYear) {
        throw new Error('Please enter the academic year.');
      }
    }

    /* STUDENT RECORD */
    if (page === 'students') {
      if (!data.admNo) {
        throw new Error('Admission number is required.');
      }

      const duplicate = db.students.some((student, index) =>
        String(student.admNo) === String(data.admNo) &&
        (!wasEditing || index !== editIndex)
      );

      if (duplicate) {
        throw new Error('This admission number is already registered.');
      }

      if (data.parentId) {
        const parent = db.parents.find(
          item => String(item.parentId) === String(data.parentId)
        );

        if (parent && !data.parentName) {
          data.parentName = parent.fullName;
        }
      }
    }

    /* EXAMINATION MARKS */
    if (page === 'results') {
      const marks = Number(data.marks);

      if (!Number.isInteger(marks) || marks < 0 || marks > 100) {
        throw new Error('Marks must be a whole number between 0 and 100.');
      }

      const duplicate = db.results.some((result, index) =>
        String(result.admNo) === String(data.admNo) &&
        String(result.examId) === String(data.examId) &&
        String(result.subjectCode) === String(data.subjectCode) &&
        (!wasEditing || index !== editIndex)
      );

      if (duplicate) {
        throw new Error(
          'Marks for this student, examination and subject already exist. Edit the existing result instead.'
        );
      }
    }

    /* FEE PAYMENT */
    if (page === 'fees') {
      if (Number(data.amountPaid) <= 0) {
        throw new Error('Enter a payment amount greater than zero.');
      }

      if (!data.receiptNo) {
        throw new Error('Receipt number is required.');
      }
    }

    /* STAFF ACCOUNTS */
    if (page === 'users') {
      if (wasEditing) {
        const existing = db.users[editIndex];

        if (!existing?.id) {
          throw new Error('Could not identify the staff account.');
        }

        const { error } = await sb
          .from('profiles')
          .update({
            username: String(data.username || '').trim(),
            role: data.role
          })
          .eq('id', existing.id);

        if (error) throw error;

        toast('Staff account updated successfully.');

      } else {
        const email = String(data.email || '').trim().toLowerCase();
        const username = String(data.username || '').trim();
        const role = String(data.role || '').trim();

        if (!email || !username || !role) {
          throw new Error('Email, username and role are required.');
        }

        const { data: response, error } = await sb.functions.invoke(
          'admin-create-user',
          { body: { email, username, role } }
        );

        if (error) {
          let details = error.message || 'Staff account creation failed.';

          try {
            if (error.context) {
              const responseText = await error.context.clone().text();

              if (responseText) {
                const parsed = JSON.parse(responseText);
                details = parsed.error || parsed.message || responseText;
              }
            }
          } catch (_) {}

          throw new Error(details);
        }

        if (response?.error) {
          throw new Error(response.error);
        }

        toast(response?.message || 'Staff account created successfully.');
      }

      await loadSchoolData();
      closeModal();
      showPage('users');
      return;
    }

    /* DATABASE CONVERSION */
    const table = tableMap[page];
    const payload = toRow(data);

    if (!table) {
      throw new Error('Database table mapping is missing.');
    }

    if (page === 'classes') {
      payload.class_name = data.className;
    }

    /* FEE STRUCTURE */
    if (page === 'fee-structure') {
      const { error } = await sb
        .from(table)
        .upsert(payload, {
          onConflict: 'form,term,year'
        });

      if (error) throw error;

    } else if (!wasEditing) {
      const { error } = await sb
        .from(table)
        .insert(payload);

      if (error) throw error;

    } else {
      const existing = db[page][editIndex];
      const primaryKey = primaryMap[page];

      if (!existing || !primaryKey) {
        throw new Error('Could not identify the record to update.');
      }

      const { error } = await sb
        .from(table)
        .update(payload)
        .eq(snake(primaryKey), existing[primaryKey]);

      if (error) throw error;
    }

    /* TEACHER SUBJECT LINKS */
    if (page === 'teachers') {
      const tscNo = data.tscNo;

      const { error: deleteError } = await sb
        .from('teacher_subjects')
        .delete()
        .eq('tsc_no', tscNo);

      if (deleteError) throw deleteError;

      const selectedSubjects = data.subjects || [];

      const subjectRows = selectedSubjects
        .map(name => subjects.find(subject => subject[1] === name))
        .filter(Boolean)
        .map(subject => ({
          tsc_no: tscNo,
          subject_code: subject[0]
        }));

      if (subjectRows.length) {
        const { error: insertError } = await sb
          .from('teacher_subjects')
          .insert(subjectRows);

        if (insertError) throw insertError;
      }
    }

    await loadSchoolData();
    closeModal();
    showPage(page);

    toast(wasEditing
      ? 'Record updated successfully.'
      : 'Record saved successfully.');

  } catch (error) {
    console.error('Save record error:', error);
    toast(error.message || 'Unable to save record.');
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = 'Save Record';
    }
  }
}

/* =========================================================
   EDIT RECORD
   ========================================================= */

function editRecord(page, key) {
  const schema = schemas[page];

  if (!schema) return;

  const index = db[page].findIndex(
    row => String(row[schema.key]) === String(key)
  );

  if (index < 0) {
    toast('Record could not be found.');
    return;
  }

  openModal(page, index);
}

/* =========================================================
   DELETE RECORDS
   ========================================================= */

async function deleteRecord(page, key) {
  if (page === 'users') {
    toast('Staff accounts cannot be deleted from this screen.');
    return;
  }

  const schema = schemas[page];
  const table = tableMap[page];

  if (!schema || !table) {
    toast('Unable to identify this record.');
    return;
  }

  const record = db[page].find(
    row => String(row[schema.key]) === String(key)
  );

  if (!record) {
    toast('Record could not be found.');
    return;
  }

  if (!confirm('Are you sure you want to delete this record?')) {
    return;
  }

  try {
    if (page === 'fee-structure') {
      const { error } = await sb
        .from(table)
        .delete()
        .eq('form', record.form)
        .eq('term', record.term)
        .eq('year', record.year);

      if (error) throw error;

    } else {
      const primaryKey = primaryMap[page];

      if (!primaryKey || record[primaryKey] === undefined) {
        throw new Error('Record identifier is missing.');
      }

      if (page === 'teachers') {
        const { error: subjectError } = await sb
          .from('teacher_subjects')
          .delete()
          .eq('tsc_no', record.tscNo);

        if (subjectError) throw subjectError;
      }

      const { error } = await sb
        .from(table)
        .delete()
        .eq(snake(primaryKey), record[primaryKey]);

      if (error) throw error;
    }

    await loadSchoolData();
    showPage(page);
    toast('Record deleted successfully.');

  } catch (error) {
    console.error('Delete record error:', error);
    toast(error.message || 'Unable to delete record.');
  }
} 
/* =========================================================
   REPORTS
   ========================================================= */

function reportsPage() {
  return `
    <div class="page-heading">
      <div>
        <h2>Reports</h2>
        <p>Generate school management reports.</p>
      </div>
    </div>

    <div class="dashboard-grid">
      ${reportCard('students', 'Student Report', 'View registered students.')}
      ${reportCard('classes', 'Class Report', 'View available classes.')}
      ${reportCard('results', 'Examination Results', 'View examination marks.')}
      ${reportCard('fees', 'Fee Report', 'View student fee records.')}
      ${reportCard('attendance', 'Attendance Report', 'View attendance records.')}
    </div>

    <div id="reportOutput"></div>
  `;
}

function reportCard(type, heading, description) {
  return `
    <div class="card">
      <h3>${esc(heading)}</h3>
      <p>${esc(description)}</p>
      <button class="primary" type="button" data-report="${type}">
        Generate
      </button>
    </div>
  `;
}

function generateReport(type) {
  const output = $('#reportOutput');
  if (!output) return;

  const rows = db[type] || [];

  if (!rows.length) {
    output.innerHTML = `
      <div class="card">
        <p>No ${esc(type)} records are available.</p>
      </div>
    `;
    return;
  }

  const fields = Object.keys(rows[0]);

  output.innerHTML = `
    <div class="card">
      <div class="page-heading">
        <h3>${esc(labelFor(type))} Report</h3>
        <button class="outline small-btn" id="exportReport">
          Export CSV
        </button>
      </div>
      ${simpleTable(type, fields)}
    </div>
  `;

  $('#exportReport')?.addEventListener('click', () => exportCSV(type));
}

/* =========================================================
   SETTINGS
   ========================================================= */

function settingsPage() {
  return `
    <div class="page-heading">
      <div>
        <h2>Settings</h2>
        <p>School system information and preferences.</p>
      </div>
    </div>

    <div class="card">
      <h3>School Information</h3>
      <p><strong>School:</strong> Iten Boys High School</p>
      <p><strong>System:</strong> Student Management System</p>
      <p><strong>Signed in as:</strong>
        ${esc(currentUser?.username || '')}
      </p>
      <p><strong>Role:</strong>
        ${esc(currentUser?.role || '')}
      </p>
    </div>

    <div class="card">
      <h3>Data Export</h3>
      <p>Export selected system records as CSV files.</p>

      <div class="form-group">
        <label for="exportTable">Select records</label>
        <select id="exportTable">
          <option value="students">Students</option>
          <option value="classes">Classes</option>
          <option value="parents">Parents</option>
          <option value="teachers">Teachers</option>
          <option value="results">Results</option>
          <option value="fees">Fees</option>
          <option value="attendance">Attendance</option>
        </select>
      </div>

      <button class="primary" type="button" id="exportSelected">
        Export Selected Records
      </button>
    </div>
  `;
}

/* =========================================================
   CSV EXPORT
   ========================================================= */

function exportCSV(page) {
  const rows = db[page] || [];

  if (!rows.length) {
    toast('There are no records to export.');
    return;
  }

  const fields = Object.keys(rows[0]);

  const escapeCSV = value => {
    const text = value === null || value === undefined
      ? ''
      : String(value);

    return `"${text.replace(/"/g, '""')}"`;
  };

  const csv = [
    fields.map(escapeCSV).join(','),
    ...rows.map(row =>
      fields.map(field => escapeCSV(row[field])).join(',')
    )
  ].join('\n');

  download(csv, `${page}-export.csv`, 'text/csv;charset=utf-8;');
}

function download(content, name, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = name;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

/* =========================================================
   GRADING HELPER
   ========================================================= */

function grade(mark) {
  const value = Number(mark);

  if (!Number.isFinite(value)) return '';

  if (value >= 80) return 'A';
  if (value >= 75) return 'A-';
  if (value >= 70) return 'B+';
  if (value >= 65) return 'B';
  if (value >= 60) return 'B-';
  if (value >= 55) return 'C+';
  if (value >= 50) return 'C';
  if (value >= 45) return 'C-';
  if (value >= 40) return 'D+';
  if (value >= 35) return 'D';
  if (value >= 30) return 'D-';

  return 'E';
}

/* =========================================================
   START APPLICATION
   ========================================================= */

init();
