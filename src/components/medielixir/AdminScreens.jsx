import { useMemo, useState } from "react";
import { downloadCsv } from "@/lib/medielixir-utils.js";
import { ActionButton, Avatar, EmptyState, Field, Icon, IconButton, Modal, PageTitle, SelectField, StatusBadge, TextAreaField } from "./Primitives.jsx";

const today = () => new Date().toISOString().slice(0, 10);
const categories = ["Medicine Reminder", "Medical Camp", "Doctor Announcement", "Health Update", "Emergency Alert", "General Announcement"];
const splitItems = (value) => String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
const fmtDate = (value) => value ? new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
const fmtTime = (value) => {
  if (!value) return "—";
  const [hours = 0, minutes = 0] = value.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
};
const makeId = (prefix) => `${prefix}-${Date.now()}`;

function Metric({ label, value, note, icon, tone = "teal" }) {
  return <article className={`metric-card metric-card--${tone}`}><span className="metric-icon"><Icon name={icon} size={19} /></span><div><span className="metric-label">{label}</span><strong>{value}</strong><small>{note}</small></div></article>;
}

function RecordActions({ onEdit, onDelete }) {
  return <div className="record-actions"><IconButton label="Edit record" icon="edit" onClick={onEdit} /><IconButton label="Delete record" icon="trash" onClick={onDelete} /></div>;
}

