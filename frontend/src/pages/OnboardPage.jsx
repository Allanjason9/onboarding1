import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import { LogoIcon, ArrowR, ArrowL, EyeIcon } from '../components/Icons';
import { createSubmission } from '../api';
import { useToast } from '../context/ToastContext';
import './OnboardPage.css';

const STEP_META = [
  { indicator: 'Step 1 of 4', title: 'Personal Information',  subtitle: 'Tell us a bit about yourself to get started.' },
  { indicator: 'Step 2 of 4', title: 'Professional Details',  subtitle: 'Help us understand your professional background.' },
  { indicator: 'Step 3 of 4', title: 'Account Security',      subtitle: 'Set up your credentials to protect your account.' },
  { indicator: 'Step 4 of 4', title: 'Preferences & Finish',  subtitle: 'Almost there! Customize your experience.' },
];
const STEP_LABELS = STEP_META.map(m => m.title);

const PROMPT_LOGS = [
  { id: 'PROMPT-001', title: 'Form Architecture',   text: 'Build a multi-step onboarding form with 4 sections: Personal Info, Professional Details, Account Security, Preferences.' },
  { id: 'PROMPT-002', title: 'UI Design Direction', text: 'Warm editorial aesthetic, Syne headings, DM Sans body, terracotta accent, staggered fadeUp animations.' },
  { id: 'PROMPT-003', title: 'Validation Logic',    text: 'Per-step validation with inline errors, email regex, password strength, confirm match.' },
  { id: 'PROMPT-004', title: 'Backend API',         text: 'POST /api/submissions with server-side validation, UUID, timestamp, password redaction.' },
  { id: 'PROMPT-005', title: 'Admin Dashboard',     text: 'Live stats, searchable table, detail modal, CSV export, prompt log documentation.' },
];

function strengthInfo(val) {
  if (!val) return { pct: '0%', color: 'var(--line)', label: 'Enter a password' };
  let s = 0;
  if (val.length >= 8)           s++;
  if (/[A-Z]/.test(val))         s++;
  if (/[0-9]/.test(val))         s++;
  if (/[^A-Za-z0-9]/.test(val)) s++;
  const levels = [
    { pct: '25%',  color: '#e03030', label: 'Weak' },
    { pct: '50%',  color: '#f0a030', label: 'Fair' },
    { pct: '75%',  color: '#3090e0', label: 'Good' },
    { pct: '100%', color: '#2d7a4f', label: 'Strong' },
  ];
  return levels[s - 1] || levels[0];
}

const INIT = {
  firstName: '', lastName: '', email: '', phone: '', dob: '', country: '',
  company: '', jobTitle: '', department: '', referral: '', bio: '',
  username: '', password: '', confirmPassword: '',
  notif_product: true, notif_news: true, notif_security: false,
  timezone: '', goals: '', agreeTerms: false, agreeMarketing: false,
};

