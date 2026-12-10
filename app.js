
/* Iten Boys High School SMS - Supabase-connected build. */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const SUPABASE_URL = window.SUPABASE_CONFIG?.url;
const SUPABASE_KEY = window.SUPABASE_CONFIG?.publishableKey;
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let db = {
    students: [],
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

const gradeScale = [
    [80, 'A', 12],
    [75, 'A-', 11],
    [70, 'B+', 10],
    [65, 'B', 9],
    [60, 'B-', 8],
    [55, 'C+', 7],
    [50, 'C', 6],
    [45, 'C-', 5],
    [40, 'D+', 4],
    [35, 'D', 3],
    [30, 'D-', 2],
    [0, 'E', 1]
];

const schemas = {
    students: {
        title: 'Students',
        key: 'admNo',
        fields: [
            ['admNo', 'Admission number', 'number', true],
            ['firstName', 'First name', 'text', true],
            ['surname', 'Surname', 'text', true],
            ['otherNames', 'Other names'],
            ['gender', 'Gender', 'select', true, ['Male', 'Female']],
            ['dateOfBirth', 'Date of birth', 'date', true],
            ['kcpeMarks', 'KCPE marks', 'number'],
            ['town', 'Town'],
            ['postalAddress', 'Postal address'],
            ['previousSchool', 'Previous school'],
            ['form', 'Form', 'select', true, ['1', '2', '3', '4']],
            ['class', 'Class / Stream', 'text', true],
            ['dormitory', 'Dormitory'],
            ['religion', 'Religion'],
            ['parentId', 'Parent / Guardian', 'parent', false]
        ]
    },

    parents: {
        title: 'Parents / Guardians',
        key: 'parentId',
        fields: [
            ['fullName', 'Full name', 'text', true],
            ['relationship', 'Relationship', 'select', false, ['Father', 'Mother', 'Guardian', 'Other']],
            ['idNo', 'National ID number', 'text', true],
            ['contact', 'Phone number', 'tel', true],
            ['postalAddress', 'Postal address'],
            ['town', 'Town'],
            ['occupation', 'Occupation']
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
            ['department', 'Department'],
            ['contact', 'Phone number', 'tel'],
            ['email', 'Email', 'email'],
            ['dateReported', 'Date reported', 'date'],
            ['subjects', 'Subjects taught', 'multiselect', false, subjects.map(x => x[1])]
        ]
    },

    exams: {
        title: 'Examinations',
        key: 'examId',
        fields: [
            ['year', 'Year', 'number', true],
            ['term', 'Term', 'select', true, ['1', '2', '3']],
            ['examType', 'Examination type', 'select', true, ['Opener', 'Mid-term', 'End-term', 'Mock', 'KCSE']]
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
            ['status', 'Status', 'select', true, ['Present', 'Absent', 'Late', 'Excused']]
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
        key: 'id',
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
            ['username', 'Username', 'text', true],
            ['role', 'Role', 'select', true, ['Administrator', 'Teacher', 'Finance']]
        ]
    }
};

function loadDB() {
    return {
        students: [],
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
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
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
        hint.textContent = 'Sign in using the email address and password registered in Supabase Authentication.';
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
            throw new Error('Your account has no school profile. Ask the system administrator to assign a role.');
        }

        currentUser = {
            id: data.user.id,
            username: profile.username,
            role: profile.role
        };

        await loadSchoolData();

        $('#loginScreen').classList.add('hidden');
        $('#app').classList.remove('hidden');
        $('#userLabel').textContent = profile.username + ' · ' + profile.role;

        applyPermissions();
        showPage('dashboard');

    } catch (err) {
        $('#loginError').textContent = err.message || 'Unable to sign in.';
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

const tableMap = {
    'fee-structure': 'fee_structure',
    users: 'profiles'
};

const primaryMap = {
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
        const table = tableMap[page] || page;

        const { data, error } = await sb.from(table).select('*');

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
            .map(x => subjects.find(s => s[0] === x.subject_code)?.[1] || x.subject_code);
    }

    db.next = {};
}

async function refreshPage() {
    await loadSchoolData();
    showPage(currentPage);
}

function applyPermissions() {
    const role = currentUser.role;

    $$('.nav').forEach(b => {
        const p = b.dataset.page;

        let ok =
            role === 'Administrator' ||
            (role === 'Teacher' && [
                'dashboard',
                'students',
                'exams',
                'results',
                'attendance',
                'reports'
            ].includes(p)) ||
            (role === 'Finance' && [
                'dashboard',
                'students',
                'fees',
                'reports'
            ].includes(p));

        b.classList.toggle('hidden', !ok);
    });
}

/* RESULTS PAGE IS NOW INCLUDED HERE */
const titles = {
    dashboard: 'Dashboard',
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

    $$('.nav').forEach(b => {
        b.classList.toggle('active', b.dataset.page === page);
    });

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
            ${quick('♙', 'Register student', 'Add a new student', 'students')}
            ${quick('♧', 'Add parent', 'Create guardian record', 'parents')}
            ${quick('▤', 'Create examination', 'Set up an exam', 'exams')}
            ${quick('✓', 'Take attendance', 'Open class register', 'attendance')}
            ${quick('KSh', 'Record payment', 'Enter fee payment', 'fees')}
            ${quick('▥', 'View reports', 'Generate school reports', 'reports')}
            ${quick('♜', 'Add teacher', 'Register teaching staff', 'teachers')}
            ${quick('⚙', 'Manage accounts', 'Manage system users', 'users')}
        </div>

        <div class="panel" style="margin-top:20px">
            <div class="section-head">
                <h3>Recently registered students</h3>
                <button class="outline small-btn" data-go="students">View students</button>
            </div>
            ${simpleTable('students', ['admNo', 'firstName', 'surname', 'form', 'class'], 5)}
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

function modulePage(page) {
    const schema = schemas[page];

    if (!schema) return '';

    let rows = db[page] || [];

    let canAdd =
        currentUser.role === 'Administrator' ||
        (currentUser.role === 'Teacher' && ['exams', 'attendance'].includes(page)) ||
        (currentUser.role === 'Finance' && page === 'fees');

    if (page === 'results') {
        canAdd =
            currentUser.role === 'Administrator' ||
            currentUser.role === 'Teacher';
    }

    if (page === 'fee-structure' || page === 'parents' || page === 'teachers') {
        canAdd = currentUser.role === 'Administrator';
    }

    if (page === 'users') canAdd = false;

    let extra = page === 'exams'
        ? `<button class="outline" data-go="results">Enter marks</button>`
        : '';

    return `
        <div class="section-head">
            <div>
                <h3>${schema.title}</h3>
                <p class="muted">${rows.length} record(s) in Supabase</p>
            </div>

            <div class="toolbar">
                ${extra}

                ${canAdd ? `
                    <button class="primary" id="addRecord">
                        ＋ Add ${page === 'results' ? 'result' : page === 'exams' ? 'examination' : schema.title.replace(/s$/, '').toLowerCase()}
                    </button>
                ` : ''}
            </div>
        </div>

        <div class="panel">
            <div class="toolbar" style="margin-bottom:14px">
                <input class="search" id="tableSearch" placeholder="Search ${schema.title.toLowerCase()}...">
                <button class="outline" id="exportCsv">Export CSV</button>
            </div>

            <div id="tableHost">
                ${renderTable(page, rows)}
            </div>
        </div>
    `;
}

function renderTable(page, rows) {
    const cols = {
        students: ['admNo', 'firstName', 'surname', 'gender', 'form', 'class', 'parentId'],
        parents: ['fullName', 'relationship', 'idNo', 'contact', 'town'],
        teachers: ['tscNo', 'firstName', 'surname', 'department', 'contact', 'email'],
        exams: ['year', 'term', 'examType'],
        results: ['admNo', 'examId', 'subjectCode', 'marks'],
        attendance: ['admNo', 'attDate', 'status'],
        fees: ['receiptNo', 'admNo', 'term', 'year', 'amountPaid', 'paymentDate'],
        'fee-structure': ['form', 'term', 'year', 'amountDue'],
        users: ['username', 'role']
    };

    const fields = cols[page] || [];

    if (!rows.length) {
        return '<div class="empty">No records yet. Use the Add button to create your first record.</div>';
    }

    return `
        <table>
            <thead>
                <tr>
                    ${fields.map(k => `<th>${esc(labelFor(k))}</th>`).join('')}
                    <th>Actions</th>
                </tr>
            </thead>

            <tbody>
                ${rows.map((r, i) => `
                    <tr>
                        ${fields.map(k => `<td>${cellValue(k, r[k])}</td>`).join('')}

                        <td>
                            <div class="actions">
                                <button class="action" data-edit="${i}">Edit</button>
                                <button class="action danger" data-delete="${i}">Delete</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function labelFor(k) {
    return ({
        admNo: 'Admission No.',
        firstName: 'First name',
        surname: 'Surname',
        otherNames: 'Other names',
        gender: 'Gender',
        dateOfBirth: 'Date of birth',
        kcpeMarks: 'KCPE marks',
        parentId: 'Parent',
        tscNo: 'TSC No.',
        idNo: 'ID No.',
        contact: 'Contact',
        examId: 'Exam',
        subjectCode: 'Subject',
        marks: 'Marks',
        attDate: 'Date',
        status: 'Status',
        receiptNo: 'Receipt No.',
        amountPaid: 'Amount paid',
        amountDue: 'Amount due',
        paymentDate: 'Payment date',
        examType: 'Exam type',
        form: 'Form',
        class: 'Class',
        term: 'Term',
        year: 'Year',
        role: 'Role',
        fullName: 'Full name',
        relationship: 'Relationship',
        town: 'Town',
        department: 'Department',
        email: 'Email',
        postalAddress: 'Postal address'
    })[k] || k;
}

function cellValue(k, v) {
    if (k === 'parentId') {
        return esc(db.parents.find(x => x.parentId == v)?.fullName || v);
    }

    if (k === 'admNo' && v && currentPage !== 'students') {
        const student = db.students.find(x => x.admNo == v);

        return esc((student?.firstName || '') + ' ' + (student?.surname || '')) +
            ' <small>(' + esc(v) + ')</small>';
    }

    if (k === 'subjectCode') {
        return esc(subjects.find(x => x[0] === v)?.[1] || v);
    }

    if (k === 'examId') {
        const exam = db.exams.find(x => x.examId == v);
        return esc(exam ? exam.year + ' T' + exam.term : v);
    }

    if (k === 'status') {
        return `<span class="pill ${v === 'Present' ? 'good' : v === 'Absent' ? 'bad' : 'warn'}">${esc(v)}</span>`;
    }

    if (['amountPaid', 'amountDue'].includes(k)) {
        return 'KSh ' + Number(v || 0).toLocaleString('en-KE');
    }

    return esc(v);
}

function simpleTable(page, fields, limit) {
    const rows = (db[page] || []).slice(-limit).reverse();

    if (!rows.length) {
        return '<div class="empty">No student records available.</div>';
    }

    return `
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>${fields.map(x => `<th>${labelFor(x)}</th>`).join('')}</tr>
                </thead>

                <tbody>
                    ${rows.map(r => `
                        <tr>
                            ${fields.map(k => `<td>${cellValue(k, r[k])}</td>`).join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function bindPage() {
    $$('[data-go]').forEach(b => {
        b.onclick = () => showPage(b.dataset.go);
    });

    const add = $('#addRecord');

    if (add) {
        add.onclick = () => openModal(currentPage);
    }

    const search = $('#tableSearch');

    if (search) {
        search.oninput = () => {
            const rows = (db[currentPage] || []).filter(r =>
                Object.values(r).join(' ').toLowerCase().includes(search.value.toLowerCase())
            );

            $('#tableHost').innerHTML = renderTable(currentPage, rows);
            bindTable();
        };
    }

    const csv = $('#exportCsv');

    if (csv) {
        csv.onclick = () => exportCSV(currentPage);
    }

    bindTable();

    if (currentPage === 'reports') bindReports();
    if (currentPage === 'settings') bindSettings();
}

function bindTable() {
    $$('[data-edit]').forEach(b => {
        b.onclick = () => openModal(currentPage, Number(b.dataset.edit));
    });

    $$('[data-delete]').forEach(b => {
        b.onclick = () => deleteRecord(currentPage, Number(b.dataset.delete));
    });
}

function openModal(page, index = null) {
    editing = index;

    const schema = schemas[page];
    const record = index === null ? {} : { ...db[page][index] };

    $('#modalTitle').textContent =
        (index === null ? 'Add ' : 'Edit ') + schema.title.replace(/s$/, '');

    $('#modalEyebrow').textContent = schema.title.toUpperCase();

    $('#formFields').innerHTML = schema.fields
        .map(f => fieldHTML(f, record))
        .join('');

    $('#modal').classList.remove('hidden');
}

function fieldHTML(f, r) {
    const [key, label, type = 'text', required = false, opts = []] = f;

    let value = r[key] ?? '';

    if (key === 'receiptNo' && !value) {
        value = 'RC' + Date.now().toString().slice(-8);
    }

    if (key === 'year' && !value) {
        value = new Date().getFullYear();
    }

    if (['dateOfBirth', 'dateReported', 'attDate', 'paymentDate'].includes(key) && !value) {
        value = new Date().toISOString().slice(0, 10);
    }

    let control = '';

    if (['select', 'parent', 'student', 'exam', 'subject'].includes(type)) {
        let options =
            type === 'parent'
                ? db.parents.map(x => [x.parentId, x.fullName])
                : type === 'student'
                    ? db.students.map(x => [x.admNo, x.admNo + ' - ' + x.firstName + ' ' + x.surname])
                    : type === 'exam'
                        ? db.exams.map(x => [x.examId, x.year + ' Term ' + x.term + ' ' + x.examType])
                        : type === 'subject'
                            ? subjects
                            : opts.map(x => [x, x]);

        control = `
            <select name="${key}" ${required ? 'required' : ''}>
                <option value="">Select...</option>

                ${options.map(o => `
                    <option value="${esc(o[0])}" ${String(value) === String(o[0]) ? 'selected' : ''}>
                        ${esc(o[1])}
                    </option>
                `).join('')}
            </select>
        `;

    } else if (type === 'multiselect') {
        control = `
            <select name="${key}" multiple>
                ${opts.map(x => `
                    <option ${Array.isArray(value) && value.includes(x) ? 'selected' : ''}>
                        ${esc(x)}
                    </option>
                `).join('')}
            </select>
        `;

    } else {
        control = `
            <input
                name="${key}"
                type="${type}"
                value="${esc(value)}"
                ${required ? 'required' : ''}
                ${type === 'number' && key === 'marks' ? 'min="0" max="100" step="0.01"' : ''}
            >
        `;
    }

    return `
        <div class="field">
            <label>${label}${required ? ' *' : ''}</label>
            ${control}
        </div>
    `;
}

function closeModal() {
    $('#modal').classList.add('hidden');
    editing = null;
}

async function saveRecord(e) {
    e.preventDefault();

    const page = currentPage;
    const schema = schemas[page];
    const data = {};

    for (const f of schema.fields) {
        const el = $(`[name="${f[0]}"]`);

        data[f[0]] =
            f[2] === 'multiselect'
                ? [...el.selectedOptions].map(o => o.value)
                : el?.value ?? '';

        if (f[2] === 'number') {
            data[f[0]] = data[f[0]] === '' ? null : Number(data[f[0]]);
        }

        if (data[f[0]] === '') {
            data[f[0]] = null;
        }
    }

    /* Validate examination marks */
    if (page === 'results') {
        if (
            data.marks === null ||
            !Number.isFinite(data.marks) ||
            data.marks < 0 ||
            data.marks > 100
        ) {
            toast('Enter valid marks between 0 and 100.');
            return;
        }
    }

    if (page === 'users') {
        const target = db.users[editing];

        if (!target) {
            toast('Staff accounts must first be created in Supabase Authentication.');
            return;
        }

        try {
            const { error } = await sb
                .from('profiles')
                .update({
                    username: data.username,
                    role: data.role
                })
                .eq('id', target.id);

            if (error) throw error;

            await refreshPage();
            closeModal();
            toast('Staff profile updated');

        } catch (err) {
            toast(err.message || 'Could not update profile');
        }

        return;
    }

    try {
        let row = toRow(data);

        if (page === 'teachers') {
            delete row.subjects;
        }

        if (editing !== null) {
            const old = db[page][editing];
            const pk = primaryMap[page];

            if (page === 'fee-structure') {
                const { error } = await sb
                    .from('fee_structure')
                    .update(row)
                    .match({
                        form: old.form,
                        term: old.term,
                        year: old.year
                    });

                if (error) throw error;

            } else {
                const { error } = await sb
                    .from(tableMap[page] || page)
                    .update(row)
                    .eq(pk, old[camel(pk)]);

                if (error) throw error;
            }

        } else {
            const { error } = await sb
                .from(tableMap[page] || page)
                .insert(row);

            if (error) throw error;
        }

        if (page === 'teachers') {
            const tsc = data.tscNo;

            const { error: delErr } = await sb
                .from('teacher_subjects')
                .delete()
                .eq('tsc_no', tsc);

            if (delErr) throw delErr;

            const selected = (data.subjects || [])
                .map(name => ({
                    tsc_no: tsc,
                    subject_code: subjects.find(x => x[1] === name)?.[0]
                }))
                .filter(x => x.subject_code);

            if (selected.length) {
                const { error } = await sb
                    .from('teacher_subjects')
                    .insert(selected);

                if (error) throw error;
            }
        }

        await loadSchoolData();

        closeModal();
        showPage(page);

        toast('Record saved successfully');

    } catch (err) {
        toast(err.message || 'Could not save record');
    }
}

async function deleteRecord(page, index) {
    if (page === 'users') {
        toast('Remove staff authentication accounts through a secure administrator process; this page does not delete Auth users.');
        return;
    }

    if (!confirm('Delete this record? This action cannot be undone.')) {
        return;
    }

    try {
        const r = db[page][index];
        const pk = primaryMap[page];

        let q = sb.from(tableMap[page] || page).delete();

        if (page === 'fee-structure') {
            q = q.match({
                form: r.form,
                term: r.term,
                year: r.year
            });
        } else {
            q = q.eq(pk, r[camel(pk)]);
        }

        const { error } = await q;

        if (error) throw error;

        await loadSchoolData();
        showPage(page);

        toast('Record deleted');

    } catch (err) {
        toast(err.message || 'Could not delete record');
    }
}

function exportCSV(page) {
    const rows = db[page] || [];

    if (!rows.length) {
        toast('There are no records to export');
        return;
    }

    const keys = Object.keys(rows[0]);

    const csv = [
        keys.join(','),
        ...rows.map(r =>
            keys.map(k =>
                '"' + String(
                    Array.isArray(r[k])
                        ? r[k].join(';')
                        : r[k] ?? ''
                ).replace(/"/g, '""') + '"'
            ).join(',')
        )
    ].join('\r\n');

    download(csv, page + '-records.csv', 'text/csv');
}

function download(content, name, type) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([content], { type }));

    a.href = url;
    a.download = name;
    a.click();

    URL.revokeObjectURL(url);
}

function reportsPage() {
    return `
        <div class="notice">
            <b>Report centre.</b>
            Select a report to generate a printable view from the records currently stored in this browser. Academic grades use the KCSE grade scale defined in your VB6 source.
        </div>

        <div class="panel">
            <h3>Academic reports</h3>

            <div class="report-list">
                <button class="report-btn" data-report="classlist">
                    <b>Class list</b>
                    <small>Students by form and stream</small>
                </button>

                <button class="report-btn" data-report="merit">
                    <b>Examination merit list</b>
                    <small>Rank students by total marks</small>
                </button>

                <button class="report-btn" data-report="reportcards">
                    <b>Student report cards</b>
                    <small>Subject marks, grades and points</small>
                </button>

                <button class="report-btn" data-report="attendance">
                    <b>Attendance summary</b>
                    <small>Present, absent, late and excused</small>
                </button>

                <button class="report-btn" data-report="fees">
                    <b>Fee statement</b>
                    <small>Payments recorded per student</small>
                </button>

                <button class="report-btn" data-report="defaulters">
                    <b>Fee balances</b>
                    <small>Compare fee structure and payments</small>
                </button>
            </div>
        </div>

        <div class="panel">
            <h3>Report filters</h3>

            <div class="form-grid">
                <div class="field">
                    <label>Student / admission number</label>
                    <select id="reportStudent">
                        <option value="">All students</option>
                        ${db.students.map(s => `
                            <option value="${s.admNo}">
                                ${s.admNo} - ${esc(s.firstName)} ${esc(s.surname)}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="field">
                    <label>Examination</label>
                    <select id="reportExam">
                        <option value="">Select examination</option>
                        ${db.exams.map(x => `
                            <option value="${x.examId}">
                                ${x.year} Term ${x.term} ${esc(x.examType)}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="field">
                    <label>Form</label>
                    <select id="reportForm">
                        <option value="">All forms</option>
                        ${[1, 2, 3, 4].map(x => `<option>${x}</option>`).join('')}
                    </select>
                </div>

                <div class="field">
                    <label>Class / Stream</label>
                    <input id="reportClass" placeholder="e.g. East">
                </div>
            </div>
        </div>

        <div id="reportOutput"></div>
    `;
}

function bindReports() {
    $$('[data-report]').forEach(b => {
        b.onclick = () => generateReport(b.dataset.report);
    });
}

function generateReport(type) {
    const adm = $('#reportStudent').value;
    const examId = Number($('#reportExam').value);
    const form = $('#reportForm').value;
    const cls = $('#reportClass').value.trim();

    let title = '';
    let rows = [];

    if (type === 'classlist') {
        title = 'Student class list';

        rows = db.students
            .filter(s =>
                (!form || s.form == form) &&
                (!cls || (s.class || '').toLowerCase() === cls.toLowerCase())
            )
            .map(s => [
                s.admNo,
                s.surname,
                s.firstName,
                s.gender,
                'Form ' + s.form,
                s.class
            ]);
    }

    if (type === 'merit') {
        title = 'Examination merit list';

        rows = db.students
            .filter(s => !form || s.form == form)
            .map(s => {
                const marks = db.results.filter(
                    r => r.admNo == s.admNo && r.examId == examId
                );

                const total = marks.reduce(
                    (a, b) => a + Number(b.marks || 0),
                    0
                );

                return [
                    s.admNo,
                    s.surname + ' ' + s.firstName,
                    marks.length,
                    total,
                    marks.length ? Math.round(total / marks.length) : 0
                ];
            })
            .filter(r => r[2])
            .sort((a, b) => b[3] - a[3]);
    }

    if (type === 'reportcards') {
        title = 'Student academic report cards';

        rows = db.results
            .filter(r =>
                (!adm || r.admNo == adm) &&
                (!examId || r.examId == examId)
            )
            .map(r => {
                const s = db.students.find(x => x.admNo == r.admNo);
                const e = db.exams.find(x => x.examId == r.examId);
                const g = grade(r.marks);

                return [
                    r.admNo,
                    (s?.firstName || '') + ' ' + (s?.surname || ''),
                    e ? `${e.year} T${e.term} ${e.examType}` : '',
                    subjects.find(x => x[0] === r.subjectCode)?.[1] || r.subjectCode,
                    r.marks,
                    g[0],
                    g[1]
                ];
            });
    }

    if (type === 'attendance') {
        title = 'Attendance summary';

        const grouped = {};

        db.attendance
            .filter(a => !adm || a.admNo == adm)
            .forEach(a => {
                const k = a.admNo;

                grouped[k] ??= {
                    Present: 0,
                    Absent: 0,
                    Late: 0,
                    Excused: 0
                };

                grouped[k][a.status] = (grouped[k][a.status] || 0) + 1;
            });

        rows = Object.entries(grouped).map(([id, v]) => [
            id,
            ...['Present', 'Absent', 'Late', 'Excused'].map(k => v[k] || 0)
        ]);
    }

    if (type === 'fees' || type === 'defaulters') {
        title = type === 'fees' ? 'Fee payment statement' : 'Fee balances';

        rows = db.students
            .filter(s => !adm || s.admNo == adm)
            .map(s => {
                const paid = db.fees
                    .filter(f => f.admNo == s.admNo)
                    .reduce((a, b) => a + Number(b.amountPaid || 0), 0);

                const due = db['fee-structure']
                    .filter(f => f.form == s.form)
                    .reduce((a, b) => a + Number(b.amountDue || 0), 0);

                return [
                    s.admNo,
                    s.firstName + ' ' + s.surname,
                    'Form ' + s.form,
                    due,
                    paid,
                    due - paid
                ];
            });
    }

    const out = $('#reportOutput');

    if (!rows.length) {
        out.innerHTML = '<div class="panel empty">No matching records. Check your filters and try again.</div>';
        return;
    }

    const cols =
        type === 'classlist'
            ? ['Admission No.', 'Surname', 'First name', 'Gender', 'Form', 'Class']
            : type === 'merit'
                ? ['Admission No.', 'Student', 'Subjects', 'Total marks', 'Average']
                : type === 'reportcards'
                    ? ['Admission No.', 'Student', 'Exam', 'Subject', 'Marks', 'Grade', 'Points']
                    : type === 'attendance'
                        ? ['Admission No.', 'Present', 'Absent', 'Late', 'Excused']
                        : ['Admission No.', 'Student', 'Form', 'Fee due (KSh)', 'Paid (KSh)', 'Balance (KSh)'];

    out.innerHTML = `
        <div class="panel">
            <div class="section-head">
                <h3>${title}</h3>
                <button class="primary" id="printReport">Print report</button>
            </div>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>
                    </thead>

                    <tbody>
                        ${rows.map(r => `
                            <tr>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    $('#printReport').onclick = () => window.print();
}

function grade(m) {
    for (const [min, g, p] of gradeScale) {
        if (Math.round(Number(m)) >= min) {
            return [g, p];
        }
    }

    return ['E', 1];
}

function settingsPage() {
    return `
        <div class="notice">
            <b>Important deployment note:</b>
            This application stores school records in your Supabase database. Access is controlled by Supabase Authentication and Row Level Security.
        </div>

        <div class="two-col">
            <div class="panel">
                <h3>School identity</h3>
                <p><b>Iten Boys High School</b></p>
                <p class="muted">Student Management System · 2026</p>
                <p>Original VB6 author: Kelvin Biwott Mutai</p>
            </div>

            <div class="panel">
                <h3>Data management</h3>
                <p class="muted">Download a JSON export of the records currently loaded from Supabase.</p>
                <button class="primary" id="backupBtn">Download JSON backup</button>
            </div>

            <div class="panel">
                <h3>KCSE grade scale</h3>

                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Minimum mark</th>
                                <th>Grade</th>
                                <th>Points</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${gradeScale.map(x => `
                                <tr>
                                    <td>${x[0]}</td>
                                    <td>${x[1]}</td>
                                    <td>${x[2]}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="panel">
                <h3>Default subjects</h3>
                ${subjects.map(x => `
                    <p style="margin:7px 0;font-size:12px">
                        ${x[0]} · ${x[1]}
                    </p>
                `).join('')}
            </div>
        </div>
    `;
}

function bindSettings() {
    $('#backupBtn').onclick = () => {
        download(
            JSON.stringify(db, null, 2),
            'iten-boys-sms-backup.json',
            'application/json'
        );
    };
}

init();