function AdminDashboard({ data, go }) {
  const upcoming = data.camps.filter((camp) => camp.status !== "Completed" && camp.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const activeAlerts = data.alerts.filter((alert) => alert.status !== "Resolved");
  const activeMeds = data.medicines.filter((medicine) => medicine.active).length;
  const latestPatients = [...data.patients].slice(-4).reverse();
  return <>
    <PageTitle eyebrow="CARE OPERATIONS" title="Good morning, team" subtitle="A quick view of your patients and today’s care activity." action={<span className="live-indicator"><i /> Demo session</span>} />
    <section className="metrics-grid">
      <Metric label="Total patients" value={data.patients.length} note="Across all care plans" icon="users" />
      <Metric label="Care team" value={data.doctors.length} note="Assigned clinicians" icon="doctor" tone="blue" />
      <Metric label="Upcoming camps" value={upcoming.length} note="Ready for registration" icon="camp" tone="gold" />
      <Metric label="Active reminders" value={activeMeds} note="Medicine schedules" icon="pill" tone="green" />
      <Metric label="Open alerts" value={activeAlerts.length} note="Needs care-team review" icon="alert" tone="red" />
    </section>
    <section className="admin-dashboard-grid">
      <div className="admin-panel dashboard-panel">
        <div className="panel-heading"><div><p className="eyebrow">PATIENT CARE</p><h2>Recent patients</h2></div><button className="text-link" onClick={() => go("patients")}>View all <Icon name="arrow" size={14} /></button></div>
        <div className="compact-record-list">{latestPatients.map((patient) => <div className="compact-record" key={patient.id}><Avatar name={patient.name} size="small" /><div><strong>{patient.name}</strong><small>{patient.id} · {patient.age} yrs</small></div><StatusBadge tone={patient.healthStatus === "Stable" ? "success" : "warning"}>{patient.healthStatus}</StatusBadge></div>)}</div>
      </div>
      <div className="admin-panel dashboard-panel">
        <div className="panel-heading"><div><p className="eyebrow">COMMUNITY CARE</p><h2>Next medical camps</h2></div><button className="text-link" onClick={() => go("camps")}>Manage <Icon name="arrow" size={14} /></button></div>
        <div className="compact-record-list">{upcoming.map((camp) => <div className="compact-record" key={camp.id}><span className="record-icon record-icon--gold"><Icon name="calendar" /></span><div><strong>{camp.name}</strong><small>{fmtDate(camp.date)} · {camp.venue}</small></div><span className="record-end-label">{camp.registeredPatientIds.length} joined</span></div>)}{upcoming.length === 0 ? <EmptyState icon="camp" title="No upcoming camps" detail="Create a camp to share it with patients." /> : null}</div>
      </div>
      <div className="admin-panel dashboard-panel">
        <div className="panel-heading"><div><p className="eyebrow">SAFETY</p><h2>Emergency alerts</h2></div><button className="text-link" onClick={() => go("emergencies")}>Review <Icon name="arrow" size={14} /></button></div>
        <div className="compact-record-list">{activeAlerts.slice(0, 3).map((alert) => {
          const patient = data.patients.find((record) => record.id === alert.patientId);
          return <div className="compact-record" key={alert.id}><span className="record-icon record-icon--red"><Icon name="alert" /></span><div><strong>{patient?.name || "Patient record"}</strong><small>{alert.type} · {fmtTime(alert.time)}</small></div><StatusBadge tone={alert.status === "Active" ? "warning" : "teal"}>{alert.status}</StatusBadge></div>;
        })}{activeAlerts.length === 0 ? <EmptyState icon="shield" title="All clear" detail="There are no open alerts." /> : null}</div>
      </div>
      <div className="admin-panel dashboard-panel quick-actions-panel">
        <div className="panel-heading"><div><p className="eyebrow">QUICK ACTIONS</p><h2>Make a change</h2></div></div>
        <div className="admin-quick-actions">
          {[{ label: "Add patient", section: "patients", icon: "plus" }, { label: "Add doctor", section: "doctors", icon: "doctor" }, { label: "Schedule camp", section: "camps", icon: "calendar" }, { label: "Send an update", section: "notifications", icon: "send" }].map((action) => <button key={action.section} className="quick-action-tile" onClick={() => go(action.section)}><span><Icon name={action.icon} size={18} /></span><strong>{action.label}</strong><Icon name="arrow" size={14} className="quick-arrow" /></button>)}
        </div>
      </div>
    </section>
    <p className="prototype-note"><Icon name="info" size={15} />This is a demonstration workspace. Patient records are sample data and are not saved after refresh.</p>
  </>;
}

function AdminScreens({ section, data, setData, notify, go }) {
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [draft, setDraft] = useState({});

  const openForm = (kind, record = null) => {
    setEditingRecord(record);
    const values = record || {};
    if (kind === "patient") setDraft({ id: values.id || "", name: values.name || "", dob: values.dob || "", age: values.age || "", gender: values.gender || "Female", phone: values.phone || "", email: values.email || "", address: values.address || "", bloodGroup: values.bloodGroup || "O+", conditions: (values.conditions || []).join(", "), allergies: (values.allergies || []).join(", "), history: (values.history || []).join(", "), notes: values.notes || "", doctorId: values.doctorId || data.doctors[0]?.id || "", healthStatus: values.healthStatus || "Stable", emergencyName: values.emergencyContacts?.[0]?.name || "", emergencyRelationship: values.emergencyContacts?.[0]?.relationship || "", emergencyPhone: values.emergencyContacts?.[0]?.phone || "" });
    if (kind === "doctor") setDraft({ name: values.name || "", specialty: values.specialty || "General Medicine", qualification: values.qualification || "", phone: values.phone || "", email: values.email || "", clinic: values.clinic || "", experience: values.experience || "", availability: values.availability || "" });
    if (kind === "camp") setDraft({ name: values.name || "", category: values.category || "General Health", description: values.description || "", date: values.date || "", startTime: values.startTime || "09:00", endTime: values.endTime || "13:00", venue: values.venue || "", address: values.address || "", services: (values.services || []).join(", "), doctorId: values.doctorId || data.doctors[0]?.id || "", status: values.status || "Open" });
    if (kind === "medicine") setDraft({ patientId: values.patientId || data.patients[0]?.id || "", name: values.name || "", dosage: values.dosage || "", frequency: values.frequency || "Once daily", schedule: (values.schedule || []).join(", "), startDate: values.startDate || today(), endDate: values.endDate || "", instructions: values.instructions || "", doctorId: values.doctorId || data.doctors[0]?.id || "", active: values.active ?? true });
    setShowForm(true);
  };

  const saveRecord = (event) => {
    event.preventDefault();
    const kind = section === "patients" ? "patient" : section === "doctors" ? "doctor" : section === "camps" ? "camp" : "medicine";
    const id = editingRecord?.id || makeId(kind);
    let record = { ...draft, id };
    if (kind === "patient") {
      const savedContacts = editingRecord?.emergencyContacts || [];
      const emergencyContacts = draft.emergencyName.trim() ? [
        { ...(savedContacts[0] || {}), id: savedContacts[0]?.id || makeId("contact"), name: draft.emergencyName.trim(), relationship: draft.emergencyRelationship.trim(), phone: draft.emergencyPhone.trim(), primary: true },
        ...savedContacts.slice(1).map((contact) => ({ ...contact, primary: false })),
      ] : savedContacts;
      record = { ...record, id: draft.id.trim() || id, age: Number(draft.age), conditions: splitItems(draft.conditions), allergies: splitItems(draft.allergies), history: splitItems(draft.history), emergencyContacts };
    }
    if (kind === "camp") record = { ...record, services: splitItems(draft.services), registeredPatientIds: editingRecord?.registeredPatientIds || [] };
    if (kind === "medicine") {
      const schedule = splitItems(draft.schedule);
      const todayStatus = Object.fromEntries(schedule.map((time) => [time, editingRecord?.todayStatus?.[time] || "Upcoming"]));
      record = { ...record, schedule, todayStatus, active: Boolean(draft.active) };
    }
    const key = kind === "patient" ? "patients" : kind === "doctor" ? "doctors" : kind === "camp" ? "camps" : "medicines";
    setData((current) => ({ ...current, [key]: editingRecord ? current[key].map((item) => item.id === editingRecord.id ? record : item) : [record, ...current[key]] }));
    notify(`${kind === "patient" ? "Patient" : kind === "doctor" ? "Doctor" : kind === "camp" ? "Medical camp" : "Medicine"} ${editingRecord ? "updated" : "added"}.`);
    setShowForm(false);
    setEditingRecord(null);
  };

  const deleteRecord = (kind, record) => {
    const label = kind === "patient" ? record.name : kind === "doctor" ? record.name : kind === "camp" ? record.name : record.name;
    if (!window.confirm(`Delete ${label}? This change only affects this demo session.`)) return;
    setData((current) => {
      if (kind === "patient") return { ...current, patients: current.patients.filter((item) => item.id !== record.id), medicines: current.medicines.filter((item) => item.patientId !== record.id), notifications: current.notifications.filter((item) => item.patientId !== record.id), alerts: current.alerts.filter((item) => item.patientId !== record.id), camps: current.camps.map((camp) => ({ ...camp, registeredPatientIds: camp.registeredPatientIds.filter((patientId) => patientId !== record.id) })) };
      const key = kind === "doctor" ? "doctors" : kind === "camp" ? "camps" : "medicines";
      return { ...current, [key]: current[key].filter((item) => item.id !== record.id) };
    });
    notify(`${kind[0].toUpperCase()}${kind.slice(1)} removed.`);
  };

  const visible = (items, values) => items.filter((item) => values(item).toLowerCase().includes(query.toLowerCase()));
  const filteredPatients = useMemo(() => visible(data.patients, (item) => `${item.name} ${item.id} ${item.phone}`), [data.patients, query]);
  const filteredDoctors = useMemo(() => visible(data.doctors, (item) => `${item.name} ${item.specialty} ${item.clinic}`), [data.doctors, query]);
  const filteredCamps = useMemo(() => visible(data.camps, (item) => `${item.name} ${item.category} ${item.venue}`), [data.camps, query]);
  const filteredMedicines = useMemo(() => visible(data.medicines, (item) => `${item.name} ${item.dosage} ${data.patients.find((patient) => patient.id === item.patientId)?.name || ""}`), [data.medicines, data.patients, query]);

  if (section === "dashboard") return <AdminDashboard data={data} go={go} />;
  if (section === "patients") return <>
    <PageTitle eyebrow="PATIENT DIRECTORY" title="Patients" subtitle="Manage care records, assigned doctors, and emergency details." action={<ActionButton icon="plus" onClick={() => openForm("patient")}>Add patient</ActionButton>} />
    <SearchBar value={query} onChange={setQuery} placeholder="Search name, ID, or phone" />
    <div className="admin-record-list">{filteredPatients.map((patient) => <article className="admin-record-card" key={patient.id}><div className="admin-record-main"><Avatar name={patient.name} /><div className="admin-record-copy"><div className="record-title-line"><h2>{patient.name}</h2><StatusBadge tone={patient.healthStatus === "Stable" ? "success" : "warning"}>{patient.healthStatus}</StatusBadge></div><p>{patient.id} · {patient.age} yrs · {patient.gender} · {patient.bloodGroup}</p><small>{patient.phone} · {patient.address}</small><div className="record-tag-line">{patient.conditions.slice(0, 3).map((condition) => <span className="soft-tag" key={condition}>{condition}</span>)}</div></div></div><div className="admin-record-foot"><span>Doctor · {data.doctors.find((doctor) => doctor.id === patient.doctorId)?.name || "Unassigned"}</span><RecordActions onEdit={() => openForm("patient", patient)} onDelete={() => deleteRecord("patient", patient)} /></div></article>)}{filteredPatients.length === 0 ? <EmptyState icon="users" title="No patients found" detail="Try a different search or add a new patient." /> : null}</div>
    <PatientForm open={showForm} draft={draft} setDraft={setDraft} data={data} onClose={() => setShowForm(false)} onSubmit={saveRecord} editing={Boolean(editingRecord)} />
  </>;
  if (section === "doctors") return <>
    <PageTitle eyebrow="CLINICAL TEAM" title="Doctors" subtitle="Keep clinician details and patient assignments up to date." action={<ActionButton icon="plus" onClick={() => openForm("doctor")}>Add doctor</ActionButton>} />
    <SearchBar value={query} onChange={setQuery} placeholder="Search doctor or specialty" />
    <div className="doctor-grid">{filteredDoctors.map((doctor) => <article className="admin-record-card doctor-admin-card" key={doctor.id}><div className="doctor-admin-top"><Avatar name={doctor.name} tone="navy" size="large" /><RecordActions onEdit={() => openForm("doctor", doctor)} onDelete={() => deleteRecord("doctor", doctor)} /></div><p className="eyebrow">{doctor.specialty}</p><h2>{doctor.name}</h2><p>{doctor.qualification} · {doctor.experience}</p><div className="doctor-admin-details"><span><Icon name="location" size={15} />{doctor.clinic}</span><span><Icon name="clock" size={15} />{doctor.availability}</span><a href={`tel:${doctor.phone.replace(/[^+\d]/g, "")}`}><Icon name="call" size={15} />{doctor.phone}</a><a href={`mailto:${doctor.email}`}><Icon name="mail" size={15} />{doctor.email}</a></div><div className="doctor-assignment"><strong>{data.patients.filter((patient) => patient.doctorId === doctor.id).length}</strong><span>assigned patients</span></div></article>)}{filteredDoctors.length === 0 ? <EmptyState icon="doctor" title="No doctors found" detail="Try another search or add a doctor." /> : null}</div>
    <DoctorForm open={showForm} draft={draft} setDraft={setDraft} onClose={() => setShowForm(false)} onSubmit={saveRecord} editing={Boolean(editingRecord)} />
  </>;
  if (section === "camps") return <>
    <PageTitle eyebrow="COMMUNITY PROGRAMS" title="Medical camps" subtitle="Schedule camps and see registrations from the patient app." action={<ActionButton icon="plus" onClick={() => openForm("camp")}>Schedule camp</ActionButton>} />
    <SearchBar value={query} onChange={setQuery} placeholder="Search camps, category, or venue" />
    <div className="admin-record-list">{filteredCamps.map((camp) => <article className="admin-record-card camp-admin-card" key={camp.id}><div className="camp-admin-heading"><div><span className="camp-category">{camp.category}</span><h2>{camp.name}</h2></div><StatusBadge tone={camp.status === "Completed" ? "neutral" : "teal"}>{camp.status}</StatusBadge></div><p>{camp.description}</p><div className="camp-admin-info"><span><Icon name="calendar" size={15} />{fmtDate(camp.date)}</span><span><Icon name="clock" size={15} />{fmtTime(camp.startTime)} – {fmtTime(camp.endTime)}</span><span><Icon name="location" size={15} />{camp.venue}, {camp.address}</span></div><div className="record-tag-line">{camp.services.map((service) => <span className="soft-tag" key={service}>{service}</span>)}</div><div className="admin-record-foot"><span>{camp.registeredPatientIds.length} patient registrations · {data.doctors.find((doctor) => doctor.id === camp.doctorId)?.name || "Care team"}</span><RecordActions onEdit={() => openForm("camp", camp)} onDelete={() => deleteRecord("camp", camp)} /></div></article>)}{filteredCamps.length === 0 ? <EmptyState icon="camp" title="No camps found" detail="Try another search or schedule a new camp." /> : null}</div>
    <CampForm open={showForm} draft={draft} setDraft={setDraft} data={data} onClose={() => setShowForm(false)} onSubmit={saveRecord} editing={Boolean(editingRecord)} />
  </>;
  if (section === "medicines") return <>
    <PageTitle eyebrow="TREATMENT PLANS" title="Medicines & reminders" subtitle="Assign schedules, update doses, and send an in-app medicine alert." action={<ActionButton icon="plus" onClick={() => openForm("medicine")}>Add medicine</ActionButton>} />
    <div className="medicine-admin-summary"><div><strong>{data.medicines.filter((medicine) => medicine.active).length}</strong><span>active schedules</span></div><div><strong>{data.medicines.length}</strong><span>medicine records</span></div><div><strong>{data.notifications.filter((item) => item.category === "Medicine Reminder").length}</strong><span>medicine updates</span></div></div>
    <SearchBar value={query} onChange={setQuery} placeholder="Search medicine or patient" />
    <div className="admin-record-list">{filteredMedicines.map((medicine) => {
      const patient = data.patients.find((item) => item.id === medicine.patientId);
      const doctor = data.doctors.find((item) => item.id === medicine.doctorId);
      return <article className="admin-record-card medicine-admin-card" key={medicine.id}><div className="medicine-admin-heading"><span className="medicine-symbol"><Icon name="pill" /></span><div><h2>{medicine.name}</h2><p>{medicine.dosage} · {medicine.frequency}</p></div><StatusBadge tone={medicine.active ? "success" : "neutral"}>{medicine.active ? "Active" : "Inactive"}</StatusBadge></div><div className="medicine-admin-info"><span>Patient<strong>{patient?.name || "Unknown"}</strong></span><span>Schedule<strong>{medicine.schedule.map(fmtTime).join(" · ") || "—"}</strong></span><span>Course<strong>{fmtDate(medicine.startDate)} – {fmtDate(medicine.endDate)}</strong></span><span>Prescriber<strong>{doctor?.name || "Unassigned"}</strong></span><span>Instructions<strong>{medicine.instructions}</strong></span></div><div className="admin-record-foot"><span>{medicine.active ? "Reminder schedule is active in this demo" : "Reminder schedule paused"}</span><div className="record-action-group"><ActionButton size="small" variant="outline" icon="send" onClick={() => sendMedicineAlert(medicine, patient, data, setData, notify)}>Send alert</ActionButton><RecordActions onEdit={() => openForm("medicine", medicine)} onDelete={() => deleteRecord("medicine", medicine)} /></div></div></article>;
    })}{filteredMedicines.length === 0 ? <EmptyState icon="pill" title="No medicines found" detail="Try another search or add a medicine schedule." /> : null}</div>
    <MedicineForm open={showForm} draft={draft} setDraft={setDraft} data={data} onClose={() => setShowForm(false)} onSubmit={saveRecord} editing={Boolean(editingRecord)} />
  </>;
  if (section === "notifications") return <NotificationsAdmin data={data} setData={setData} notify={notify} />;
  if (section === "emergencies") return <EmergenciesAdmin data={data} setData={setData} notify={notify} />;
  if (section === "reports") return <ReportsAdmin data={data} />;
  if (section === "settings") return <SettingsAdmin data={data} setData={setData} notify={notify} />;
  return <AdminDashboard data={data} go={go} />;
}

function SearchBar({ value, onChange, placeholder }) {
  return <label className="admin-search"><Icon name="search" size={18} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} /><span>⌘ K</span></label>;
}

