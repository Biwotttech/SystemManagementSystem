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
let schoolSettings = {
  school_profile: {},
  academic_settings: {}
};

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
      ['admNo', 'Admission number', 'text', false],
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
      ['receiptNo', 'Receipt number', 'text', false],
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
    if (value === undefined || key === 'subjects' || key === 'parentName') continue;
    out[snake(key)] = value;
  }

  return out;
}

function isAdmin() {
  return String(currentUser?.role || '').toLowerCase() === 'administrator';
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
   AUTOMATIC FEE RECEIPTS
   ========================================================= */

async function generateReceiptNumber() {
  const datePart = today().replace(/-/g, '').slice(2);

  for (let attempt = 0; attempt < 20; attempt++) {
    const randomPart = String(Math.floor(1000 + Math.random() * 9000));
    const receiptNo = `IB${datePart}${randomPart}`;

    if (db.fees.some(item => String(item.receiptNo) === receiptNo)) {
      continue;
    }

    const { data, error } = await sb
      .from('fees')
      .select('receipt_no')
      .eq('receipt_no', receiptNo)
      .maybeSingle();

    if (error) throw error;
    if (!data) return receiptNo;
  }

  throw new Error('A unique receipt number could not be generated. Please try again.');
}

function getFeeStudent(payment) {
  return db.students.find(
    student => String(student.admNo) === String(payment.admNo)
  ) || null;
} 

function feeReceiptHTML(payment) {
  const student = getFeeStudent(payment);

  const studentName = student
    ? [student.firstName, student.otherNames, student.surname]
        .filter(Boolean).join(' ')
    : 'Student record not found';

  const summary = getFeeSummary(payment);

  const amount = formatKSh(payment.amountPaid);
  const totalFees = summary.totalFees === null
    ? 'Not set'
    : formatKSh(summary.totalFees);

  const feesPaid = formatKSh(summary.feesPaid);

  const balance = summary.balance === null
    ? 'Not available'
    : formatKSh(summary.balance);

  return `
    <article class="fee-receipt">
      <header class="receipt-header">
        <div class="receipt-crest">IB</div>
        <div>
          <h1>ITEN BOYS HIGH SCHOOL</h1>
          <p>STUDENT MANAGEMENT SYSTEM</p>
        </div>
      </header>

      <div class="receipt-title">
        <h2>OFFICIAL FEE PAYMENT RECEIPT</h2>
        <span>Receipt No: <strong>${esc(payment.receiptNo)}</strong></span>
      </div>

      <div class="receipt-status">PAYMENT RECEIVED</div>

      <section class="receipt-details">
        <div><span>Student Name</span><strong>${esc(studentName)}</strong></div>
        <div><span>Admission Number</span><strong>${esc(payment.admNo)}</strong></div>
        <div><span>Academic Year</span><strong>${esc(payment.year)}</strong></div>
        <div><span>Term</span><strong>${esc(payment.term)}</strong></div>
        <div><span>Date of Payment</span><strong>${esc(payment.paymentDate)}</strong></div>

        <div class="receipt-amount">
          <span>Amount Paid This Transaction</span>
          <strong>${esc(amount)}</strong>
        </div>

        <div>
          <span>Total Term Fees</span>
          <strong>${esc(totalFees)}</strong>
        </div>

        <div>
          <span>Total Fees Paid</span>
          <strong>${esc(feesPaid)}</strong>
        </div>

        <div class="receipt-amount">
          <span>Outstanding Fee Balance</span>
          <strong>${esc(balance)}</strong>
        </div>
      </section>

      <p class="receipt-words">
        This receipt confirms that the payment stated above
        has been recorded by the school.
      </p>

      <footer class="receipt-footer">
        <div>____________________________<br>Authorised by</div>
        <div>____________________________<br>School stamp</div>
      </footer>

      <p class="receipt-note">
        Please keep this receipt for your records.
      </p>
    </article>
  `;
}

function showFeeReceipt(receiptNo) {
  const payment = db.fees.find(
    item => String(item.receiptNo) === String(receiptNo)
  );

  if (!payment) {
    toast('The payment was saved, but its receipt could not be found. Refresh the page and try View Receipt.');
    return;
  }

  let overlay = document.getElementById('feeReceiptOverlay');

  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'feeReceiptOverlay';
    overlay.className = 'fee-receipt-overlay';
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div class="fee-receipt-dialog" role="dialog" aria-modal="true" aria-label="Fee payment receipt">
      <div class="fee-receipt-toolbar">
        <strong>Fee payment receipt</strong>
        <div>
          <button type="button" class="outline small-btn" id="printFeeReceipt">Print / Save PDF</button>
          <button type="button" class="outline small-btn" id="closeFeeReceipt">Close</button>
        </div>
      </div>
      ${feeReceiptHTML(payment)}
    </div>
  `;

  overlay.classList.add('visible');

  document.getElementById('printFeeReceipt')?.addEventListener('click', () => {
    printFeeReceipt(receiptNo);
  });

  document.getElementById('closeFeeReceipt')?.addEventListener('click', () => {
    overlay.classList.remove('visible');
  });
}

function printFeeReceipt(receiptNo) {
  const payment = db.fees.find(
    item => String(item.receiptNo) === String(receiptNo)
  );

  if (!payment) {
    toast('Receipt not found. Refresh the page and try again.');
    return;
  }

  const printWindow = window.open('', '_blank');

  if (!printWindow) {
    toast('The print window was blocked. Allow pop-ups for this site, then try again.');
    return;
  }

  const receipt = feeReceiptHTML(payment);

  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Fee Receipt ${esc(payment.receiptNo)}</title>
      <style>
        * { box-sizing: border-box; }
        body {
          margin: 0;
          padding: 24px;
          background: #f2f4f7;
          color: #172536;
          font-family: Arial, Helvetica, sans-serif;
        }
        .fee-receipt {
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
          padding: 34px;
          background: #fff;
          border: 1px solid #d9dee7;
        }
        .receipt-header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding-bottom: 20px;
          border-bottom: 3px solid #10243c;
        }
        .receipt-crest {
          width: 58px;
          height: 58px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #10243c;
          color: #d4af6a;
          font-size: 22px;
          font-weight: 800;
        }
        .receipt-header h1 { margin: 0; font-size: 23px; letter-spacing: .5px; }
        .receipt-header p { margin: 5px 0 0; color: #64748b; font-size: 11px; letter-spacing: 1.5px; }
        .receipt-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin: 24px 0 18px;
        }
        .receipt-title h2 { margin: 0; font-size: 17px; }
        .receipt-title span { font-size: 12px; }
        .receipt-status {
          display: inline-block;
          padding: 7px 12px;
          border: 1px solid #287a50;
          color: #287a50;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
        }
        .receipt-details { margin-top: 22px; border-top: 1px solid #d9dee7; }
        .receipt-details > div {
          display: flex;
          justify-content: space-between;
          gap: 20px;
          padding: 13px 4px;
          border-bottom: 1px solid #e5e9ef;
          font-size: 13px;
        }
        .receipt-details span { color: #64748b; }
        .receipt-details strong { text-align: right; }
        .receipt-amount { margin-top: 8px; background: #f4f6f9; font-size: 16px !important; }
        .receipt-amount strong { color: #10243c; font-size: 19px; }
        .receipt-words { margin: 22px 0; color: #475569; font-size: 12px; line-height: 1.6; }
        .receipt-footer { display: flex; justify-content: space-between; gap: 28px; margin-top: 46px; }
        .receipt-footer div { min-width: 42%; text-align: center; font-size: 11px; line-height: 1.8; }
        .receipt-note { margin: 28px 0 0; text-align: center; color: #64748b; font-size: 10px; }
        @page { size: A4; margin: 15mm; }
        @media print {
          body { padding: 0; background: #fff; }
          .fee-receipt { max-width: none; border: 0; padding: 12px; }
        }
      </style>
    </head>
    <body>${receipt}</body>
    </html>`);
  printWindow.document.close();
  printWindow.focus();

  window.setTimeout(() => {
    printWindow.print();
  }, 300);
}

