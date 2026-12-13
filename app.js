
/* =========================================================
   ITEN BOYS HIGH SCHOOL
   STUDENT MANAGEMENT SYSTEM
   Supabase-connected application
   ========================================================= */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const SUPABASE_URL = window.SUPABASE_CONFIG?.url;
const SUPABASE_KEY = window.SUPABASE_CONFIG?.publishableKey;

const sb = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

let db = {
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
};

let currentUser = null;
let currentPage = 'dashboard';
let editing = null;
let toastTimer;

const subjects = [
  ['101','English'],
  ['102','Kiswahili'],
  ['121','Mathematics'],
  ['231','Biology'],
  ['232','Physics'],
  ['233','Chemistry'],
  ['311','History & Government'],
  ['312','Geography'],
  ['313','CRE'],
  ['443','Agriculture'],
  ['451','Computer Studies'],
  ['565','Business Studies']
];

const gradeScale = [
  [80,'A',12],
  [75,'A-',11],
  [70,'B+',10],
  [65,'B',9],
  [60,'B-',8],
  [55,'C+',7],
  [50,'C',6],
  [45,'C-',5],
  [40,'D+',4],
  [35,'D',3],
  [30,'D-',2],
  [0,'E',1]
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

const schemas = {
  classes: {
    title: 'Class Management',
    key: 'id',
    fields: [
      ['form','Form','select',true,['1','2','3','4']],
      ['stream','Stream name','select',true,['East','West']],
      ['teacherTscNo','Class teacher (TSC number)','teacher',false],
      ['academicYear','Academic year','number',true]
    ]
  },

  students: {
    title: 'Students',
    key: 'admNo',
    fields: [
      ['admNo','Admission number','number',true],
      ['firstName','First name','text',true],
      ['surname','Surname','text',true],
      ['otherNames','Other names'],
      ['gender','Gender','select',true,['Male','Female']],
      ['dateOfBirth','Date of birth','date',true],
      ['kcpeMarks','KCPE marks','number'],
      ['town','Town'],
      ['postalAddress','Postal address'],
      ['previousSchool','Previous school'],
      ['class','Class / Stream','class',true],
      ['dormitory','Dormitory'],
      ['religion','Religion'],
      ['parentName','Parent / Guardian','text',false]
    ]
  },

  parents: {
    title: 'Parents / Guardians',
    key: 'parentId',
    fields: [
      ['fullName','Full name','text',true],
      ['relationship','Relationship','select',false,
        ['Father','Mother','Guardian','Other']],
      ['idNo','National ID number','text',true],
      ['contact','Phone number','tel',true],
      ['postalAddress','Postal address'],
      ['town','Town'],
      ['occupation','Occupation']
    ]
  },

  teachers: {
    title: 'Teachers',
    key: 'tscNo',
    fields: [
      ['tscNo','TSC number','text',true],
      ['firstName','First name','text',true],
      ['surname','Surname','text',true],
      ['idNo','National ID number','text',true],
      ['gender','Gender','select',false,['Male','Female']],
      ['department','Department'],
      ['contact','Phone number','tel'],
      ['email','Email','email'],
      ['dateReported','Date reported','date'],
      ['subjects','Subjects taught','multiselect',false,
        subjects.map(x => x[1])]
    ]
  },

  exams: {
    title: 'Examinations',
    key: 'examId',
    fields: [
      ['year','Year','number',true],
      ['term','Term','select',true,['1','2','3']],
      ['examType','Examination type','select',true,
        ['Opener','Mid-term','End-term','Mock','KCSE']]
    ]
  },

  results: {
    title: 'Examination results',
    key: 'resultId',
    fields: [
      ['admNo','Student','student',true],
      ['examId','Examination','exam',true],
      ['subjectCode','Subject','subject',true],
      ['marks','Marks (0–100)','number',true]
    ]
  },

  attendance: {
    title: 'Attendance',
    key: 'attendanceId',
    fields: [
      ['admNo','Student','student',true],
      ['attDate','Date','date',true],
      ['status','Status','select',true,
        ['Present','Absent','Late','Excused']]
    ]
  },

  fees: {
    title: 'Fee payments',
    key: 'receiptNo',
    fields: [
      ['receiptNo','Receipt number','text',true],
      ['admNo','Student','student',true],
      ['term','Term','select',true,['1','2','3']],
      ['year','Year','number',true],
      ['amountPaid','Amount paid (KSh)','number',true],
      ['paymentDate','Payment date','date',true]
    ]
  },

  'fee-structure': {
    title: 'Fee structure',
    key: 'id',
    fields: [
      ['form','Form','select',true,['1','2','3','4']],
      ['term','Term','select',true,['1','2','3']],
      ['year','Year','number',true],
      ['amountDue','Amount due (KSh)','number',true]
    ]
  },

  users: {
    title: 'User accounts',
    key: 'id',
    fields: [
      ['email','Staff email address','email',true],
      ['username','Username','text',true],
      ['role','Role','select',true,schoolRoles]
    ]
  }
};

function loadDB() {
  return {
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
  };
}

function save() {}

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  })[c]);
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => t.classList.remove('show'),
    2600
  );
}