function BaseFormModal({ open, title, onClose, onSubmit, editing, children }) {
  return <Modal open={open} title={title} onClose={onClose} footer={<><ActionButton variant="outline" onClick={onClose}>Cancel</ActionButton><ActionButton type="submit" form="admin-record-form">{editing ? "Save changes" : "Create record"}</ActionButton></>}><form id="admin-record-form" className="form-stack admin-form" onSubmit={onSubmit}>{children}</form></Modal>;
}

function PatientForm({ open, draft, setDraft, data, onClose, onSubmit, editing }) {
  return <BaseFormModal open={open} title={editing ? "Edit patient" : "Add patient"} onClose={onClose} onSubmit={onSubmit} editing={editing}>
    <div className="form-grid"><Field label="Full name" value={draft.name} onChange={(value) => setDraft({ ...draft, name: value })} required /><Field label="Patient ID" value={draft.id} onChange={(value) => setDraft({ ...draft, id: value })} required hint="Use a unique ID, e.g. MED-26009" /><Field label="Date of birth" type="date" value={draft.dob} onChange={(value) => setDraft({ ...draft, dob: value })} /><Field label="Age" type="number" value={draft.age} onChange={(value) => setDraft({ ...draft, age: value })} required /><SelectField label="Gender" value={draft.gender} onChange={(value) => setDraft({ ...draft, gender: value })} options={["Female", "Male", "Non-binary", "Prefer not to say"]} /><Field label="Mobile number" type="tel" value={draft.phone} onChange={(value) => setDraft({ ...draft, phone: value })} required /><Field label="Email" type="email" value={draft.email} onChange={(value) => setDraft({ ...draft, email: value })} /><Field label="Blood group" value={draft.bloodGroup} onChange={(value) => setDraft({ ...draft, bloodGroup: value })} /><Field label="Address" value={draft.address} onChange={(value) => setDraft({ ...draft, address: value })} /><SelectField label="Assigned doctor" value={draft.doctorId} onChange={(value) => setDraft({ ...draft, doctorId: value })} options={data.doctors.map((doctor) => ({ value: doctor.id, label: doctor.name }))} /><SelectField label="Health status" value={draft.healthStatus} onChange={(value) => setDraft({ ...draft, healthStatus: value })} options={["Stable", "Monitoring"]} /></div>
    <TextAreaField label="Medical conditions · comma separated" value={draft.conditions} onChange={(value) => setDraft({ ...draft, conditions: value })} placeholder="e.g. Hypertension, Type 2 diabetes" /><TextAreaField label="Allergies · comma separated" value={draft.allergies} onChange={(value) => setDraft({ ...draft, allergies: value })} placeholder="e.g. Penicillin, None known" /><TextAreaField label="Medical history · comma separated" value={draft.history} onChange={(value) => setDraft({ ...draft, history: value })} placeholder="e.g. Diabetes · 2022" /><TextAreaField label="Important health notes" value={draft.notes} onChange={(value) => setDraft({ ...draft, notes: value })} />
    <div className="form-section-title"><h3>Primary emergency contact</h3><span>Optional</span></div><div className="form-grid"><Field label="Contact name" value={draft.emergencyName} onChange={(value) => setDraft({ ...draft, emergencyName: value })} /><Field label="Relationship" value={draft.emergencyRelationship} onChange={(value) => setDraft({ ...draft, emergencyRelationship: value })} /><Field label="Mobile number" type="tel" value={draft.emergencyPhone} onChange={(value) => setDraft({ ...draft, emergencyPhone: value })} /></div>
  </BaseFormModal>;
}