/* =========================================================
   STAFF INVITATION AND PASSWORD ACTIVATION
   ========================================================= */

function checkInvitationLink() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('invite') !== '1') return;

  $('#loginScreen')?.classList.add('hidden');
  $('#app')?.classList.add('hidden');
  $('#passwordSetupScreen')?.classList.remove('hidden');

  const emailField = $('#inviteEmail');
  const emailFromLink = params.get('email');
  if (emailField && emailFromLink) emailField.value = emailFromLink;
}

function invitationMessage(element, message, kind = 'error') {
  if (!element) return;
  element.textContent = message;
  element.classList.remove('error', 'success');
  element.classList.add(kind);
  element.style.display = 'block';
}

async function setInvitedUserPassword(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const email = ($('#inviteEmail')?.value || '').trim().toLowerCase();
  const token = ($('#inviteToken')?.value || '').trim();
  const password = $('#newPassword')?.value || '';
  const confirmation = $('#confirmPassword')?.value || '';
  const errorBox = $('#passwordSetupError');
  const successBox = $('#passwordSetupSuccess');
  const submitButton = form.querySelector('button[type="submit"]');

  if (errorBox) {
    errorBox.textContent = '';
    errorBox.style.display = 'none';
  }
  if (successBox) {
    successBox.textContent = '';
    successBox.style.display = 'none';
  }

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    invitationMessage(errorBox, 'Enter the email address that received the invitation.');
    return;
  }
  if (!/^\d{6}$/.test(token)) {
    invitationMessage(errorBox, 'Enter the six-digit verification code from your invitation email.');
    return;
  }
  if (password.length < 8) {
    invitationMessage(errorBox, 'Your password must contain at least 8 characters.');
    return;
  }
  if (password !== confirmation) {
    invitationMessage(errorBox, 'The passwords do not match. Please enter them again.');
    return;
  }

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Verifying invitation…';
  }

  try {
    const { data, error } = await sb.auth.verifyOtp({
      email,
      token,
      type: 'invite'
    });
    if (error) throw error;
    if (!data?.session) {
      throw new Error('The invitation could not start a verified session. Ask the Administrator to send a new invitation.');
    }

    const { error: passwordError } = await sb.auth.updateUser({ password });
    if (passwordError) throw passwordError;

    invitationMessage(
      successBox,
      'Your account is activated and your password has been created. Returning to sign in…',
      'success'
    );
    form.reset();

    const { error: signOutError } = await sb.auth.signOut();
    if (signOutError) console.warn('Account activated, but sign-out failed:', signOutError.message);

    window.history.replaceState({}, document.title, window.location.pathname);
    window.setTimeout(() => {
      $('#passwordSetupScreen')?.classList.add('hidden');
      $('#loginScreen')?.classList.remove('hidden');
      $('#app')?.classList.add('hidden');
      $('#loginUser')?.focus();
    }, 2500);
  } catch (error) {
    console.error('Staff account activation error:', error);
    const message = String(error?.message || '').toLowerCase();
    if (message.includes('expired') || message.includes('invalid') || message.includes('token')) {
      invitationMessage(errorBox, 'This invitation code is invalid or has expired. Contact the Administrator and request a new invitation.');
    } else {
      invitationMessage(errorBox, error.message || 'Unable to activate the account. Please try again or contact the Administrator.');
    }
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = 'Verify and Create Password';
    }
  }
}