function init() {
  $('#loginForm').addEventListener('submit', login);
  $('#logoutBtn').onclick = logout;

  $('#navigation').addEventListener('click', e => {
    const b = e.target.closest('[data-page]');
    if (b) showPage(b.dataset.page);
  });

  $('#modalClose').onclick = closeModal;
  $('#cancelModal').onclick = closeModal;
  $('#recordForm').onsubmit = saveRecord;

  $('#loginUser').value = '';
  $('#loginUser').type = 'email';
  $('#loginUser').autocomplete = 'username';

  const lab = $('#loginForm label');
  if (lab) lab.firstChild.textContent = 'Email address';

  const hint = $('.hint');
  if (hint) {
    hint.textContent =
      'Sign in using the email address and password registered in Supabase Authentication.';
  }
}

async function login(e) {
  e.preventDefault();
  $('#loginError').textContent = 'Signing in…';

  try {
    const { data, error } = await sb.auth.signInWithPassword({
      email: $('#loginUser').value.trim(),
      password: $('#loginPass').value
    });

    if (error) throw error;

    const { data: profile, error: pe } = await sb
      .from('profiles')
      .select('id,username,role')
      .eq('id', data.user.id)
      .single();

    if (pe) {
      throw new Error(
        'Your account has no school profile. Ask the system administrator to assign a role.'
      );
    }

    currentUser = {
      id: data.user.id,
      username: profile.username,
      role: profile.role
    };

    await loadSchoolData();

    $('#loginScreen').classList.add('hidden');
    $('#app').classList.remove('hidden');
    $('#userLabel').textContent =
      profile.username + ' · ' + profile.role;

    applyPermissions();
    showPage('dashboard');

  } catch (err) {
    $('#loginError').textContent =
      err.message || 'Unable to sign in.';
  }
}

async function logout() {
  await sb.auth.signOut();

  currentUser = null;
  db = loadDB();

  $('#app').classList.add('hidden');
  $('#loginScreen').classList.remove('hidden');
  $('#loginPass').value = '';
  $('#loginError').textContent = '';
}

/* =========================================================
   PART 2: DATABASE, PERMISSIONS, NAVIGATION AND DASHBOARD
   ========================================================= */

const tableMap = {
  'fee-structure': 'fee_structure',
  users: 'profiles'
};

const primaryMap = {
  classes: 'id',
  students: 'adm_no',
  parents: 'parent_id',
  teachers: 'tsc_no',
  exams: 'exam_id',
  results: 'result_id',
  attendance: 'attendance_id',
  fees: 'receipt_no',
  'fee-structure': 'form',
  users: 'id'
};

const camel = s => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const snake = s => s.replace(/[A-Z]/g, c => '_' + c.toLowerCase());