function DoctorForm({ open, draft, setDraft, onClose, onSubmit, editing }) {
  return <BaseFormModal open={open} title={editing ? "Edit doctor" : "Add doctor"} onClose={onClose} onSubmit={onSubmit} editing={editing}><div className="form-grid"><Field label="Doctor name" value={draft.name} onChange={(value) => setDraft({ ...draft, name: value })} required /><Field label="Specialization" value={draft.specialty} onChange={(value) => setDraft({ ...draft, specialty: value })} required /><Field label="Qualification" value={draft.qualification} onChange={(value) => setDraft({ ...draft, qualification: value })} required /><Field label="Mobile number" type="tel" value={draft.phone} onChange={(value) => setDraft({ ...draft, phone: value })} required /><Field label="Email" type="email" value={draft.email} onChange={(value) => setDraft({ ...draft, email: value })} /><Field label="Experience" value={draft.experience} onChange={(value) => setDraft({ ...draft, experience: value })} /><Field label="Hospital / clinic" value={draft.clinic} onChange={(value) => setDraft({ ...draft, clinic: value })} /><Field label="Availability" value={draft.availability} onChange={(value) => setDraft({ ...draft, availability: value })} /></div></BaseFormModal>;
}

function CampForm({ open, draft, setDraft, data, onClose, onSubmit, editing }) {
  return <BaseFormModal open={open} title={editing ? "Edit medical camp" : "Schedule medical camp"} onClose={onClose} onSubmit={onSubmit} editing={editing}><div className="form-grid"><Field label="Camp name" value={draft.name} onChange={(value) => setDraft({ ...draft, name: value })} required /><Field label="Medical category" value={draft.category} onChange={(value) => setDraft({ ...draft, category: value })} required /><Field label="Date" type="date" value={draft.date} onChange={(value) => setDraft({ ...draft, date: value })} required min={today()} /><Field label="Start time" type="time" value={draft.startTime} onChange={(value) => setDraft({ ...draft, startTime: value })} required /><Field label="End time" type="time" value={draft.endTime} onChange={(value) => setDraft({ ...draft, endTime: value })} required /><Field label="Venue" value={draft.venue} onChange={(value) => setDraft({ ...draft, venue: value })} required /><Field label="Full address" value={draft.address} onChange={(value) => setDraft({ ...draft, address: value })} required /><SelectField label="Assigned doctor" value={draft.doctorId} onChange={(value) => setDraft({ ...draft, doctorId: value })} options={data.doctors.map((doctor) => ({ value: doctor.id, label: doctor.name }))} /><SelectField label="Status" value={draft.status} onChange={(value) => setDraft({ ...draft, status: value })} options={["Open", "Completed"]} /></div><TextAreaField label="Description" value={draft.description} onChange={(value) => setDraft({ ...draft, description: value })} /><Field label="Available services · comma separated" value={draft.services} onChange={(value) => setDraft({ ...draft, services: value })} placeholder="Blood pressure, doctor consultation" /></BaseFormModal>;
}

