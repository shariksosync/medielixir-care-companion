import { useMemo, useRef, useState } from "react";
import {
  authenticateAdmin,
  authenticatePatient,
  demoAdminCredentials,
  demoPatientCredentials,
  makeInitialData,
} from "@/data/medielixir-mock.js";
import { AdminScreens } from "./AdminScreens.jsx";
import { PatientScreens } from "./PatientScreens.jsx";
import {
  ActionButton,
  Avatar,
  Field,
  Icon,
  IconButton,
} from "./Primitives.jsx";

const patientNavigation = [
  { id: "home", label: "Home", icon: "home" },
  { id: "camps", label: "Camps", icon: "camp" },
  { id: "medicines", label: "Medicines", icon: "pill" },
  { id: "profile", label: "Health", icon: "heart" },
  { id: "more", label: "More", icon: "more" },
];

const adminNavigation = [
  { id: "dashboard", label: "Dashboard", icon: "chart" },
  { id: "patients", label: "Patients", icon: "users" },
  { id: "doctors", label: "Doctors", icon: "doctor" },
  { id: "camps", label: "Medical camps", icon: "camp" },
  { id: "medicines", label: "Medicines", icon: "pill" },
  { id: "notifications", label: "Notifications", icon: "bell" },
  { id: "emergencies", label: "Emergency alerts", icon: "alert" },
  { id: "reports", label: "Reports", icon: "clipboard" },
  { id: "settings", label: "Settings", icon: "settings" },
];

function Brand({ name = "medielixir", onClick }) {
  return (
    <button className="brand-lockup" type="button" onClick={onClick}>
      <span className="brand-mark"><Icon name="cross" size={18} /></span>
      <span>{name.toLowerCase()}</span>
    </button>
  );
}