function fromRow(row) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    out[camel(k)] = v;
  }
  return out;
}

function toRow(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && k !== 'subjects') {
      out[snake(k)] = v;
    }
  }
  return out;
}

async function loadSchoolData() {
  const pages = [
    'classes','students','parents','teachers',
    'exams','results','attendance','fees',
    'fee-structure','users'
  ];

  for (const page of pages) {
    const table = tableMap[page] || page;

    const { data, error } = await sb
      .from(table)
      .select('*');

    if (error) throw error;

    db[page] = (data || []).map(fromRow);
  }

  const { data: ts, error: te } = await sb
    .from('teacher_subjects')
    .select('tsc_no,subject_code');

  if (te) throw te;

  for (const t of db.teachers) {
    t.subjects = (ts || [])
      .filter(x => x.tsc_no === t.tscNo)
      .map(x =>
        subjects.find(s => s[0] === x.subject_code)?.[1]
        || x.subject_code
      );
  }

  db.next = {};
}

async function refreshPage() {
  await loadSchoolData();
  showPage(currentPage);
}

function applyPermissions() {
  const role = String(currentUser.role || '').toLowerCase();

  const isAdmin = [
    'administrator','admin','super_admin'
  ].includes(role);

  const teacherPages = [
    'dashboard','students','exams','results',
    'attendance','reports'
  ];

  const financePages = [
    'dashboard','students','fees','reports'
  ];

  const headPages = [
    'dashboard','classes','students','parents',
    'teachers','exams','results','attendance',
    'fees','fee-structure','reports'
  ];

  const registrarPages = [
    'dashboard','students','parents','classes','reports'
  ];

  const librarianPages = [
    'dashboard','students'
  ];

  const boardingPages = [
    'dashboard','students','attendance'
  ];

  const secretaryPages = [
    'dashboard','students','parents','teachers','reports'
  ];

  $$('.nav').forEach(b => {
    const p = b.dataset.page;

    const allowed =
      isAdmin ||
      (role === 'teacher' && teacherPages.includes(p)) ||
      (role === 'finance' && financePages.includes(p)) ||
      (role === 'head teacher' && headPages.includes(p)) ||
      (role === 'deputy head teacher' && headPages.includes(p)) ||
      (role === 'registrar' && registrarPages.includes(p)) ||
      (role === 'librarian' && librarianPages.includes(p)) ||
      (role === 'boarding master' && boardingPages.includes(p)) ||
      (role === 'secretary' && secretaryPages.includes(p)) ||
      (role === 'guidance & counselling' &&
        ['dashboard','students'].includes(p)) ||
      (role === 'storekeeper' && p === 'dashboard');

    b.classList.toggle('hidden', !allowed);
  });
}

const titles = {
  dashboard: 'Dashboard',
  classes: 'Class Management',
  students: 'Student records',
  parents: 'Parents & guardians',
  teachers: 'Teacher records',
  exams: 'Examinations & results',
  results: 'Enter examination marks',
  attendance: 'Attendance register',
  fees: 'Fee payments',
  'fee-structure': 'Fee structure',
  reports: 'Reports & statements',
  users: 'User accounts',
  settings: 'Settings & backup'
};

function showPage(page) {
  if (!titles[page]) return;

  currentPage = page;

  $$('.nav').forEach(b =>
    b.classList.toggle('active', b.dataset.page === page)
  );

  $('#pageTitle').textContent = titles[page];

  $('#crumb').textContent =
    page === 'dashboard'
      ? 'OVERVIEW'
      : page.replace('-', ' ').toUpperCase();

  const c = $('#pageContent');

  if (page === 'dashboard') {
    c.innerHTML = dashboard();
  } else if (page === 'reports') {
    c.innerHTML = reportsPage();
  } else if (page === 'settings') {
    c.innerHTML = settingsPage();
  } else {
    c.innerHTML = modulePage(page);
  }

  bindPage();
}