function MedicineForm({ open, draft, setDraft, data, onClose, onSubmit, editing }) {
  return <BaseFormModal open={open} title={editing ? "Edit medicine" : "Assign medicine"} onClose={onClose} onSubmit={onSubmit} editing={editing}><div className="form-grid"><SelectField label="Patient" value={draft.patientId} onChange={(value) => setDraft({ ...draft, patientId: value })} options={data.patients.map((patient) => ({ value: patient.id, label: patient.name }))} /><Field label="Medicine name" value={draft.name} onChange={(value) => setDraft({ ...draft, name: value })} required /><Field label="Dosage" value={draft.dosage} onChange={(value) => setDraft({ ...draft, dosage: value })} required /><SelectField label="Frequency" value={draft.frequency} onChange={(value) => setDraft({ ...draft, frequency: value })} options={["Once daily", "Twice daily", "Three times daily", "Once weekly", "As needed"]} /><Field label="Schedule · 24-hour times" value={draft.schedule} onChange={(value) => setDraft({ ...draft, schedule: value })} required placeholder="08:00, 20:00" /><Field label="Start date" type="date" value={draft.startDate} onChange={(value) => setDraft({ ...draft, startDate: value })} required /><Field label="End date" type="date" value={draft.endDate} onChange={(value) => setDraft({ ...draft, endDate: value })} /><SelectField label="Prescribing doctor" value={draft.doctorId} onChange={(value) => setDraft({ ...draft, doctorId: value })} options={data.doctors.map((doctor) => ({ value: doctor.id, label: doctor.name }))} /></div><TextAreaField label="Instructions" value={draft.instructions} onChange={(value) => setDraft({ ...draft, instructions: value })} placeholder="Take with food" /><label className="check-field"><input type="checkbox" checked={Boolean(draft.active)} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} /><span>Keep reminder schedule active</span></label></BaseFormModal>;
}