function LoginScreen({ data, onLogin }) {
  const [role, setRole] = useState("patient");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientAuthMethod, setPatientAuthMethod] = useState("otp");
  const [otp, setOtp] = useState("");
  const [patientPassword, setPatientPassword] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [error, setError] = useState("");

  const fillDemo = () => {
    setError("");
    if (role === "patient") {
      setPatientEmail(demoPatientCredentials.email);
      if (patientAuthMethod === "password") {
        setPatientPassword(demoPatientCredentials.password);
      } else {
        setOtp(demoPatientCredentials.otp);
      }
      return;
    }
    setAdminEmail(demoAdminCredentials.email);
    setAdminPassword(data.settings.demoPassword || demoAdminCredentials.password);
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");
    if (role === "patient") {
      const credential = patientAuthMethod === "password" ? patientPassword : otp;
      if (!authenticatePatient(patientEmail, credential, patientAuthMethod)) {
        setError(
          patientAuthMethod === "password"
            ? "That demo email or password isn’t correct."
            : "That demo email or one-time code doesn’t match. Please check the sample sign-in below.",
        );
        return;
      }
      const normalizedEmail = patientEmail.trim().toLowerCase();
      const patient = data.patients.find(
        (item) => (item.email || "").trim().toLowerCase() === normalizedEmail,
      );
      if (!patient) {
        setError("This patient record is not available in the sample list.");
        return;
      }
      onLogin({ role: "patient", patientId: patient.id });
      return;
    }
    if (!authenticateAdmin(adminEmail, adminPassword, data.settings.demoPassword)) {
      setError("That demo email or password isn’t correct.");
      return;
    }
    onLogin({ role: "admin" });
  };

  return (
    <main className="login-screen">
      <section className="login-panel">
        <div className="login-brand-row">
          <Brand name={data.settings.businessName} onClick={() => setRole("patient")} />
          <span className="session-chip"><i /> Demo workspace</span>
        </div>
        <div className="login-intro">
          <span className="login-symbol"><Icon name="heart" size={25} /></span>
          <p className="eyebrow">CARE THAT STAYS CLOSE</p>
          <h1>Welcome to your care circle.</h1>
          <p>{data.settings.tagline || "One place for your health plan, your care team, and the people you trust."}</p>
        </div>

        <div className="role-switch" role="group" aria-label="Choose your sign-in type">
          <ActionButton
            variant={role === "patient" ? "primary" : "quiet"}
            onClick={() => { setRole("patient"); setError(""); }}
          >
            <Icon name="heart" size={16} /> Patient Login
          </ActionButton>
          <ActionButton
            variant={role === "admin" ? "primary" : "quiet"}
            onClick={() => { setRole("admin"); setError(""); }}
          >
            <Icon name="doctor" size={16} /> Admin Login
          </ActionButton>
        </div>

        <form className="form-stack login-form" onSubmit={submit}>
          {role === "patient" ? (
            <>
              <div className="login-form-heading">
                <h2>Patient sign-in</h2>
                <p>Use your registered email with a one-time code or password.</p>
              </div>
              <Field
                label="Email address"
                value={patientEmail}
                onChange={setPatientEmail}
                type="email"
                required
                placeholder="name@example.com"
              />
              <div className="auth-method-block">
                <span className="auth-method-label">Verify using</span>
                <div className="segmented-control auth-method-switch" role="group" aria-label="Choose verification method">
                  <button
                    type="button"
                    aria-pressed={patientAuthMethod === "otp"}
                    onClick={() => { setPatientAuthMethod("otp"); setError(""); }}
                  >
                    One-time code
                  </button>
                  <button
                    type="button"
                    aria-pressed={patientAuthMethod === "password"}
                    onClick={() => { setPatientAuthMethod("password"); setError(""); }}
                  >
                    Password
                  </button>
                </div>
              </div>
              {patientAuthMethod === "otp" ? (
                <Field
                  label="One-time code"
                  value={otp}
                  onChange={setOtp}
                  inputMode="numeric"
                  required
                  placeholder="6-digit code"
                />
              ) : (
                <Field
                  label="Password"
                  value={patientPassword}
                  onChange={setPatientPassword}
                  type="password"
                  required
                  placeholder="Enter demo password"
                />
              )}
            </>
          ) : (
            <>
              <div className="login-form-heading">
                <h2>Care team sign-in</h2>
                <p>Access patient care and service management.</p>
              </div>
              <Field label="Work email" value={adminEmail} onChange={setAdminEmail} type="email" required placeholder="name@medielixir.com" />
              <Field label="Password" value={adminPassword} onChange={setAdminPassword} type="password" required placeholder="Enter demo password" />
            </>
          )}
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <ActionButton type="submit" size="large" className="login-submit">
            {role === "patient" ? "Continue as Patient" : "Sign in to Admin"}
            <Icon name="arrow" size={17} />
          </ActionButton>
        </form>

        <div className="demo-credentials">
          <div className="demo-credentials-top">
            <div className="demo-credentials-heading"><Icon name="info" size={15} /><strong>Demo sign-in details</strong></div>
            <button type="button" className="text-link" onClick={fillDemo}>Fill demo details</button>
          </div>
          {role === "patient" ? (
            <p>
              Email <strong>{demoPatientCredentials.email}</strong>
              <span>·</span>
              {patientAuthMethod === "otp" ? (
                <>Code <strong>{demoPatientCredentials.otp}</strong></>
              ) : (
                <>Password <strong>{demoPatientCredentials.password}</strong></>
              )}
            </p>
          ) : (
            <p>Email <strong>admin@medielixir.com</strong><span>·</span> Password <strong>{data.settings.demoPassword}</strong></p>
          )}
        </div>
        <p className="login-safety-note"><Icon name="shield" size={15} />Sample records only. This preview is not a secure medical record service.</p>
      </section>
      <aside className="login-side-note">
        <span className="login-side-mark"><Icon name="cross" size={28} /></span>
        <p className="eyebrow">{data.settings.businessName?.toUpperCase() || "MEDIELIXIR"} · {data.settings.address?.toUpperCase() || "MUMBAI"}</p>
        <blockquote>“Care is more than a check-up. It’s knowing someone is there.”</blockquote>
        <p>Patient support, local medical camps, and thoughtful follow-up—together in one care companion.</p>
      </aside>
    </main>
  );
}