function dashboard() {
  const today = new Date().toISOString().slice(0, 10);

  const present = db.attendance.filter(
    x => x.attDate === today && x.status === 'Present'
  ).length;

  const paid = db.fees.reduce(
    (s, x) => s + Number(x.amountPaid || 0),
    0
  );

  return `
    <div class="welcome">
      <div>
        <p class="eyebrow">SCHOOL ADMINISTRATION PORTAL</p>
        <h3>Welcome, ${esc(currentUser.username)}</h3>
        <p>Manage student records, academic performance, attendance and school finances.</p>
      </div>
      <div class="crest">IB</div>
    </div>

    <div class="stats">
      ${stat('Total students', db.students.length, '♙', 'Registered learners')}
      ${stat('Teachers', db.teachers.length, '♜', 'Teaching staff')}
      ${stat('Parents / guardians', db.parents.length, '♧', 'Linked contacts')}
      ${stat('Fees collected', 'KSh ' + paid.toLocaleString('en-KE'), 'KSh', 'All recorded payments')}
    </div>

    <div class="section-head">
      <h3>Quick access</h3>
    </div>

    <div class="quick-grid">
      ${quick('♙','Register student','Add a new student','students')}
      ${quick('▦','Manage classes','Create forms and streams','classes')}
      ${quick('♧','Add parent','Create guardian record','parents')}
      ${quick('▤','Create examination','Set up an exam','exams')}
      ${quick('✓','Take attendance','Open class register','attendance')}
      ${quick('KSh','Record payment','Enter fee payment','fees')}
      ${quick('▥','View reports','Generate school reports','reports')}
      ${quick('♜','Add teacher','Register teaching staff','teachers')}
      ${quick('⚙','Manage accounts','Manage system users','users')}
    </div>

    <div class="panel" style="margin-top:20px">
      <div class="section-head">
        <h3>Recently registered students</h3>
        <button class="outline small-btn" data-go="students">
          View students
        </button>
      </div>
      ${simpleTable('students',
        ['admNo','firstName','surname','form','class'],5)}
    </div>
  `;
}

function stat(a, b, c, d) {
  return `
    <div class="stat">
      <div class="stat-top">
        <span>${a}</span>
        <span class="stat-icon">${c}</span>
      </div>
      <strong>${b}</strong>
      <small>${d}</small>
    </div>
  `;
}

function quick(i, t, d, p) {
  return `
    <button class="quick" data-go="${p}">
      <span>${i}</span>
      <b>${t}</b>
      <small>${d}</small>
    </button>
  `;
}
// ==========================================
// PART 3: MODULES, TABLES, FORMS AND RECORDS
// ==========================================

function modulePage(page) {
  const rows = db[page] || [];
  const schema = schemas[page];

  if (!schema) {
    $('#content').innerHTML = '<p>Module not found.</p>';
    return;
  }

  const canAdd = page !== 'users' || isAdmin();
  const canEdit = page !== 'users' || isAdmin();

  $('#content').innerHTML = `
    <div class="page-heading">
      <div>
        <h2>${esc(titles[page] || page)}</h2>
        <p>Manage ${esc((titles[page] || page).toLowerCase())} records.</p>
      </div>
      ${canAdd ? `<button class="btn btn-primary" id="addRecord">+ Add New</button>` : ''}
    </div>
    <div class="table-container">
      ${renderTable(page, rows)}
    </div>
  `;

  if (canAdd) {
    $('#addRecord')?.addEventListener('click', () => openModal(page));
  }

  bindTable(page, canEdit);
}