function sendMedicineAlert(medicine, patient, data, setData, notify) {
  if (!patient) return;
  const stamp = new Date();
  const notice = { id: makeId("note"), patientId: patient.id, title: `${medicine.name} reminder`, message: `${medicine.dosage} · ${medicine.schedule.map(fmtTime).join(", ") || "Follow your care plan"}. ${medicine.instructions}`, category: "Medicine Reminder", date: stamp.toISOString().slice(0, 10), time: stamp.toTimeString().slice(0, 5), read: false };
  setData((current) => ({ ...current, notifications: [notice, ...current.notifications] }));
  notify(`Medicine alert added for ${patient.name}.`);
}

function NotificationsAdmin({ data, setData, notify }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("General Announcement");
  const [recipient, setRecipient] = useState("all");
  const [date, setDate] = useState(today());
  const [time, setTime] = useState("09:00");
  const send = (event) => {
    event.preventDefault();
    const recipients = recipient === "all" ? data.patients : data.patients.filter((patient) => patient.id === recipient);
    const created = recipients.map((patient) => ({ id: makeId("note"), patientId: patient.id, title: title.trim(), message: message.trim(), category, date: date || today(), time: time || "09:00", read: false }));
    setData((current) => ({ ...current, notifications: [...created, ...current.notifications] }));
    notify(`Update shared with ${created.length} patient${created.length === 1 ? "" : "s"}.`);
    setTitle("");
    setMessage("");
  };
  const deleteNotice = (notice) => {
    if (!window.confirm("Delete this notification from the demo?")) return;
    setData((current) => ({ ...current, notifications: current.notifications.filter((item) => item.id !== notice.id) }));
    notify("Notification removed.");
  };
  return <><PageTitle eyebrow="PATIENT COMMUNICATION" title="Notifications" subtitle="Write an update and choose which patient sees it in their app." />
    <section className="admin-panel notification-composer"><div className="panel-heading"><div><p className="eyebrow">NEW UPDATE</p><h2>Compose a notification</h2></div><span className="record-icon"><Icon name="send" /></span></div><form className="form-stack" onSubmit={send}><div className="form-grid"><Field label="Notification title" value={title} onChange={setTitle} required /><SelectField label="Category" value={category} onChange={setCategory} options={categories} /><SelectField label="Recipient" value={recipient} onChange={setRecipient} options={[{ value: "all", label: "All patients" }, ...data.patients.map((patient) => ({ value: patient.id, label: patient.name }))]} /><Field label="Display date" type="date" value={date} onChange={setDate} /><Field label="Display time" type="time" value={time} onChange={setTime} /></div><TextAreaField label="Message" value={message} onChange={setMessage} placeholder="Write a clear, helpful update for the patient." rows={4} /><div className="composer-footer"><p><Icon name="info" size={15} />Scheduled date/time are shown in the demo; no background delivery is configured.</p><ActionButton type="submit" icon="send" disabled={!title.trim() || !message.trim()}>Send update</ActionButton></div></form></section>
    <div className="panel-heading sent-heading"><div><p className="eyebrow">MESSAGE HISTORY</p><h2>Sent notifications <span className="count-pill">{data.notifications.length}</span></h2></div></div><div className="admin-record-list">{data.notifications.map((notice) => { const patient = data.patients.find((item) => item.id === notice.patientId); return <article className="admin-record-card notification-admin-card" key={notice.id}><div className="notification-admin-mark"><Icon name={notice.category === "Medicine Reminder" ? "pill" : notice.category === "Emergency Alert" ? "alert" : "bell"} /></div><div className="notification-admin-copy"><div className="record-title-line"><h2>{notice.title}</h2><StatusBadge tone={notice.read ? "neutral" : "teal"}>{notice.read ? "Read" : "Unread"}</StatusBadge></div><p>{notice.message}</p><small>{notice.category} · {patient?.name || "Patient record"} · {fmtDate(notice.date)} at {fmtTime(notice.time)}</small></div><IconButton label="Delete notification" icon="trash" onClick={() => deleteNotice(notice)} /></article>; })}{data.notifications.length === 0 ? <EmptyState icon="bell" title="No notifications yet" detail="Sent updates will appear here." /> : null}</div>
  </>;
}