function PatientNavigation({ section, go }) {
  const activeNav = ["contacts", "safety", "notifications"].includes(section) ? "more" : section;
  return (
    <nav className="patient-bottom-nav" aria-label="Patient navigation">
      {patientNavigation.map((item) => {
        const active = section === item.id || (item.id === "more" && activeNav === "more");
        return (
          <button
            key={item.id}
            className={`patient-nav-item ${active ? "is-active" : ""}`}
            type="button"
            aria-current={section === item.id ? "page" : undefined}
            onClick={() => go(item.id)}
          >
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function PatientApp({ patient, data, setData, section, sectionIntent, go, notify, onLogout }) {
  const unread = data.notifications.filter((item) => item.patientId === patient.id && !item.read).length;
  return (
    <div className="patient-app-shell">
      <header className="patient-topbar">
        <Brand name={data.settings.businessName} onClick={() => go("home")} />
        <div className="patient-topbar-actions">
          <button
            className="notification-trigger"
            type="button"
            aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
            onClick={() => go("notifications")}
          >
            <Icon name="bell" size={19} />
            {unread ? <span className="notification-count">{unread > 9 ? "9+" : unread}</span> : null}
          </button>
          <button className="patient-avatar-button" type="button" aria-label="Open your account" onClick={() => go("more")}>
            <Avatar name={patient.name} size="small" />
          </button>
        </div>
      </header>
      <main className="patient-content">
        <PatientScreens
          section={section}
          sectionIntent={sectionIntent}
          patient={patient}
          data={data}
          setData={setData}
          go={go}
          notify={notify}
          onLogout={onLogout}
        />
      </main>
      <PatientNavigation section={section} go={go} />
    </div>
  );
}

function AdminSidebar({ data, section, openAlertsCount, go, onLogout, mobile = false, onClose }) {
  return (
    <div className={`admin-sidebar ${mobile ? "admin-sidebar--mobile" : ""}`}>
      <div className="admin-sidebar-heading">
        <Brand name={data.settings.businessName} onClick={() => go("dashboard")} />
        {mobile ? <IconButton label="Close navigation" icon="close" onClick={onClose} /> : null}
      </div>
      <div className="admin-workspace-label"><span className="workspace-dot" /><span>CARE OPERATIONS</span></div>
      <nav className="admin-navigation" aria-label="Admin navigation">
        {adminNavigation.map((item) => (
          <button
            className={`admin-nav-item ${section === item.id ? "is-active" : ""}`}
            type="button"
            key={item.id}
            aria-current={section === item.id ? "page" : undefined}
            onClick={() => go(item.id)}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
            {item.id === "emergencies" && openAlertsCount > 0 ? <span className="nav-count">{openAlertsCount} open</span> : null}
          </button>
        ))}
      </nav>
      <div className="admin-sidebar-footer">
        <div className="admin-user">
          <Avatar name={data.settings.adminName || "Medielixir Care Team"} size="small" tone="navy" />
          <div>
            <strong>{data.settings.adminName || "Care team"}</strong>
            <span>Demo administrator</span>
          </div>
        </div>
        <button className="sidebar-logout" type="button" onClick={onLogout}><Icon name="logout" size={17} />Log out</button>
        <p>{data.settings.businessName} · {data.settings.address}</p>
      </div>
    </div>
  );
}

function AdminApp({ data, setData, section, sectionIntent, go, notify, onLogout }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const activeSection = adminNavigation.find((item) => item.id === section)?.label || "Dashboard";
  const unread = data.notifications.filter((item) => !item.read).length;
  const openAlertsCount = data.alerts.filter((alert) => alert.status !== "Resolved").length;

  const changeSection = (nextSection, intent = null) => {
    go(nextSection, intent);
    setDrawerOpen(false);
  };

  return (
    <div className="admin-app-shell">
      <aside className="admin-sidebar-desktop">
        <AdminSidebar data={data} section={section} openAlertsCount={openAlertsCount} go={go} onLogout={onLogout} />
      </aside>
      {drawerOpen ? (
        <div className="admin-drawer-backdrop" onClick={() => setDrawerOpen(false)} role="presentation">
          <div onClick={(event) => event.stopPropagation()}>
            <AdminSidebar
              data={data}
              section={section}
              openAlertsCount={openAlertsCount}
              go={changeSection}
              onLogout={onLogout}
              mobile
              onClose={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      ) : null}
      <div className="admin-main-column">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <IconButton label="Open navigation" icon="menu" className="admin-menu-button" onClick={() => setDrawerOpen(true)} />
            <div>
              <p className="eyebrow">{data.settings.businessName?.toUpperCase() || "MEDIELIXIR"} · CARE OPERATIONS</p>
              <strong>{activeSection}</strong>
            </div>
          </div>
          <div className="admin-topbar-actions">
            <span className="admin-session"><i /> Demo workspace</span>
            <button
              className="notification-trigger"
              type="button"
              aria-label={`Notifications, ${unread} unread`}
              onClick={() => go("notifications")}
            >
              <Icon name="bell" size={18} />
              {unread ? <span className="notification-count">{unread > 9 ? "9+" : unread}</span> : null}
            </button>
            <button type="button" className="patient-avatar-button" aria-label="Open settings" onClick={() => go("settings")}>
              <Avatar name={data.settings.adminName || "Medielixir Care Team"} size="small" tone="navy" />
            </button>
          </div>
        </header>
        <main className="admin-content">
          <AdminScreens section={section} sectionIntent={sectionIntent} data={data} setData={setData} notify={notify} go={go} />
        </main>
      </div>
    </div>
  );
}

export function MedielixirApp() {
  const [data, setData] = useState(makeInitialData);
  const [session, setSession] = useState(null);
  const [section, setSection] = useState("home");
  const [sectionIntent, setSectionIntent] = useState(null);
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);

  const activePatient = useMemo(
    () => (session?.role === "patient" ? data.patients.find((patient) => patient.id === session.patientId) || null : null),
    [data.patients, session],
  );

  const notify = (message) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 3200);
  };

  const go = (nextSection, intent = null) => {
    setSection(nextSection);
    setSectionIntent(intent ? { ...intent, stamp: Date.now() } : null);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const login = (nextSession) => {
    setSession(nextSession);
    setSection(nextSession.role === "patient" ? "home" : "dashboard");
    setSectionIntent(null);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const logout = () => {
    setSession(null);
    setSection("home");
    setSectionIntent(null);
    setToast("");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {!session ? <LoginScreen data={data} onLogin={login} /> : null}
      {session?.role === "patient" && activePatient ? (
        <PatientApp
          patient={activePatient}
          data={data}
          setData={setData}
          section={section}
          sectionIntent={sectionIntent}
          go={go}
          notify={notify}
          onLogout={logout}
        />
      ) : null}
      {session?.role === "admin" ? (
        <AdminApp
          data={data}
          setData={setData}
          section={section}
          sectionIntent={sectionIntent}
          go={go}
          notify={notify}
          onLogout={logout}
        />
      ) : null}
      {session?.role === "patient" && !activePatient ? (
        <main className="missing-patient">
          <h1>Patient record unavailable</h1>
          <p>The sample patient record may have been removed during this session.</p>
          <ActionButton onClick={logout}>Return to sign-in</ActionButton>
        </main>
      ) : null}
      {toast ? (
        <div className="toast-message" role="status" aria-live="polite">
          <Icon name="check" size={17} />
          <span>{toast}</span>
          <IconButton label="Dismiss message" icon="close" onClick={() => setToast("")} />
        </div>
      ) : null}
    </>
  );
}