function renderTable(page, rows) {
  const schema = schemas[page];

  if (!rows.length) {
    return '<p class="empty-state">No records found.</p>';
  }

  const fields = schema.map(f => f[0]);

  return `
    <table class="data-table">
      <thead>
        <tr>
          ${fields.map(k => `<th>${esc(labelFor(k))}</th>`).join('')}
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map((r, i) => `
          <tr>
            ${fields.map(k => `<td>${esc(cellValue(k, r[k]))}</td>`).join('')}
            <td class="table-actions">
              <button class="btn btn-sm btn-secondary edit-row"
                data-index="${i}" ${page === 'users' && !isAdmin() ? 'disabled' : ''}>
                Edit
              </button>
              ${page !== 'users' ? `
                <button class="btn btn-sm btn-danger delete-row"
                  data-index="${i}">Delete</button>
              ` : ''}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function labelFor(k) {
  return String(k)
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function cellValue(k, v) {
  if (v === null || v === undefined || v === '') return '—';

  if (k === 'password') return '••••••••';

  if (typeof v === 'boolean') return v ? 'Yes' : 'No';

  return String(v);
}

function simpleTable(page, fields, limit = 100) {
  const rows = (db[page] || []).slice(0, limit);

  if (!rows.length) {
    return '<p class="empty-state">No records available.</p>';
  }

  return `
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>${fields.map(f => `<th>${esc(labelFor(f))}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${rows.map(r => `
            <tr>
              ${fields.map(f => `<td>${esc(cellValue(f, r[f]))}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function bindTable(page, canEdit = true) {
  $$('.edit-row').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!canEdit) return;
      openModal(page, Number(btn.dataset.index));
    });
  });

  $$('.delete-row').forEach(btn => {
    btn.addEventListener('click', () => {
      deleteRecord(page, Number(btn.dataset.index));
    });
  });
}

function openModal(page, index = null) {
  if (!schemas[page]) return;

  editing = index;

  const row = index === null ? {} : (db[page][index] || {});
  const schema = schemas[page];

  const fields = schema.map(f => fieldHTML(f, row)).join('');

  $('#modalTitle').textContent =
    `${index === null ? 'Add' : 'Edit'} ${titles[page] || page}`;

  $('#modalBody').innerHTML = `
    <form id="recordForm">
      <div class="form-grid">${fields}</div>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" id="cancelModal">
          Cancel
        </button>
        <button type="submit" class="btn btn-primary">
          ${index === null ? 'Save Record' : 'Update Record'}
        </button>
      </div>
    </form>
  `;

  $('#cancelModal').addEventListener('click', closeModal);
  $('#recordForm').addEventListener('submit', saveRecord);

  $('#modal')?.classList.add('active');
  $('#modal')?.classList.remove('hidden');
}

function fieldHTML(f, r) {
  const [key, type, required = false, options = []] = f;
  const value = r[key] ?? '';
  const requiredAttr = required ? 'required' : '';
  const id = `field_${key}`;

  if (key === 'id' || key === 'created_at') return '';

  if (key === 'email' && editing !== null && currentPage === 'users') {
    return `
      <div class="form-group">
        <label for="${id}">${esc(labelFor(key))}</label>
        <input id="${id}" name="${key}" type="email"
          value="${esc(value)}" readonly>
      </div>
    `;
  }

  if (type === 'select') {
    let choices = options || [];

    if (key === 'className' || key === 'class_name') {
      choices = (db.classes || []).map(c => c.className || c.class_name);
    }

    if (key === 'student_id') {
      choices = (db.students || []).map(s => ({
        value: s.id,
        label: `${s.admissionNo || s.admission_no || ''} - ${s.firstName || s.first_name || ''} ${s.lastName || s.last_name || ''}`
      }));
    }

    if (key === 'teacher_id') {
      choices = (db.teachers || []).map(t => ({
        value: t.id,
        label: `${t.firstName || t.first_name || ''} ${t.lastName || t.last_name || ''}`
      }));
    }

    return `
      <div class="form-group">
        <label for="${id}">${esc(labelFor(key))}${required ? ' *' : ''}</label>
        <select id="${id}" name="${key}" ${requiredAttr}>
          <option value="">Select ${esc(labelFor(key))}</option>
          ${choices.map(opt => {
            const optionValue = typeof opt === 'object' ? opt.value : opt;
            const optionLabel = typeof opt === 'object' ? opt.label : opt;
            return `
              <option value="${esc(optionValue)}"
                ${String(value) === String(optionValue) ? 'selected' : ''}>
                ${esc(optionLabel)}
              </option>
            `;
          }).join('')}
        </select>
      </div>
    `;
  }

  if (type === 'textarea') {
    return `
      <div class="form-group">
        <label for="${id}">${esc(labelFor(key))}${required ? ' *' : ''}</label>
        <textarea id="${id}" name="${key}" ${requiredAttr}>${esc(value)}</textarea>
      </div>
    `;
  }

  let inputType = type;

  if (!['text', 'email', 'number', 'date', 'password', 'tel'].includes(inputType)) {
    inputType = 'text';
  }

  const readOnly = key === 'id' ? 'readonly' : '';

  return `
    <div class="form-group">
      <label for="${id}">${esc(labelFor(key))}${required ? ' *' : ''}</label>
      <input id="${id}" name="${key}" type="${inputType}"
        value="${esc(value)}" ${requiredAttr} ${readOnly}
        ${inputType === 'number' ? 'step="any"' : ''}>
    </div>
  `;
}