function EmergenciesAdmin({ data, setData, notify }) {
  const active = data.alerts.filter((alert) => alert.status === "Active").length;
  const acknowledged = data.alerts.filter((alert) => alert.status === "Acknowledged").length;
  const resolved = data.alerts.filter((alert) => alert.status === "Resolved").length;
  const updateStatus = (alert, status) => {
    setData((current) => ({ ...current, alerts: current.alerts.map((item) => item.id === alert.id ? { ...item, status } : item) }));
    notify(`Alert ${status.toLowerCase()}.`);
  };
  return <><PageTitle eyebrow="PATIENT SAFETY" title="Emergency alerts" subtitle="Review simulated SOS and fall-risk alerts. No external contact is notified." />
    <div className="emergency-stats"><Metric label="All alerts" value={data.alerts.length} note="Recorded in this session" icon="alert" tone="red" /><Metric label="Active" value={active} note="Requires attention" icon="clock" tone="gold" /><Metric label="Acknowledged" value={acknowledged} note="Care team responded" icon="check" tone="blue" /><Metric label="Resolved" value={resolved} note="Closed alerts" icon="shield" tone="green" /></div>
    <div className="admin-record-list">{data.alerts.map((alert) => {
      const patient = data.patients.find((item) => item.id === alert.patientId);
      return <article className={`admin-record-card emergency-record emergency-record--${alert.status.toLowerCase()}`} key={alert.id}><div className="emergency-record-top"><span className="record-icon record-icon--red"><Icon name="alert" /></span><div><p className="eyebrow">{alert.type}</p><h2>{patient?.name || "Patient record unavailable"}</h2><small>{patient?.id || alert.patientId} · {fmtDate(alert.date)} at {fmtTime(alert.time)}</small></div><StatusBadge tone={alert.status === "Resolved" ? "success" : alert.status === "Active" ? "warning" : "teal"}>{alert.status}</StatusBadge></div><div className="mock-location"><Icon name="location" size={16} /><div><span>Mock location · not live GPS</span><strong>{alert.location}</strong></div></div><div className="emergency-record-bottom"><span>Contact · {patient?.emergencyContacts?.find((contact) => contact.primary)?.name || patient?.emergencyContacts?.[0]?.name || "No contact listed"} {patient?.emergencyContacts?.[0]?.phone ? `· ${patient.emergencyContacts[0].phone}` : ""}</span><div className="record-action-group">{alert.status === "Active" ? <ActionButton size="small" variant="outline" onClick={() => updateStatus(alert, "Acknowledged")}>Acknowledge</ActionButton> : null}{alert.status !== "Resolved" ? <ActionButton size="small" onClick={() => updateStatus(alert, "Resolved")}>Mark resolved</ActionButton> : null}</div></div></article>;
    })}{data.alerts.length === 0 ? <EmptyState icon="shield" title="No emergency alerts" detail="Manual patient safety alerts will be listed here." /> : null}</div>
  </>;
}