/* =========================================================
   APPLICATION INITIALIZATION
   ========================================================= */

function init() {
  if (!document.getElementById('feeReceiptStyles')) {
    const receiptStyles = document.createElement('style');
    receiptStyles.id = 'feeReceiptStyles';
    receiptStyles.textContent = `
     
      .fee-receipt-overlay {
        display: none;
        position: fixed;
        inset: 0;
        z-index: 10000;
        overflow-y: auto;
        padding: 24px;
        background: rgba(10, 20, 35, .72);
      }
      .fee-receipt-overlay.visible {
        display: flex;
        align-items: flex-start;
        justify-content: center;
      }
      .fee-receipt-dialog {
        width: min(100%, 820px);
        margin: auto;
        padding: 18px;
        border-radius: 12px;
        background: #f2f4f7;
        box-shadow: 0 20px 60px rgba(0,0,0,.25);
      }
      .fee-receipt-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        margin-bottom: 14px;
      }
      .fee-receipt-toolbar > div {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .fee-receipt {
        max-width: 760px;
        margin: 0 auto;
        padding: 34px;
        background: #fff;
        border: 1px solid #d9dee7;
        color: #172536;
        font-family: Arial, Helvetica, sans-serif;
      }
      .receipt-header {
        display: flex;
        align-items: center;
        gap: 16px;
        padding-bottom: 20px;
        border-bottom: 3px solid #10243c;
      }
      .receipt-crest {
        width: 58px;
        height: 58px;
        flex: 0 0 58px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: #10243c;
        color: #d4af6a;
        font-size: 22px;
        font-weight: 800;
      }
      .receipt-header h1 { margin: 0; font-size: 23px; letter-spacing: .5px; }
      .receipt-header p { margin: 5px 0 0; color: #64748b; font-size: 11px; letter-spacing: 1.5px; }
      .receipt-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        margin: 24px 0 18px;
      }
      .receipt-title h2 { margin: 0; font-size: 17px; }
      .receipt-title span { font-size: 12px; }
      .receipt-status {
        display: inline-block;
        padding: 7px 12px;
        border: 1px solid #287a50;
        color: #287a50;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1px;
      }
      .receipt-details { margin-top: 22px; border-top: 1px solid #d9dee7; }
      .receipt-details > div {
        display: flex;
        justify-content: space-between;
        gap: 20px;
        padding: 13px 4px;
        border-bottom: 1px solid #e5e9ef;
        font-size: 13px;
      }
      .receipt-details span { color: #64748b; }
      .receipt-details strong { text-align: right; }
      .receipt-amount { margin-top: 8px; background: #f4f6f9; font-size: 16px !important; }
      .receipt-amount strong { color: #10243c; font-size: 19px; }
      .receipt-words { margin: 22px 0; color: #475569; font-size: 12px; line-height: 1.6; }
      .receipt-footer { display: flex; justify-content: space-between; gap: 28px; margin-top: 46px; }
      .receipt-footer div { min-width: 42%; text-align: center; font-size: 11px; line-height: 1.8; }
      .receipt-note { margin: 28px 0 0; text-align: center; color: #64748b; font-size: 10px; }
      @media (max-width: 600px) {
        .fee-receipt-overlay { padding: 8px; }
        .fee-receipt-dialog { padding: 10px; }
        .fee-receipt { padding: 18px; }
        .receipt-header h1 { font-size: 17px; }
        .receipt-title { align-items: flex-start; flex-direction: column; }
        .receipt-details > div { font-size: 12px; }
      }
    `;
    document.head.appendChild(receiptStyles);
  }

  $('#loginForm')?.addEventListener('submit', login);
  $('#logoutBtn')?.addEventListener('click', logout);

  $('#navigation')?.addEventListener('click', event => {
    const button = event.target.closest('[data-page]');
    if (button) showPage(button.dataset.page);
  });

  $('#modalClose')?.addEventListener('click', closeModal);
  $('#cancelModal')?.addEventListener('click', closeModal);
  $('#recordForm')?.addEventListener('submit', saveRecord);

  $('#passwordSetupForm')?.addEventListener('submit', setInvitedUserPassword);
  $('#backToLogin')?.addEventListener('click', () => {
    window.history.replaceState({}, document.title, window.location.pathname);
    $('#passwordSetupScreen')?.classList.add('hidden');
    $('#loginScreen')?.classList.remove('hidden');
  });
  checkInvitationLink();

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
    console.warn('Teacher subjects could not be loaded:', subjectError.message);
  }

  for (const teacher of db.teachers) {
    teacher.subjects = (teacherSubjects || [])
      .filter(x => x.tsc_no === teacher.tscNo)
      .map(x =>
        subjects.find(s => s[0] === x.subject_code)?.[1]
        || x.subject_code
      );
  } 
   const { data: settingsRows, error: settingsError } = await sb
  .from('app_settings')
  .select('setting_key, setting_value')
  .in('setting_key', ['school_profile', 'academic_settings']);