function closeModal() {
  $('#modal')?.classList.remove('active');
  $('#modal')?.classList.add('hidden');
  editing = null;
}

async function saveRecord(e) {
  e.preventDefault();

  const form = e.target;
  const page = currentPage;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  try {
    if (page === 'classes') {
      data.className = data.className || data.class_name;

      if (!data.className) {
        throw new Error('Please enter the class name.');
      }
    }

    if (page === 'students') {
      if (!data.className && !data.class_name) {
        throw new Error('Please select a class for this student.');
      }
    }

    if (page === 'results') {
      const marks = Number(data.marks);

      if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
        throw new Error('Marks must be between 0 and 100.');
      }
    }

    if (page === 'users') {
      if (!isAdmin()) {
        throw new Error('Only the Administrator can manage staff accounts.');
      }

      if (editing === null) {
        const email = String(data.email || '').trim().toLowerCase();
        const username = String(data.username || '').trim();
        const role = String(data.role || '').trim();

        if (!email || !username || !role) {
          throw new Error('Email, username and role are required.');
        }

        const { data: response, error } = await sb.functions.invoke(
          'admin-create-user',
          {
            body: { email, username, role }
          }
        );

        if (error) {
          let details = error.message || 'Unknown error';

          try {
            if (error.context) {
              const responseText = await error.context.clone().text();

              if (responseText) {
                try {
                  const responseData = JSON.parse(responseText);
                  details = responseData.error ||
                    responseData.message ||
                    responseText;
                } catch (_) {
                  details = responseText;
                }
              }
            }
          } catch (_) {}

          console.error('Staff account creation error:', error);
          throw new Error(details);
        }

        if (response?.error) {
          throw new Error(response.error);
        }

        toast(response?.message || 'Staff invitation sent successfully.');
      } else {
        const existing = db.users[editing];

        if (!existing?.id) {
          throw new Error('Could not identify the staff account to update.');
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
      }

      await loadSchoolData();
      closeModal();
      showPage('users');
      return;
    }

    const table = tableMap[page];

    if (!table) {
      throw new Error('Database table mapping is missing for this module.');
    }

    const payload = toRow(data);

    if (editing === null) {
      const { error } = await sb.from(table).insert(payload);
      if (error) throw error;
    } else {
      const existing = db[page][editing];
      const primaryKey = primaryMap[page];

      if (!existing || !primaryKey || !existing[primaryKey]) {
        throw new Error('Could not identify the record to update.');
      }

      const { error } = await sb
        .from(table)
        .update(payload)
        .eq(primaryKey, existing[primaryKey]);

      if (error) throw error;
    }

    await loadSchoolData();
    closeModal();
    showPage(page);

    toast(editing === null
      ? 'Record saved successfully.'
      : 'Record updated successfully.');

  } catch (err) {
    console.error('Save record error:', err);

    if (page === 'users') {
      alert(
        'STAFF ACCOUNT ERROR:\n\n' +
        (err.message || 'An unexpected error occurred.')
      );
    } else {
      toast(err.message || 'Unable to save record.');
    }
  }
}
// ==========================================
// PART 4: DELETE, EXPORT, REPORTS AND SETTINGS
// ==========================================