export default function OnboardPage() {
  const navigate = useNavigate();
  const toast    = useToast();

  const [step,    setStep]    = useState(1);
  const [formKey, setFormKey] = useState(0);
  const [vals,    setVals]    = useState(INIT);
  const [errs,    setErrs]    = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [showLog, setShowLog] = useState(false);
  const [showPw,  setShowPw]  = useState({ password: false, confirmPassword: false });

  const set = (k, v) => {
    setVals(p => ({ ...p, [k]: v }));
    setErrs(p => ({ ...p, [k]: '' }));
  };

  function validate() {
    const e = {};
    if (step === 1) {
      if (!vals.firstName.trim()) e.firstName = 'Required';
      if (!vals.lastName.trim())  e.lastName  = 'Required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vals.email)) e.email = 'Valid email required';
      if (!vals.dob)     e.dob     = 'Required';
      if (!vals.country) e.country = 'Required';
    }
    if (step === 2) {
      if (!vals.company.trim())  e.company  = 'Required';
      if (!vals.jobTitle.trim()) e.jobTitle = 'Required';
      if (!vals.referral)        e.referral = 'Please select one';
    }
    if (step === 3) {
      if (vals.username.trim().length < 4 || /\s/.test(vals.username))
        e.username = 'Min 4 chars, no spaces';
      if (vals.password.length < 8)
        e.password = 'Min 8 characters';
      if (vals.password !== vals.confirmPassword)
        e.confirmPassword = 'Passwords do not match';
    }
    if (step === 4) {
      if (!vals.agreeTerms) e.agreeTerms = 'You must agree to continue';
    }
    setErrs(e);
    return Object.keys(e).length === 0;
  }

  async function handleNext() {
    if (!validate()) return;
    if (step < 4) { setStep(s => s + 1); setFormKey(k => k + 1); return; }

    setLoading(true);
    try {
      const res = await createSubmission(vals);
      setSuccess(res);
      toast('Account created successfully! 🎉', 'success');
    } catch (err) {
      toast(err.message || 'Submission failed', 'error');
    } finally {
      setLoading(false);
    }
  }

  function handleBack() {
    setStep(s => s - 1);
    setFormKey(k => k + 1);
  }

  const strength = strengthInfo(vals.password);
  const meta     = STEP_META[step - 1];

  // ── Success screen ──────────────────────────────────────
  if (success) return (
    <div className="ob-shell">
      <LeftPanel step={5} />
      <main className="ob-right">
        <div className="ob-form-wrap">
          <div className="success-screen anim-scaleIn">
            <div className="success-icon">✅</div>
            <h2 className="success-title">You're all set!</h2>
            <p className="success-text">
              Account created. A confirmation was sent to <strong>{vals.email}</strong>.
            </p>
            <div className="success-ref">
              Reference ID: <strong>{success.referenceId}</strong>
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => navigate('/admin')}>
              Go to Admin Dashboard <ArrowR />
            </button>
          </div>
        </div>
      </main>
    </div>
  );

  return (
    <div className="ob-shell">
      <LeftPanel step={step} />

      <main className="ob-right">
        <div className="ob-form-wrap">
          {/* Progress */}
          <div className="ob-progress">
            <div className="ob-progress-fill" style={{ width: `${step / 4 * 100}%` }} />
          </div>

          {/* Header */}
          <div className="ob-form-header">
            <div className="ob-step-indicator">{meta.indicator}</div>
            <h2 className="ob-title">{meta.title}</h2>
            <p className="ob-subtitle">{meta.subtitle}</p>
          </div>

          {/* Steps */}
          <div key={formKey} className="anim-slideIn">
            {step === 1 && <Step1 vals={vals} errs={errs} set={set} />}
            {step === 2 && <Step2 vals={vals} errs={errs} set={set} />}
            {step === 3 && <Step3 vals={vals} errs={errs} set={set} showPw={showPw} setShowPw={setShowPw} strength={strength} />}
            {step === 4 && <Step4 vals={vals} errs={errs} set={set} />}
          </div>

          {/* Buttons */}
          <div className="btn-row">
            {step > 1 && (
              <button className="btn btn-secondary" onClick={handleBack}>
                <ArrowL /> Back
              </button>
            )}
            <button className="btn btn-primary" onClick={handleNext} disabled={loading} style={{ flex: 1 }}>
              {loading ? <span className="spinner" /> : step === 4 ? <>Submit <ArrowR /></> : <>Continue <ArrowR /></>}
            </button>
          </div>

          {/* Prompt log */}
          <button className="log-toggle-btn" onClick={() => setShowLog(s => !s)}>
            📋 {showLog ? 'Hide' : 'View'} Prompt Log
          </button>
          {showLog && (
            <div className="prompt-log-box anim-fadeIn">
              <div className="pl-title">📋 Prompt Documentation Log</div>
              {PROMPT_LOGS.map(l => (
                <div key={l.id} className="pl-entry">
                  <div className="pl-label">{l.id} — {l.title}</div>
                  <div className="pl-text">"{l.text}"</div>
                </div>
              ))}
            </div>
          )}

          <button className="admin-link" onClick={() => navigate('/admin')}>
            ⚙ Admin Dashboard
          </button>
        </div>
      </main>
    </div>
  );
}