if (settingsError) {
  console.warn('School settings could not be loaded:', settingsError.message);
} else {
  schoolSettings = {
    school_profile: {},
    academic_settings: {}
  };

  (settingsRows || []).forEach(row => {
    schoolSettings[row.setting_key] = row.setting_value || {};
  });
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
  'administrator': Object.keys(titles),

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

  'teacher': [
    'dashboard', 'students', 'exams',
    'results', 'attendance', 'reports'
  ],

  'finance': [
    'dashboard', 'students', 'fees', 'fee-structure', 'reports'
  ],

  'registrar': [
    'dashboard', 'students', 'parents', 'classes', 'reports'
  ],

  'librarian': ['dashboard', 'students'],

  'boarding master': ['dashboard', 'students', 'attendance'],

  'secretary': [
    'dashboard', 'students', 'parents', 'teachers', 'reports'
  ],

  'guidance & counselling': ['dashboard', 'students'],

  'storekeeper': ['dashboard']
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

function getFeeSummary(payment) {
  const student = db.students.find(
    s => String(s.admNo) === String(payment.admNo)
  );

  const totalFees = db['fee-structure'].find(item =>
    String(item.form) === String(student?.form) &&
    String(item.term) === String(payment.term) &&
    String(item.year) === String(payment.year)
  );

  const feesPaid = db.fees
    .filter(item =>
      String(item.admNo) === String(payment.admNo) &&
      String(item.term) === String(payment.term) &&
      String(item.year) === String(payment.year)
    )
    .reduce((sum, item) => sum + Number(item.amountPaid || 0), 0);

  const total = totalFees ? Number(totalFees.amountDue || 0) : null;

  return {
    totalFees: total,
    feesPaid,
    balance: total === null ? null : Math.max(0, total - feesPaid)
  };
}

function formatKSh(amount) {
  return 'KSh ' + Number(amount || 0).toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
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
    <table class="data-table">
      <thead>
        <tr>
          ${fields.map(key => `<th>${esc(labelFor(key))}</th>`).join('')}

          ${page === 'fees' ? `
            <th>Total Term Fees</th>
            <th>Fees Paid</th>
            <th>Fee Balance</th>
          ` : ''}

          <th>Actions</th>
        </tr>
      </thead>

      <tbody>
        ${rows.map((row, index) => {
          const summary = page === 'fees'
            ? getFeeSummary(row)
            : null;

          return `
            <tr>
              ${fields.map(key =>
                `<td>${esc(cellValue(key, row[key]))}</td>`
              ).join('')}

              ${page === 'fees' ? `
                <td>
                  ${summary.totalFees === null
                    ? '<span>Fee structure not set</span>'
                    : esc(formatKSh(summary.totalFees))}
                </td>

                <td>${esc(formatKSh(summary.feesPaid))}</td>

                <td>
                  ${summary.balance === null
                    ? '—'
                    : `<strong>${esc(formatKSh(summary.balance))}</strong>`}
                </td>
              ` : ''}

              <td class="table-actions">
                <button type="button" class="outline small-btn edit-row"
                  data-index="${index}">
                  Edit
                </button>

                ${page === 'fees'
                  ? `<button type="button" class="outline small-btn view-receipt"
                       data-receipt="${esc(row.receiptNo)}">View Receipt</button>`
                  : ''}

                ${page !== 'users'
                  ? `<button type="button" class="outline small-btn delete-row"
                       data-index="${index}">Delete</button>`
                  : ''}
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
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
          ${rows.map(row => `
            <tr>
              ${fields.map(field =>
                `<td>${esc(cellValue(field, row[field]))}</td>`
              ).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function bindPage() {
  $('#addRecord')?.addEventListener('click', () => openModal(currentPage));

  $$('[data-go]').forEach(button => {
    button.addEventListener('click', () => showPage(button.dataset.go));
  });

  $$('.edit-row').forEach(button => {
    button.addEventListener('click', () => {
      openModal(currentPage, Number(button.dataset.index));
    });
  });

  $$('.delete-row').forEach(button => {
    button.addEventListener('click', () => {
      deleteRecord(currentPage, Number(button.dataset.index));
    });
  });

  $$('.view-receipt').forEach(button => {
    button.addEventListener('click', () => {
      showFeeReceipt(button.dataset.receipt);
    });
  });

  $$('[data-report]').forEach(button => {
    button.addEventListener('click', () => {
      generateReport(button.dataset.report);
    });
  });

  $('#generateFeeStatement')?.addEventListener('click', () => {
    const admNo = $('#statementStudent')?.value;
    const term = $('#statementTerm')?.value;
    const year = $('#statementYear')?.value;

    if (!admNo || !term || !year) {
      toast('Select a student, term and academic year.');
      return;
    }

    generateStudentFeeStatement(admNo, term, year);
  });

  $('#printStudentFeeStatement')?.addEventListener('click', printStudentFeeStatement);

  $('#exportSelected')?.addEventListener('click', () => {
    const page = $('#exportTable')?.value;
    if (page) exportCSV(page);
        });
   $('#schoolSettingsForm')?.addEventListener('submit', saveSchoolSettings);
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
      value: item.className,
      label: item.className
    }));
  }

  if (type === 'parent') {
    return db.parents.map(parent => ({
      value: parent.parentId,
      label: `${parent.fullName} (${parent.contact})`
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

  if (currentPage === 'fees' && key === 'receiptNo') {
    return `
      <div class="form-group">
        <label for="${id}">Receipt number</label>
        <input id="${id}" name="${key}" type="text"
          value="${esc(value)}" readonly
          placeholder="Generated automatically after saving">
        <small>A unique receipt number will be assigned automatically.</small>
      </div>
    `;
  }

  if (currentPage === 'students' && key === 'admNo') {
    return `
      <div class="form-group">
        <label for="${id}">Admission number</label>
        <input id="${id}" name="${key}" type="text"
          value="${esc(value)}" readonly
          placeholder="Generated automatically when saved">
        <small>${editing === null
          ? 'The system will assign the next unique admission number when you save this student.'
          : 'Existing admission numbers cannot be changed.'}</small>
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
   SAVE RECORD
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
  if (submitButton) submitButton.disabled = true;

  try {
    if (page === 'classes') {
      data.className =
        `Form ${data.form}${data.stream ? ' ' + data.stream : ''}`;

      if (!data.academicYear) {
        throw new Error('Please enter the academic year.');
      }
    }

    if (page === 'students') {
      if (wasEditing) {
        const existingStudent = db.students[editIndex];

        if (!existingStudent?.admNo) {
          throw new Error('The existing admission number could not be identified.');
        }

        data.admNo = existingStudent.admNo;
      } else {
        const { data: generatedAdmissionNo, error: admissionError } =
          await sb.rpc('generate_admission_number');

        if (admissionError) throw admissionError;

        if (!generatedAdmissionNo) {
          throw new Error('Supabase did not return an admission number.');
        }

        data.admNo = generatedAdmissionNo;
      }

      if (db.students.some(student =>
        String(student.admNo) === String(data.admNo) &&
        String(student.admNo) !== String(
          wasEditing ? db.students[editIndex]?.admNo : ''
        )
      )) {
        throw new Error('This admission number is already registered. Please contact the Administrator.');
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

    if (page === 'results') {
      const marks = Number(data.marks);

      if (!Number.isInteger(marks) || marks < 0 || marks > 100) {
        throw new Error('Marks must be a whole number between 0 and 100.');
      }

      const duplicate = db.results.some(result =>
        String(result.admNo) === String(data.admNo) &&
        String(result.examId) === String(data.examId) &&
        String(result.subjectCode) === String(data.subjectCode) &&
        (!wasEditing ||
          String(result.resultId) !== String(db.results[editIndex]?.resultId))
      );

      if (duplicate) {
        throw new Error('Marks for this student, examination and subject already exist. Edit the existing result instead.');
      }
    }

    if (page === 'fees') {
      const amount = Number(data.amountPaid);

      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error('Enter a payment amount greater than zero.');
      }

      if (wasEditing) {
        const existingPayment = db.fees[editIndex];

        if (!existingPayment?.receiptNo) {
          throw new Error('The existing receipt number could not be identified.');
        }

        data.receiptNo = existingPayment.receiptNo;
      } else {
        data.receiptNo = await generateReceiptNumber();
      }
    }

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

        if (response?.error) throw new Error(response.error);

        toast(response?.message || 'Staff account created successfully.');
      }

      await loadSchoolData();
      closeModal();
      showPage('users');
      return;
    }

    const table = tableMap[page];
    const payload = toRow(data);

    if (!table) {
      throw new Error('Database table mapping is missing.');
    }

    if (page === 'classes') {
      payload.class_name = data.className;
    }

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

    if (page === 'fees' && !wasEditing) {
      showFeeReceipt(data.receiptNo);
    }

  } catch (error) {
    console.error('Save record error:', error);
    toast(error.message || 'Unable to save record.');
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
}

/* =========================================================
   DELETE RECORDS
   ========================================================= */

async function deleteRecord(page, index) {
  if (page === 'users') {
    toast('Staff accounts cannot be deleted from this screen.');
    return;
  }

  const record = db[page]?.[index];
  const table = tableMap[page];

  if (!record || !table) {
    toast('Unable to identify this record.');
    return;
  }

  if (!confirm('Are you sure you want to delete this record?')) return;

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

    <div class="card" style="margin-top:20px">
      <h3>Student Fee Statement</h3>
      <p>Select a student, term and academic year to view their complete payment history.</p>
      <div class="form-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px">
        <div class="form-group">
          <label for="statementStudent">Student</label>
          <select id="statementStudent">
            <option value="">Select student</option>
            ${db.students.map(student => `
              <option value="${esc(student.admNo)}">
                ${esc(student.admNo)} - ${esc(student.firstName)} ${esc(student.surname)}
              </option>
            `).join('')}
          </select>
        </div>
        <div class="form-group">
          <label for="statementTerm">Term</label>
          <select id="statementTerm">
            <option value="">Select term</option>
            <option value="1">Term 1</option>
            <option value="2">Term 2</option>
            <option value="3">Term 3</option>
          </select>
        </div>
        <div class="form-group">
          <label for="statementYear">Academic year</label>
          <input id="statementYear" type="number" value="${new Date().getFullYear()}">
        </div>
      </div>
      <button type="button" class="primary" id="generateFeeStatement">
        Generate Fee Statement
      </button>
      <button type="button" class="outline" id="printStudentFeeStatement">
        Print / Save PDF
      </button>
      <div id="feeStatementResult" style="margin-top:20px"></div>
    </div>
  `;
}

/* =========================================================
   STUDENT FEE STATEMENT
   ========================================================= */

function generateStudentFeeStatement(admNo, term, year) {
  const student = db.students.find(
    item => String(item.admNo) === String(admNo)
  );

  if (!student) {
    toast('Student record not found.');
    return;
  }

  const payments = db.fees
    .filter(item =>
      String(item.admNo) === String(admNo) &&
      String(item.term) === String(term) &&
      String(item.year) === String(year)
    )
    .sort((a, b) =>
      String(a.paymentDate).localeCompare(String(b.paymentDate))
    );

  const feeStructure = db['fee-structure'].find(item =>
    String(item.form) === String(student.form) &&
    String(item.term) === String(term) &&
    String(item.year) === String(year)
  );

  const totalFees = Number(feeStructure?.amountDue || 0);
  const totalPaid = payments.reduce(
    (sum, payment) => sum + Number(payment.amountPaid || 0), 0
  );
  const balance = Math.max(0, totalFees - totalPaid);

  const studentName = [
    student.firstName,
    student.otherNames,
    student.surname
  ].filter(Boolean).join(' ');

  const result = $('#feeStatementResult');

  if (!result) return;

  result.innerHTML = `
    <div id="studentFeeStatement" class="fee-statement">
      <header class="statement-header">
        <h2>ITEN BOYS HIGH SCHOOL</h2>
        <h3>STUDENT FEE STATEMENT</h3>
      </header>

      <div class="statement-student">
        <p><strong>Student:</strong> ${esc(studentName)}</p>
        <p><strong>Admission Number:</strong> ${esc(student.admNo)}</p>
        <p><strong>Form:</strong> ${esc(student.form)}</p>
        <p><strong>Academic Year:</strong> ${esc(year)}</p>
        <p><strong>Term:</strong> ${esc(term)}</p>
      </div>

      <div class="statement-summary">
        <div><span>Total Term Fees</span><strong>${formatKSh(totalFees)}</strong></div>
        <div><span>Total Fees Paid</span><strong>${formatKSh(totalPaid)}</strong></div>
        <div><span>Outstanding Balance</span><strong>${formatKSh(balance)}</strong></div>
      </div>

      <h3>Payment History</h3>

      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Receipt Number</th>
              <th>Payment Date</th>
              <th>Amount Paid</th>
            </tr>
          </thead>
          <tbody>
            ${payments.length
              ? payments.map(payment => `
                  <tr>
                    <td>${esc(payment.receiptNo)}</td>
                    <td>${esc(payment.paymentDate)}</td>
                    <td>${formatKSh(payment.amountPaid)}</td>
                  </tr>
                `).join('')
              : '<tr><td colspan="3">No payments recorded for this term.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function printStudentFeeStatement() {
  const statement = $('#studentFeeStatement');

  if (!statement) {
    toast('Generate a student fee statement first.');
    return;
  }

  const printWindow = window.open('', '_blank');

  if (!printWindow) {
    toast('The print window was blocked. Allow pop-ups for this site.');
    return;
  }

  printWindow.document.open();
  printWindow.document.write(`
    <!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <title>Student Fee Statement</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 25px; color: #172536; }
        .statement-header { text-align: center; border-bottom: 2px solid #10243c; padding-bottom: 12px; }
        .statement-student { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 20px; margin: 20px 0; }
        .statement-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 20px 0; }
        .statement-summary div { padding: 12px; background: #f4f6f9; border: 1px solid #ddd; }
        .statement-summary span { display: block; font-size: 12px; }
        .statement-summary strong { display: block; margin-top: 8px; font-size: 17px; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th, td { border: 1px solid #ccc; padding: 10px; text-align: left; }
        th { background: #f4f6f9; }
        @page { size: A4; margin: 15mm; }
      </style>
    </head>
    <body>${statement.outerHTML}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  window.setTimeout(() => printWindow.print(), 300);
} 

/* =========================================================
   CSV DATA EXPORT
   ========================================================= */

function exportCSV(page) {
  if (!isAdmin()) {
    toast('Only an Administrator can export school records.');
    return;
  }

  const allowedPages = [
    'classes',
    'students',
    'parents',
    'teachers',
    'exams',
    'results',
    'attendance',
    'fees',
    'fee-structure'
  ];

  if (!allowedPages.includes(page) || !schemas[page]) {
    toast('Please select a valid school data category.');
    return;
  }

  const rows = db[page] || [];

  if (!rows.length) {
    toast('There are no records available to export.');
    return;
  }

  const fields = schemas[page].fields.map(field => field[0]);

  function csvValue(value) {
    if (value === null || value === undefined) return '';

    let text = Array.isArray(value) || typeof value === 'object'
      ? JSON.stringify(value)
      : String(value);

    // Reduce the risk of spreadsheet formula injection.
    if (/^[\t\r ]*[=+\-@]/.test(text)) {
      text = "'" + text;
    }

    return '"' + text.replace(/"/g, '""') + '"';
  }

  const header = fields
    .map(field => csvValue(labelFor(field)))
    .join(',');

  const body = rows.map(row =>
    fields.map(field => csvValue(row[field])).join(',')
  );

  const csv = '\uFEFF' + [header, ...body].join('\r\n');

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `iten-boys-${page}-export-${today()}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);

  toast('CSV export downloaded successfully.');
}

/* =========================================================
   PART 5: START THE APPLICATION
   ========================================================= */

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}

function settingsPage() {
  const profile = schoolSettings.school_profile || {};
  const academic = schoolSettings.academic_settings || {};
  const admin = isAdmin();

  return `
    <section class="card">
      <h2>School Settings</h2>
      <p>Manage the school's profile and academic information.</p>

      <form id="schoolSettingsForm">
        <label>School Name</label>
        <input name="schoolName" value="${esc(profile.schoolName || 'Iten Boys High School')}" ${admin ? '' : 'readonly'} required>

        <label>Phone Number</label>
        <input name="phone" value="${esc(profile.phone || '')}" ${admin ? '' : 'readonly'}>

        <label>Email Address</label>
        <input name="email" type="email" value="${esc(profile.email || '')}" ${admin ? '' : 'readonly'}>

        <label>Postal Address</label>
        <input name="address" value="${esc(profile.address || '')}" ${admin ? '' : 'readonly'}>

        <label>Academic Year</label>
        <input name="academicYear" type="number" min="2000" max="2100"
          value="${esc(academic.academicYear || new Date().getFullYear())}"
          ${admin ? '' : 'readonly'} required>

        <label>Current Term</label>
        <select name="term" ${admin ? '' : 'disabled'}>
          <option value="1" ${String(academic.term || '1') === '1' ? 'selected' : ''}>Term 1</option>
          <option value="2" ${String(academic.term || '1') === '2' ? 'selected' : ''}>Term 2</option>
          <option value="3" ${String(academic.term || '1') === '3' ? 'selected' : ''}>Term 3</option>
        </select>

        ${admin ? '<button type="submit">Save Settings</button>' : '<p>View-only access.</p>'}
      </form>
    </section>

    <section class="card">
      <h2>Data Export</h2>
      <p>Download selected school records as a CSV file.</p>

      ${admin ? `
        <label>Select Data Category</label>
        <select id="exportTable">
          <option value="">-- Select category --</option>
          <option value="students">Students</option>
          <option value="classes">Classes</option>
          <option value="parents">Parents / Guardians</option>
          <option value="teachers">Teachers</option>
          <option value="exams">Examinations</option>
          <option value="results">Examination Results</option>
          <option value="attendance">Attendance</option>
          <option value="fees">Fee Records</option>
          <option value="fee-structure">Fee Structure</option>
        </select>

        <button type="button" id="exportSelected">Export CSV</button>
      ` : '<p>Administrator access required.</p>'}

      <p><strong>Important:</strong> This exports selected records currently loaded in the application. It is not a complete database backup. Keep exported student and school records secure.</p>
    </section>

    <section class="card">
      <h2>Account Information</h2>
      <p>Signed in as: ${esc(currentUser?.email || currentUser?.username || '')}</p>
      <p>Role: ${esc(currentUser?.role || '')}</p>
    </section>
  `;
}

async function saveSchoolSettings(event) {
  event.preventDefault();

  if (!isAdmin()) {
    toast('Only an Administrator can change school settings.');
    return;
  }

  const form = event.currentTarget;
  const formData = new FormData(form);

  const schoolProfile = {
    schoolName: String(formData.get('schoolName') || '').trim(),
    phone: String(formData.get('phone') || '').trim(),
    email: String(formData.get('email') || '').trim(),
    address: String(formData.get('address') || '').trim()
  };

  const academicSettings = {
    academicYear: Number(formData.get('academicYear')),
    term: String(formData.get('term') || '1')
  };

  if (!schoolProfile.schoolName) {
    toast('Please enter the school name.');
    return;
  }

  if (!Number.isInteger(academicSettings.academicYear) ||
      academicSettings.academicYear < 2000 ||
      academicSettings.academicYear > 2100) {
    toast('Please enter a valid academic year.');
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  if (button) button.disabled = true;

  try {
    const records = [
      {
        setting_key: 'school_profile',
        setting_value: schoolProfile,
        updated_by: currentUser.id
      },
      {
        setting_key: 'academic_settings',
        setting_value: academicSettings,
        updated_by: currentUser.id
      }
    ];

    const { error } = await sb
      .from('app_settings')
      .upsert(records, { onConflict: 'setting_key' });

    if (error) throw error;

    schoolSettings.school_profile = schoolProfile;
    schoolSettings.academic_settings = academicSettings;

    toast('School settings saved successfully.');
    showPage('settings');

  } catch (error) {
    console.error('Settings save error:', error);
    toast(error.message || 'Unable to save school settings.');
  } finally {
    if (button) button.disabled = false;
  }
}