async function deleteRecord(page, index) {
  if (page === 'users') {
    toast('Staff accounts cannot be deleted from this screen.');
    return;
  }

  const record = db[page]?.[index];
  const table = tableMap[page];
  const primaryKey = primaryMap[page];

  if (!record || !table || !primaryKey || !record[primaryKey]) {
    toast('Unable to identify this record.');
    return;
  }

  if (!confirm('Are you sure you want to delete this record?')) {
    return;
  }

  try {
    const { error } = await sb
      .from(table)
      .delete()
      .eq(primaryKey, record[primaryKey]);

    if (error) throw error;

    await loadSchoolData();
    showPage(page);
    toast('Record deleted successfully.');
  } catch (err) {
    console.error('Delete record error:', err);
    toast(err.message || 'Unable to delete record.');
  }
}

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

function reportsPage() {
  $('#content').innerHTML = `
    <div class="page-heading">
      <div>
        <h2>Reports</h2>
        <p>Generate school management reports.</p>
      </div>
    </div>

    <div class="dashboard-grid">
      <div class="card">
        <h3>Student Report</h3>
        <p>View registered students.</p>
        <button class="btn btn-primary" data-report="students">
          Generate
        </button>
      </div>

      <div class="card">
        <h3>Class Report</h3>
        <p>View available classes.</p>
        <button class="btn btn-primary" data-report="classes">
          Generate
        </button>
      </div>

      <div class="card">
        <h3>Examination Results</h3>
        <p>View examination marks and grades.</p>
        <button class="btn btn-primary" data-report="results">
          Generate
        </button>
      </div>

      <div class="card">
        <h3>Fee Report</h3>
        <p>View student fee records.</p>
        <button class="btn btn-primary" data-report="fees">
          Generate
        </button>
      </div>

      <div class="card">
        <h3>Attendance Report</h3>
        <p>View attendance records.</p>
        <button class="btn btn-primary" data-report="attendance">
          Generate
        </button>
      </div>
    </div>

    <div id="reportOutput"></div>
  `;

  bindReports();
}

function bindReports() {
  $$('[data-report]').forEach(button => {
    button.addEventListener('click', () => {
      generateReport(button.dataset.report);
    });
  });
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
        <button class="btn btn-secondary" id="exportReport">
          Export CSV
        </button>
      </div>
      ${simpleTable(type, fields)}
    </div>
  `;

  $('#exportReport')?.addEventListener('click', () => exportCSV(type));
}

function grade(m) {
  const marks = Number(m);

  if (!Number.isFinite(marks)) return '';

  if (marks >= 80) return 'A';
  if (marks >= 70) return 'B';
  if (marks >= 60) return 'C';
  if (marks >= 50) return 'D';
  return 'E';
}

function settingsPage() {
  $('#content').innerHTML = `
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
          <option value="teachers">Teachers</option>
          <option value="results">Results</option>
          <option value="fees">Fees</option>
          <option value="attendance">Attendance</option>
        </select>
      </div>

      <button class="btn btn-primary" id="exportSelected">
        Export Selected Records
      </button>
    </div>
  `;

  bindSettings();
}

function bindSettings() {
  $('#exportSelected')?.addEventListener('click', () => {
    const page = $('#exportTable')?.value;

    if (page) exportCSV(page);
  });
}

function bindPage() {
  // Bind navigation links.
  $$('[data-page]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      showPage(link.dataset.page);
    });
  });

  // Bind logout controls.
  $('#logout')?.addEventListener('click', logout);
  $('#logoutBtn')?.addEventListener('click', logout);
}

// ==========================================
// APPLICATION START
// ==========================================

init();