/* ── Left panel ────────────────────────────────────────── */
function LeftPanel({ step }) {
  const labels = STEP_META.map(m => m.title);
  return (
    <aside className="ob-left">
      <div className="ob-brand">
        <div className="brand-mark"><LogoIcon /></div>
        <span className="brand-name">Nexus</span>
      </div>
      <div className="ob-hero">
        <div className="ob-tag"><span className="ob-tag-dot" /> New Member Registration</div>
        <h1 className="ob-headline">Let's get<br />you <em>set up</em><br />properly.</h1>
        <p className="ob-desc">Complete the onboarding form to activate your account and access all platform features.</p>
        <div className="ob-steps">
          {labels.map((l, i) => {
            const n   = i + 1;
            const cls = n === step ? 'active' : n < step ? 'done' : '';
            return (
              <div key={i} className={`ob-step ${cls}`}>
                <div className={`ob-step-num ${cls}`}>{n < step ? '✓' : n}</div>
                <span className={`ob-step-label ${cls}`}>{l}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="ob-footer">© 2025 Nexus Platform · Privacy Policy</div>
    </aside>
  );
}

/* ── Step 1: Personal ──────────────────────────────────── */
function Step1({ vals, errs, set }) {
  return (
    <>
      <div className="field-row">
        <Field label="First Name" required error={errs.firstName}>
          <input value={vals.firstName} onChange={e => set('firstName', e.target.value)} placeholder="Jane" className={errs.firstName ? 'err' : ''} />
        </Field>
        <Field label="Last Name" required error={errs.lastName}>
          <input value={vals.lastName} onChange={e => set('lastName', e.target.value)} placeholder="Doe" className={errs.lastName ? 'err' : ''} />
        </Field>
      </div>
      <Field label="Email Address" required error={errs.email}>
        <input type="email" value={vals.email} onChange={e => set('email', e.target.value)} placeholder="jane@company.com" className={errs.email ? 'err' : ''} />
      </Field>
      <Field label="Phone Number">
        <input type="tel" value={vals.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />
      </Field>
      <Field label="Date of Birth" required error={errs.dob}>
        <input type="date" value={vals.dob} onChange={e => set('dob', e.target.value)} className={errs.dob ? 'err' : ''} />
      </Field>
      <Field label="Country" required error={errs.country}>
        <select value={vals.country} onChange={e => set('country', e.target.value)} className={errs.country ? 'err' : ''}>
          <option value="">Select your country</option>
          {['India','United States','United Kingdom','Canada','Australia','Germany','Singapore','Other'].map(c => <option key={c}>{c}</option>)}
        </select>
      </Field>
    </>
  );
}

/* ── Step 2: Professional ──────────────────────────────── */
function Step2({ vals, errs, set }) {
  const REFERRALS = [['💼', 'LinkedIn'], ['👥', 'Friend'], ['🔍', 'Google'], ['🎯', 'Event']];
  return (
    <>
      <Field label="Company / Organization" required error={errs.company}>
        <input value={vals.company} onChange={e => set('company', e.target.value)} placeholder="Acme Corp" className={errs.company ? 'err' : ''} />
      </Field>
      <Field label="Job Title" required error={errs.jobTitle}>
        <input value={vals.jobTitle} onChange={e => set('jobTitle', e.target.value)} placeholder="Product Manager" className={errs.jobTitle ? 'err' : ''} />
      </Field>
      <Field label="Department">
        <select value={vals.department} onChange={e => set('department', e.target.value)}>
          <option value="">Select department</option>
          {['Engineering','Product','Design','Marketing','Sales','Operations','Finance','HR','Other'].map(d => <option key={d}>{d}</option>)}
        </select>
      </Field>
      <Field label="How did you hear about us?" required error={errs.referral}>
        <div className="radio-cards">
          {REFERRALS.map(([ic, lbl]) => (
            <label key={lbl} className="radio-card">
              <input type="radio" name="referral" checked={vals.referral === lbl} onChange={() => set('referral', lbl)} />
              <span className="radio-card-body"><span className="rc-ic">{ic}</span>{lbl}</span>
            </label>
          ))}
        </div>
      </Field>
      <Field label="Short Bio">
        <textarea value={vals.bio} onChange={e => set('bio', e.target.value)} placeholder="Tell us about your background and goals..." />
      </Field>
    </>
  );
}

/* ── Step 3: Security ──────────────────────────────────── */
function Step3({ vals, errs, set, showPw, setShowPw, strength }) {
  return (
    <>
      <Field label="Username" required error={errs.username}>
        <input value={vals.username} onChange={e => set('username', e.target.value)} placeholder="janedoe_92" className={errs.username ? 'err' : ''} />
      </Field>
      <Field label="Password" required error={errs.password}>
        <div className="pw-wrap">
          <input
            type={showPw.password ? 'text' : 'password'}
            value={vals.password}
            onChange={e => set('password', e.target.value)}
            placeholder="Create a strong password"
            className={errs.password ? 'err' : ''}
          />
          <button type="button" className="pw-toggle" onClick={() => setShowPw(p => ({ ...p, password: !p.password }))}>
            <EyeIcon />
          </button>
        </div>
        <div className="strength-bar"><div className="strength-fill" style={{ width: strength.pct, background: strength.color }} /></div>
        <div className="strength-label">Strength: {strength.label}</div>
      </Field>
      <Field label="Confirm Password" required error={errs.confirmPassword}>
        <div className="pw-wrap">
          <input
            type={showPw.confirmPassword ? 'text' : 'password'}
            value={vals.confirmPassword}
            onChange={e => set('confirmPassword', e.target.value)}
            placeholder="Repeat your password"
            className={errs.confirmPassword ? 'err' : ''}
          />
          <button type="button" className="pw-toggle" onClick={() => setShowPw(p => ({ ...p, confirmPassword: !p.confirmPassword }))}>
            <EyeIcon />
          </button>
        </div>
      </Field>
      <Field label="Profile Photo">
        <div className="file-drop">
          <div className="file-drop-icon">📎</div>
          <div className="file-drop-text"><strong>Click to upload</strong> or drag &amp; drop<br />PNG, JPG up to 5 MB</div>
        </div>
      </Field>
    </>
  );
}

/* ── Step 4: Preferences ───────────────────────────────── */
function Step4({ vals, errs, set }) {
  const notifs = [
    ['notif_product',  'Product updates and new features'],
    ['notif_news',     'Weekly digest and newsletter'],
    ['notif_security', 'Security alerts and login notifications'],
  ];
  return (
    <>
      <Field label="Notification Preferences">
        {notifs.map(([k, l]) => (
          <label key={k} className="check-field">
            <div className={`check-box ${vals[k] ? 'checked' : ''}`} onClick={() => set(k, !vals[k])} />
            <span className="check-label">{l}</span>
          </label>
        ))}
      </Field>
      <Field label="Timezone">
        <select value={vals.timezone} onChange={e => set('timezone', e.target.value)}>
          <option value="">Select timezone</option>
          {[['IST','India Standard Time'],['UTC','UTC'],['EST','Eastern Time'],['PST','Pacific Time'],['GMT','GMT'],['CET','Central European Time'],['SGT','Singapore Time']].map(([v,l]) => <option key={v} value={v}>{l} ({v})</option>)}
        </select>
      </Field>
      <Field label="Primary Goal">
        <select value={vals.goals} onChange={e => set('goals', e.target.value)}>
          <option value="">What brings you here?</option>
          {['Improve team collaboration','Track project performance','Manage customer relationships','Automate workflows','Data analysis & reporting','Other'].map(g => <option key={g}>{g}</option>)}
        </select>
      </Field>
      <div className="sect-div"><div className="sect-div-line" /><span className="sect-div-label">Legal</span><div className="sect-div-line" /></div>
      <label className="check-field">
        <div className={`check-box ${vals.agreeTerms ? 'checked' : ''}`} onClick={() => set('agreeTerms', !vals.agreeTerms)} />
        <span className="check-label">I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a> <span className="field-req">*</span></span>
      </label>
      {errs.agreeTerms && <div className="field-err show">{errs.agreeTerms}</div>}
      <label className="check-field">
        <div className={`check-box ${vals.agreeMarketing ? 'checked' : ''}`} onClick={() => set('agreeMarketing', !vals.agreeMarketing)} />
        <span className="check-label">I agree to receive marketing communications</span>
      </label>
    </>
  );
}