function ReportsAdmin({ data }) {
  const [period, setPeriod] = useState("All time");
  const registrationRows = data.patients.map((patient) => ({ patient: patient.name, patientId: patient.id, condition: patient.conditions.join("; "), bloodGroup: patient.bloodGroup, doctor: data.doctors.find((doctor) => doctor.id === patient.doctorId)?.name || "Unassigned" }));
  const campRegistrations = data.camps.reduce((sum, camp) => sum + camp.registeredPatientIds.length, 0);
  const doseSlots = data.medicines.flatMap((medicine) => Object.values(medicine.todayStatus || {}));
  const takenDoses = doseSlots.filter((status) => status === "Taken").length;
  const adherence = doseSlots.length ? Math.round((takenDoses / doseSlots.length) * 100) : 0;
  const resolved = data.alerts.filter((alert) => alert.status === "Resolved").length;
  const exportReport = () => downloadCsv("medielixir-patient-report.csv", registrationRows, [{ key: "patient", label: "Patient" }, { key: "patientId", label: "Patient ID" }, { key: "condition", label: "Conditions" }, { key: "bloodGroup", label: "Blood group" }, { key: "doctor", label: "Assigned doctor" }]);
  return <><PageTitle eyebrow="CARE INSIGHTS" title="Reports" subtitle="A simple snapshot of patient services and demo activity." action={<ActionButton icon="download" onClick={exportReport}>Download CSV</ActionButton>} />
    <div className="report-toolbar"><span>Reporting period</span><div className="segmented-control">{["This month", "This quarter", "All time"].map((value) => <button key={value} aria-pressed={period === value} onClick={() => setPeriod(value)}>{value}</button>)}</div><small>Summary values reflect the current in-memory sample records.</small></div>
    <div className="report-metrics"><Metric label="Patients" value={data.patients.length} note="Current sample records" icon="users" /><Metric label="Camp registrations" value={campRegistrations} note="Across all listed camps" icon="camp" tone="gold" /><Metric label="Medicine adherence" value={`${adherence}%`} note={`${takenDoses} of ${doseSlots.length} doses marked taken`} icon="check" tone="green" /><Metric label="Resolved alerts" value={`${resolved}/${data.alerts.length}`} note="Emergency alert records" icon="shield" tone="blue" /></div>
    <section className="report-grid"><div className="admin-panel report-panel"><div className="panel-heading"><div><p className="eyebrow">CAMP PARTICIPATION</p><h2>Registrations by camp</h2></div></div><div className="bar-chart">{data.camps.map((camp) => { const count = camp.registeredPatientIds.length; const max = Math.max(...data.camps.map((item) => item.registeredPatientIds.length), 1); return <div className="bar-row" key={camp.id}><span>{camp.name}</span><div className="bar-track"><i style={{ width: `${(count / max) * 100}%` }} /></div><strong>{count}</strong></div>; })}</div></div><div className="admin-panel report-panel"><div className="panel-heading"><div><p className="eyebrow">MEDICINE ACTIVITY</p><h2>Today’s dose log</h2></div></div><div className="adherence-ring" style={{ "--progress": `${adherence}%` }}><div><strong>{adherence}%</strong><span>marked taken</span></div></div><p className="report-disclaimer">Dose status is entered manually in the patient app; it is not clinically verified.</p></div></section>
    <p className="prototype-note"><Icon name="info" size={15} />This CSV contains demonstration sample data. Treat it as non-clinical and non-production information.</p>
  </>;
}

function SettingsAdmin({ data, setData, notify }) {
  const [draft, setDraft] = useState({ ...data.settings });
  const save = (event) => {
    event.preventDefault();
    setData((current) => ({ ...current, settings: { ...draft } }));
    notify("Business settings updated for this session.");
  };
  return <><PageTitle eyebrow="WORKSPACE PREFERENCES" title="Settings" subtitle="Update business details and demonstration notification preferences." />
    <section className="admin-panel settings-panel"><div className="panel-heading"><div><p className="eyebrow">ORGANIZATION</p><h2>Business details</h2></div><span className="record-icon"><Icon name="settings" /></span></div><form className="form-stack" onSubmit={save}><div className="form-grid"><Field label="Business name" value={draft.businessName} onChange={(value) => setDraft({ ...draft, businessName: value })} required /><Field label="Business email" type="email" value={draft.email} onChange={(value) => setDraft({ ...draft, email: value })} required /><Field label="Contact number" type="tel" value={draft.phone} onChange={(value) => setDraft({ ...draft, phone: value })} required /><Field label="Business address" value={draft.address} onChange={(value) => setDraft({ ...draft, address: value })} required /><Field label="Admin profile" value={draft.adminName} onChange={(value) => setDraft({ ...draft, adminName: value })} /><Field label="Demo password" type="password" value={draft.demoPassword} onChange={(value) => setDraft({ ...draft, demoPassword: value })} hint="Changing this field changes the session setting only; demo sign-in remains fixed." /></div><div className="form-section-title"><div><h3>Notification preferences</h3><p>These are visual preferences only.</p></div></div><label className="check-field"><input type="checkbox" checked={Boolean(draft.medicineAlerts)} onChange={(event) => setDraft({ ...draft, medicineAlerts: event.target.checked })} /><span>Medicine alerts</span></label><label className="check-field"><input type="checkbox" checked={Boolean(draft.campUpdates)} onChange={(event) => setDraft({ ...draft, campUpdates: event.target.checked })} /><span>Medical camp updates</span></label><label className="check-field"><input type="checkbox" checked={Boolean(draft.emergencyAlerts)} onChange={(event) => setDraft({ ...draft, emergencyAlerts: event.target.checked })} /><span>Emergency alerts</span></label><div className="settings-save"><ActionButton type="submit">Save settings</ActionButton></div></form></section>
    <section className="settings-limits"><span className="record-icon record-icon--blue"><Icon name="shield" /></span><div><h2>Prototype limitations</h2><p>Changes stay in the current browser session. This workspace has no real authentication, secure storage, background notifications, live GPS, or automatic fall detection.</p></div></section>
  </>;
}

export { AdminScreens };