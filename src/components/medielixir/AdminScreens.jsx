import { useEffect, useMemo, useState } from "react";
import { downloadCsv } from "@/lib/medielixir-utils.js";
import {
  ActionButton,
  Avatar,
  ConfirmModal,
  EmptyState,
  Field,
  Icon,
  IconButton,
  Modal,
  PageTitle,
  SelectField,
  StatusBadge,
  TextAreaField,
} from "./Primitives.jsx";

const today = () => new Date().toISOString().slice(0, 10);
const categories = [
  "Medicine Reminder",
  "Medical Camp",
  "Doctor Announcement",
  "Health Update",
  "Emergency Alert",
  "General Announcement",
];
const splitItems = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const fmtDate = (value) =>
  value
    ? new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const fmtTime = (value) => {
  if (!value) return "—";
  const [hours = 0, minutes = 0] = value.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
};

const makeId = (prefix) => `${prefix}-${Date.now()}`;

function Metric({ label, value, note, icon, tone = "teal" }) {
  return (
    <article className={`metric-card metric-card--${tone}`}>
      <span className="metric-icon">
        <Icon name={icon} size={19} />
      </span>
      <div>
        <span className="metric-label">{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </article>
  );
}

function RecordActions({ onView, viewLabel = "View details", onEdit, onDelete }) {
  return (
    <div className="record-actions">
      {onView ? <IconButton label={viewLabel} icon="eye" onClick={onView} /> : null}
      <IconButton label="Edit record" icon="edit" onClick={onEdit} />
      <IconButton label="Delete record" icon="trash" onClick={onDelete} />
    </div>
  );
}

function SearchBar({ value, onChange, placeholder }) {
  return (
    <label className="admin-search">
      <Icon name="search" size={18} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value ? (
        <button
          type="button"
          className="search-clear"
          aria-label="Clear search"
          onClick={() => onChange("")}
        >
          Clear
        </button>
      ) : (
        <span>Search</span>
      )}
    </label>
  );
}

function AdminDashboard({ data, go }) {
  const upcoming = data.camps
    .filter((camp) => camp.status !== "Completed" && camp.date >= today())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  const activeAlerts = data.alerts.filter((alert) => alert.status !== "Resolved");
  const activeMeds = data.medicines.filter((medicine) => medicine.active).length;
  const activePatientCount = data.patients.filter(
    (patient) =>
      patient.healthStatus === "Stable" ||
      data.medicines.some((med) => med.patientId === patient.id && med.active),
  ).length;
  const latestPatients = [...data.patients].slice(-4).reverse();
  const recentNotifications = data.notifications.slice(0, 3);

  const doseStatuses = data.medicines.flatMap((med) => Object.values(med.todayStatus || {}));
  const takenCount = doseStatuses.filter((s) => s === "Taken").length;
  const upcomingCount = doseStatuses.filter((s) => s === "Upcoming").length;
  const missedCount = doseStatuses.filter((s) => s === "Missed" || s === "Skipped").length;
  const totalDoses = Math.max(doseStatuses.length, 1);

  return (
    <>
      <PageTitle
        eyebrow="CARE OPERATIONS"
        title="Good morning, team"
        subtitle="A quick view of your patients and today’s care activity."
        action={
          <span className="live-indicator">
            <i /> Demo session
          </span>
        }
      />
      <section className="metrics-grid">
        <Metric
          label="Total patients"
          value={data.patients.length}
          note="Registered in demo"
          icon="users"
        />
        <Metric
          label="Active patients"
          value={activePatientCount}
          note="Active care plans"
          icon="heart"
          tone="teal"
        />
        <Metric
          label="Total doctors"
          value={data.doctors.length}
          note="Assigned clinicians"
          icon="doctor"
          tone="blue"
        />
        <Metric
          label="Upcoming camps"
          value={upcoming.length}
          note="Ready for registration"
          icon="camp"
          tone="gold"
        />
        <Metric
          label="Active reminders"
          value={activeMeds}
          note="Medicine schedules"
          icon="pill"
          tone="green"
        />
        <Metric
          label="Emergency alerts"
          value={activeAlerts.length}
          note={`${data.alerts.length} total recorded`}
          icon="alert"
          tone="red"
        />
      </section>

      <section className="admin-dashboard-grid">
        <div className="admin-panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">PATIENT CARE</p>
              <h2>Recent registrations</h2>
            </div>
            <button type="button" className="text-link" onClick={() => go("patients")}>
              View all <Icon name="arrow" size={14} />
            </button>
          </div>
          <div className="compact-record-list">
            {latestPatients.map((patient) => (
              <div className="compact-record" key={patient.id}>
                <Avatar name={patient.name} size="small" />
                <div>
                  <strong>{patient.name}</strong>
                  <small>
                    {patient.id} · {patient.age} yrs
                  </small>
                </div>
                <StatusBadge tone={patient.healthStatus === "Stable" ? "success" : "warning"}>
                  {patient.healthStatus}
                </StatusBadge>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">COMMUNITY CARE</p>
              <h2>Upcoming medical camps</h2>
            </div>
            <button type="button" className="text-link" onClick={() => go("camps")}>
              Manage <Icon name="arrow" size={14} />
            </button>
          </div>
          <div className="compact-record-list">
            {upcoming.map((camp) => (
              <div className="compact-record" key={camp.id}>
                <span className="record-icon record-icon--gold">
                  <Icon name="calendar" />
                </span>
                <div>
                  <strong>{camp.name}</strong>
                  <small>
                    {fmtDate(camp.date)} · {camp.venue}
                  </small>
                </div>
                <span className="record-end-label">
                  {camp.registeredPatientIds.length} joined
                </span>
              </div>
            ))}
            {upcoming.length === 0 ? (
              <EmptyState
                icon="camp"
                title="No upcoming camps"
                detail="Create a camp to share it with patients."
              />
            ) : null}
          </div>
        </div>

        <div className="admin-panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">MEDICATION OVERVIEW</p>
              <h2>Today’s dose log</h2>
            </div>
            <button type="button" className="text-link" onClick={() => go("medicines")}>
              Manage <Icon name="arrow" size={14} />
            </button>
          </div>
          <div className="bar-chart">
            <div className="bar-row">
              <span>Taken</span>
              <div className="bar-track">
                <i style={{ width: `${(takenCount / totalDoses) * 100}%` }} />
              </div>
              <strong>{takenCount}</strong>
            </div>
            <div className="bar-row">
              <span>Upcoming</span>
              <div className="bar-track bar-track--blue">
                <i style={{ width: `${(upcomingCount / totalDoses) * 100}%` }} />
              </div>
              <strong>{upcomingCount}</strong>
            </div>
            <div className="bar-row">
              <span>Missed / Skipped</span>
              <div className="bar-track bar-track--warn">
                <i style={{ width: `${(missedCount / totalDoses) * 100}%` }} />
              </div>
              <strong>{missedCount}</strong>
            </div>
          </div>
        </div>

        <div className="admin-panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">SAFETY</p>
              <h2>Recent emergency alerts</h2>
            </div>
            <button type="button" className="text-link" onClick={() => go("emergencies")}>
              Review <Icon name="arrow" size={14} />
            </button>
          </div>
          <div className="compact-record-list">
            {activeAlerts.slice(0, 3).map((alert) => {
              const patient = data.patients.find((record) => record.id === alert.patientId);
              return (
                <div className="compact-record" key={alert.id}>
                  <span className="record-icon record-icon--red">
                    <Icon name="alert" />
                  </span>
                  <div>
                    <strong>{patient?.name || "Patient record"}</strong>
                    <small>
                      {alert.type} · {fmtTime(alert.time)}
                    </small>
                  </div>
                  <StatusBadge tone={alert.status === "Active" ? "warning" : "teal"}>
                    {alert.status}
                  </StatusBadge>
                </div>
              );
            })}
            {activeAlerts.length === 0 ? (
              <EmptyState icon="shield" title="All clear" detail="There are no open alerts." />
            ) : null}
          </div>
        </div>

        <div className="admin-panel dashboard-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">COMMUNICATIONS</p>
              <h2>Recent notifications</h2>
            </div>
            <button type="button" className="text-link" onClick={() => go("notifications")}>
              Compose <Icon name="arrow" size={14} />
            </button>
          </div>
          <div className="compact-record-list">
            {recentNotifications.map((notice) => {
              const patient = data.patients.find((item) => item.id === notice.patientId);
              return (
                <div className="compact-record" key={notice.id}>
                  <span className="record-icon">
                    <Icon name="bell" size={16} />
                  </span>
                  <div>
                    <strong>{notice.title}</strong>
                    <small>
                      {patient?.name || "Patient"} · {fmtDate(notice.date)}
                    </small>
                  </div>
                  <StatusBadge tone={notice.read ? "neutral" : "teal"}>
                    {notice.read ? "Read" : "Unread"}
                  </StatusBadge>
                </div>
              );
            })}
            {recentNotifications.length === 0 ? (
              <EmptyState icon="bell" title="No updates sent" detail="Compose a patient update." />
            ) : null}
          </div>
        </div>

        <div className="admin-panel dashboard-panel quick-actions-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">QUICK ACTIONS</p>
              <h2>Make a change</h2>
            </div>
          </div>
          <div className="admin-quick-actions">
            {[
              { label: "Add new patient", section: "patients", intent: { create: true }, icon: "plus" },
              { label: "Add doctor", section: "doctors", intent: { create: true }, icon: "doctor" },
              { label: "Schedule medical camp", section: "camps", intent: { create: true }, icon: "calendar" },
              { label: "Send medicine reminder", section: "medicines", intent: null, icon: "pill" },
              { label: "Send notification", section: "notifications", intent: null, icon: "send" },
            ].map((action) => (
              <button
                type="button"
                key={action.label}
                className="quick-action-tile"
                onClick={() => go(action.section, action.intent)}
              >
                <span>
                  <Icon name={action.icon} size={18} />
                </span>
                <strong>{action.label}</strong>
                <Icon name="arrow" size={14} className="quick-arrow" />
              </button>
            ))}
          </div>
        </div>
      </section>
      <p className="prototype-note">
        <Icon name="info" size={15} />
        This is a demonstration workspace. Patient records are sample data and are not saved after refresh.
      </p>
    </>
  );
}

function PatientDetailModal({ patient, data, setData, notify, onClose, onEdit }) {
  const [tab, setTab] = useState("Personal");
  useEffect(() => {
    if (patient) setTab("Personal");
  }, [patient?.id]);

  if (!patient) return null;
  const doctor = data.doctors.find((item) => item.id === patient.doctorId);
  const medicines = data.medicines.filter((item) => item.patientId === patient.id);
  const contacts = patient.emergencyContacts || [];

  const reassignDoctor = (doctorId) => {
    setData((current) => ({
      ...current,
      patients: current.patients.map((item) =>
        item.id === patient.id ? { ...item, doctorId } : item,
      ),
    }));
    notify(`Assigned doctor updated for ${patient.name}.`);
  };

  return (
    <Modal
      open={Boolean(patient)}
      title={patient.name}
      onClose={onClose}
      footer={
        <>
          <ActionButton variant="outline" onClick={onClose}>
            Close
          </ActionButton>
          {onEdit ? (
            <ActionButton
              onClick={() => {
                onClose();
                onEdit(patient);
              }}
            >
              Edit patient
            </ActionButton>
          ) : null}
        </>
      }
    >
      <div className="detail-stack">
        <div className="profile-card-top">
          <Avatar name={patient.name} size="large" />
          <div>
            <h2>{patient.name}</h2>
            <p>
              Patient ID · {patient.id} · {patient.bloodGroup}
            </p>
          </div>
          <StatusBadge tone={patient.healthStatus === "Stable" ? "success" : "warning"}>
            {patient.healthStatus}
          </StatusBadge>
        </div>

        <div className="filter-scroll" role="tablist" aria-label="Patient record sections">
          {["Personal", "Health", "Doctor", "Medicines", "Contacts"].map((item) => (
            <button
              type="button"
              key={item}
              role="tab"
              aria-selected={tab === item}
              className={`filter-chip ${tab === item ? "is-active" : ""}`}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {tab === "Personal" ? (
          <div className="detail-grid">
            <div>
              <span>Date of birth</span>
              <strong>{fmtDate(patient.dob)}</strong>
            </div>
            <div>
              <span>Age & gender</span>
              <strong>
                {patient.age} yrs · {patient.gender}
              </strong>
            </div>
            <div>
              <span>Mobile</span>
              <strong>{patient.phone}</strong>
            </div>
            <div>
              <span>Email</span>
              <strong>{patient.email || "—"}</strong>
            </div>
            <div>
              <span>Blood group</span>
              <strong>{patient.bloodGroup || "—"}</strong>
            </div>
            <div>
              <span>Address</span>
              <strong>{patient.address || "—"}</strong>
            </div>
          </div>
        ) : null}

        {tab === "Health" ? (
          <div className="health-list">
            <div>
              <h3>Medical conditions</h3>
              <div className="tag-list">
                {patient.conditions.length ? (
                  patient.conditions.map((c) => (
                    <span className="soft-tag" key={c}>
                      {c}
                    </span>
                  ))
                ) : (
                  <span className="muted-inline">None listed</span>
                )}
              </div>
            </div>
            <div>
              <h3>Allergies</h3>
              <div className="tag-list">
                {patient.allergies.length ? (
                  patient.allergies.map((a) => (
                    <span className="soft-tag soft-tag--warm" key={a}>
                      {a}
                    </span>
                  ))
                ) : (
                  <span className="muted-inline">None recorded</span>
                )}
              </div>
            </div>
            <div>
              <h3>Medical history</h3>
              {patient.history.length ? (
                patient.history.map((h) => (
                  <p className="history-note" key={h}>
                    <span />
                    {h}
                  </p>
                ))
              ) : (
                <span className="muted-inline">None recorded</span>
              )}
            </div>
            {patient.notes ? (
              <div>
                <h3>Health notes</h3>
                <p className="important-note">{patient.notes}</p>
              </div>
            ) : null}
          </div>
        ) : null}

        {tab === "Doctor" ? (
          <div className="detail-stack">
            <SelectField
              label="Assigned treating doctor"
              value={patient.doctorId}
              onChange={reassignDoctor}
              options={data.doctors.map((doc) => ({
                value: doc.id,
                label: `${doc.name} (${doc.specialty})`,
              }))}
            />
            {doctor ? (
              <div className="detail-grid">
                <div>
                  <span>Qualification</span>
                  <strong>{doctor.qualification}</strong>
                </div>
                <div>
                  <span>Clinic</span>
                  <strong>{doctor.clinic}</strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>{doctor.phone}</strong>
                </div>
                <div>
                  <span>Availability</span>
                  <strong>{doctor.availability}</strong>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {tab === "Medicines" ? (
          medicines.length ? (
            <div className="compact-record-list">
              {medicines.map((med) => (
                <div className="compact-record" key={med.id}>
                  <span className="record-icon">
                    <Icon name="pill" size={16} />
                  </span>
                  <div>
                    <strong>
                      {med.name} · {med.dosage}
                    </strong>
                    <small>
                      {med.frequency} · {med.schedule.map(fmtTime).join(", ")}
                    </small>
                  </div>
                  <StatusBadge tone={med.active ? "success" : "neutral"}>
                    {med.active ? "Active" : "Paused"}
                  </StatusBadge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="pill"
              title="No medicines assigned"
              detail="Use the Medicines section to assign a schedule."
            />
          )
        ) : null}

        {tab === "Contacts" ? (
          contacts.length ? (
            <div className="compact-record-list">
              {contacts.map((contact) => (
                <div className="compact-record" key={contact.id}>
                  <Avatar name={contact.name} size="small" tone="blue" />
                  <div>
                    <strong>{contact.name}</strong>
                    <small>
                      {contact.relationship} · {contact.phone}
                    </small>
                  </div>
                  {contact.primary ? <StatusBadge tone="teal">Primary</StatusBadge> : null}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="users"
              title="No emergency contacts"
              detail="Edit this patient record to add a primary contact."
            />
          )
        ) : null}
      </div>
    </Modal>
  );
}

function DoctorDetailModal({ doctor, data, setData, notify, onClose }) {
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const unassignedOrOther = data.patients.filter((p) => p.doctorId !== doctor?.id);

  useEffect(() => {
    setSelectedPatientId(unassignedOrOther[0]?.id || "");
  }, [doctor?.id]);

  if (!doctor) return null;
  const assignedPatients = data.patients.filter((p) => p.doctorId === doctor.id);

  const assignPatient = () => {
    if (!selectedPatientId) return;
    setData((current) => ({
      ...current,
      patients: current.patients.map((p) =>
        p.id === selectedPatientId ? { ...p, doctorId: doctor.id } : p,
      ),
    }));
    notify(`Assigned patient to ${doctor.name}.`);
    const nextCandidate = unassignedOrOther.find((p) => p.id !== selectedPatientId);
    setSelectedPatientId(nextCandidate?.id || "");
  };

  return (
    <Modal
      open={Boolean(doctor)}
      title={doctor.name}
      onClose={onClose}
      footer={<ActionButton onClick={onClose}>Close</ActionButton>}
    >
      <div className="detail-stack">
        <div className="doctor-profile-heading">
          <Avatar name={doctor.name} tone="navy" size="large" />
          <div>
            <p className="eyebrow">{doctor.specialty}</p>
            <h2>{doctor.name}</h2>
            <p>
              {doctor.qualification} · {doctor.experience}
            </p>
          </div>
        </div>
        <div className="detail-grid">
          <div>
            <span>Hospital / Clinic</span>
            <strong>{doctor.clinic}</strong>
          </div>
          <div>
            <span>Availability</span>
            <strong>{doctor.availability}</strong>
          </div>
          <div>
            <span>Phone</span>
            <strong>{doctor.phone}</strong>
          </div>
          <div>
            <span>Email</span>
            <strong>{doctor.email}</strong>
          </div>
        </div>
        <div>
          <p className="section-label">Assigned patients ({assignedPatients.length})</p>
          {assignedPatients.length ? (
            <div className="tag-list">
              {assignedPatients.map((p) => (
                <span className="soft-tag" key={p.id}>
                  {p.name} ({p.id})
                </span>
              ))}
            </div>
          ) : (
            <p className="muted-note">No patients currently assigned.</p>
          )}
        </div>
        {unassignedOrOther.length ? (
          <div className="inline-assign-box">
            <SelectField
              label="Assign a patient to this doctor"
              value={selectedPatientId}
              onChange={setSelectedPatientId}
              options={unassignedOrOther.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.id})`,
              }))}
            />
            <ActionButton size="small" onClick={assignPatient}>
              Assign patient
            </ActionButton>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}

function CampDetailModal({ camp, data, setData, notify, onClose }) {
  if (!camp) return null;
  const doctor = data.doctors.find((d) => d.id === camp.doctorId);

  const togglePatientRegistration = (patient) => {
    const isRegistered = camp.registeredPatientIds.includes(patient.id);
    setData((current) => ({
      ...current,
      camps: current.camps.map((item) => {
        if (item.id !== camp.id) return item;
        const nextIds = isRegistered
          ? item.registeredPatientIds.filter((id) => id !== patient.id)
          : [...new Set([...item.registeredPatientIds, patient.id])];
        return { ...item, registeredPatientIds: nextIds };
      }),
      notifications: isRegistered
        ? current.notifications
        : [
            {
              id: makeId("note"),
              patientId: patient.id,
              title: "Registered for medical camp",
              message: `Your care team added your registration for ${camp.name}.`,
              category: "Medical Camp",
              date: today(),
              time: new Date().toTimeString().slice(0, 5),
              read: false,
            },
            ...current.notifications,
          ],
    }));
    notify(
      isRegistered
        ? `Removed ${patient.name} from ${camp.name}.`
        : `Registered ${patient.name} for ${camp.name}.`,
    );
  };

  const toggleCampStatus = () => {
    const nextStatus = camp.status === "Completed" ? "Open" : "Completed";
    setData((current) => ({
      ...current,
      camps: current.camps.map((item) =>
        item.id === camp.id ? { ...item, status: nextStatus } : item,
      ),
    }));
    notify(`Camp status updated to ${nextStatus}.`);
  };

  return (
    <Modal
      open={Boolean(camp)}
      title={camp.name}
      onClose={onClose}
      footer={
        <>
          <ActionButton variant="outline" onClick={toggleCampStatus}>
            Mark as {camp.status === "Completed" ? "Open" : "Completed"}
          </ActionButton>
          <ActionButton onClick={onClose}>Done</ActionButton>
        </>
      }
    >
      <div className="detail-stack">
        <div className="record-title-line">
          <StatusBadge tone="teal">{camp.category}</StatusBadge>
          <StatusBadge tone={camp.status === "Completed" ? "neutral" : "success"}>
            {camp.status}
          </StatusBadge>
        </div>
        <p>{camp.description}</p>
        <div className="detail-grid">
          <div>
            <span>Date</span>
            <strong>{fmtDate(camp.date)}</strong>
          </div>
          <div>
            <span>Time</span>
            <strong>
              {fmtTime(camp.startTime)} – {fmtTime(camp.endTime)}
            </strong>
          </div>
          <div>
            <span>Venue</span>
            <strong>{camp.venue}</strong>
          </div>
          <div>
            <span>Address</span>
            <strong>{camp.address}</strong>
          </div>
          <div>
            <span>Assigned doctor</span>
            <strong>{doctor?.name || "Care team"}</strong>
          </div>
        </div>
        <div>
          <p className="section-label">Available services</p>
          <div className="tag-list">
            {camp.services.map((s) => (
              <span className="soft-tag" key={s}>
                {s}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="section-label">
            Manage patient registrations ({camp.registeredPatientIds.length})
          </p>
          <div className="camp-registration-list">
            {data.patients.map((patient) => {
              const checked = camp.registeredPatientIds.includes(patient.id);
              return (
                <label className="check-field" key={patient.id}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePatientRegistration(patient)}
                  />
                  <span>
                    {patient.name} <small>({patient.id})</small>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}

function AlertDetailModal({ alert, data, setData, notify, onClose, onInspectPatient }) {
  if (!alert) return null;
  const patient = data.patients.find((p) => p.id === alert.patientId);
  const primaryContact =
    patient?.emergencyContacts?.find((c) => c.primary) || patient?.emergencyContacts?.[0];

  const updateStatus = (status) => {
    setData((current) => ({
      ...current,
      alerts: current.alerts.map((item) =>
        item.id === alert.id ? { ...item, status } : item,
      ),
    }));
    notify(`Alert ${status.toLowerCase()}.`);
  };

  return (
    <Modal
      open={Boolean(alert)}
      title={`${alert.type} · Details`}
      onClose={onClose}
      footer={
        <>
          {alert.status === "Active" ? (
            <ActionButton variant="outline" onClick={() => updateStatus("Acknowledged")}>
              Acknowledge alert
            </ActionButton>
          ) : null}
          {alert.status !== "Resolved" ? (
            <ActionButton onClick={() => updateStatus("Resolved")}>
              Mark as resolved
            </ActionButton>
          ) : null}
          <ActionButton variant="quiet" onClick={onClose}>
            Close
          </ActionButton>
        </>
      }
    >
      <div className="detail-stack">
        <div className="record-title-line">
          <StatusBadge
            tone={
              alert.status === "Resolved"
                ? "success"
                : alert.status === "Active"
                  ? "warning"
                  : "teal"
            }
          >
            {alert.status}
          </StatusBadge>
          {patient ? (
            <button
              type="button"
              className="text-link"
              onClick={() => {
                onClose();
                onInspectPatient(patient);
              }}
            >
              View patient profile <Icon name="arrow" size={14} />
            </button>
          ) : null}
        </div>

        <div className="detail-grid">
          <div>
            <span>Patient</span>
            <strong>{patient?.name || alert.patientId}</strong>
          </div>
          <div>
            <span>Date & time</span>
            <strong>
              {fmtDate(alert.date)} · {fmtTime(alert.time)}
            </strong>
          </div>
          <div>
            <span>Primary contact</span>
            <strong>
              {primaryContact
                ? `${primaryContact.name} (${primaryContact.phone})`
                : "Not listed"}
            </strong>
          </div>
          <div>
            <span>Alert type</span>
            <strong>{alert.type}</strong>
          </div>
        </div>

        <div className="simulated-map-card" role="region" aria-label="Simulated Mumbai location display">
          <div className="simulated-map-grid">
            <span className="map-ring map-ring--outer" />
            <span className="map-ring map-ring--inner" />
            <span className="map-pin">
              <Icon name="location" size={22} />
            </span>
          </div>
          <div className="simulated-map-caption">
            <p className="eyebrow">SIMULATED LOCATION DISPLAY · NOT LIVE GPS</p>
            <strong>{alert.location}</strong>
            <small>Interactive map placeholder for Mumbai demonstration only.</small>
          </div>
        </div>

        {primaryContact ? (
          <a
            className="action-button action-button--outline action-button--small"
            href={`tel:${primaryContact.phone.replace(/[^+\d]/g, "")}`}
          >
            <Icon name="call" size={15} />
            Call {primaryContact.name}
          </a>
        ) : null}
      </div>
    </Modal>
  );
}

function AdminScreens({ section, sectionIntent, data, setData, notify, go }) {
  const [query, setQuery] = useState("");
  const [patientStatusFilter, setPatientStatusFilter] = useState("All");
  const [campFilter, setCampFilter] = useState("All");
  const [medicineFilter, setMedicineFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [draft, setDraft] = useState({});
  const [formError, setFormError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [viewingPatientId, setViewingPatientId] = useState(null);
  const [viewingDoctorId, setViewingDoctorId] = useState(null);
  const [viewingCampId, setViewingCampId] = useState(null);

  useEffect(() => {
    setQuery("");
  }, [section]);

  const openForm = (kind, record = null) => {
    setFormError("");
    setEditingRecord(record);
    const values = record || {};
    if (kind === "patient") {
      setDraft({
        id: values.id || `MED-${26000 + data.patients.length + 1}`,
        name: values.name || "",
        dob: values.dob || "",
        age: values.age || "",
        gender: values.gender || "Female",
        phone: values.phone || "",
        email: values.email || "",
        address: values.address || "",
        bloodGroup: values.bloodGroup || "O+",
        conditions: (values.conditions || []).join(", "),
        allergies: (values.allergies || []).join(", "),
        history: (values.history || []).join(", "),
        notes: values.notes || "",
        doctorId: values.doctorId || data.doctors[0]?.id || "",
        healthStatus: values.healthStatus || "Stable",
        emergencyName: values.emergencyContacts?.[0]?.name || "",
        emergencyRelationship: values.emergencyContacts?.[0]?.relationship || "",
        emergencyPhone: values.emergencyContacts?.[0]?.phone || "",
      });
    }
    if (kind === "doctor") {
      setDraft({
        name: values.name || "",
        specialty: values.specialty || "General Medicine",
        qualification: values.qualification || "",
        phone: values.phone || "",
        email: values.email || "",
        clinic: values.clinic || "",
        experience: values.experience || "",
        availability: values.availability || "",
      });
    }
    if (kind === "camp") {
      setDraft({
        name: values.name || "",
        category: values.category || "General Health",
        description: values.description || "",
        date: values.date || today(),
        startTime: values.startTime || "09:00",
        endTime: values.endTime || "13:00",
        venue: values.venue || "",
        address: values.address || "",
        services: (values.services || []).join(", "),
        doctorId: values.doctorId || data.doctors[0]?.id || "",
        status: values.status || "Open",
      });
    }
    if (kind === "medicine") {
      setDraft({
        patientId: values.patientId || data.patients[0]?.id || "",
        name: values.name || "",
        dosage: values.dosage || "",
        frequency: values.frequency || "Once daily",
        schedule: (values.schedule || ["08:00"]).join(", "),
        startDate: values.startDate || today(),
        endDate: values.endDate || "",
        instructions: values.instructions || "",
        doctorId: values.doctorId || data.doctors[0]?.id || "",
        active: values.active ?? true,
      });
    }
    setShowForm(true);
  };

  useEffect(() => {
    if (!sectionIntent?.create) return;
    if (section === "patients") openForm("patient");
    if (section === "doctors") openForm("doctor");
    if (section === "camps") openForm("camp");
  }, [sectionIntent?.stamp]);

  const saveRecord = (event) => {
    event.preventDefault();
    setFormError("");
    const kind =
      section === "patients"
        ? "patient"
        : section === "doctors"
          ? "doctor"
          : section === "camps"
            ? "camp"
            : "medicine";
    const id = editingRecord?.id || makeId(kind);
    let record = { ...draft, id };

    if (kind === "patient") {
      const cleanId = draft.id.trim() || id;
      const duplicateId = data.patients.some(
        (p) => p.id.toLowerCase() === cleanId.toLowerCase() && p.id !== editingRecord?.id,
      );
      if (duplicateId) {
        setFormError(`Patient ID "${cleanId}" is already in use.`);
        return;
      }
      if (!draft.name.trim() || !draft.phone.trim() || Number(draft.age) <= 0) {
        setFormError("Please enter a valid patient name, mobile number, and age.");
        return;
      }
      const savedContacts = editingRecord?.emergencyContacts || [];
      const emergencyContacts = draft.emergencyName.trim()
        ? [
            {
              ...(savedContacts[0] || {}),
              id: savedContacts[0]?.id || makeId("contact"),
              name: draft.emergencyName.trim(),
              relationship: draft.emergencyRelationship.trim() || "Family",
              phone: draft.emergencyPhone.trim(),
              primary: true,
            },
            ...savedContacts.slice(1).map((contact) => ({ ...contact, primary: false })),
          ]
        : savedContacts;
      record = {
        ...record,
        id: cleanId,
        name: draft.name.trim(),
        phone: draft.phone.trim(),
        age: Number(draft.age),
        conditions: splitItems(draft.conditions),
        allergies: splitItems(draft.allergies),
        history: splitItems(draft.history),
        emergencyContacts,
      };
    }

    if (kind === "doctor") {
      if (!draft.name.trim() || !draft.specialty.trim() || !draft.phone.trim()) {
        setFormError("Please fill in doctor name, specialty, and mobile number.");
        return;
      }
      record = { ...record, name: draft.name.trim() };
    }

    if (kind === "camp") {
      if (!draft.name.trim() || !draft.date || !draft.venue.trim() || !draft.address.trim()) {
        setFormError("Please enter camp name, date, venue, and address.");
        return;
      }
      record = {
        ...record,
        name: draft.name.trim(),
        services: splitItems(draft.services),
        registeredPatientIds: editingRecord?.registeredPatientIds || [],
      };
    }

    if (kind === "medicine") {
      const schedule = splitItems(draft.schedule);
      if (!draft.name.trim() || !draft.dosage.trim() || schedule.length === 0) {
        setFormError("Please enter medicine name, dosage, and at least one schedule time (e.g. 08:00).");
        return;
      }
      const todayStatus = Object.fromEntries(
        schedule.map((time) => [time, editingRecord?.todayStatus?.[time] || "Upcoming"]),
      );
      record = {
        ...record,
        name: draft.name.trim(),
        dosage: draft.dosage.trim(),
        schedule,
        todayStatus,
        active: Boolean(draft.active),
      };
    }

    const key =
      kind === "patient"
        ? "patients"
        : kind === "doctor"
          ? "doctors"
          : kind === "camp"
            ? "camps"
            : "medicines";
    setData((current) => ({
      ...current,
      [key]: editingRecord
        ? current[key].map((item) => (item.id === editingRecord.id ? record : item))
        : [record, ...current[key]],
    }));
    notify(
      `${kind === "patient" ? "Patient" : kind === "doctor" ? "Doctor" : kind === "camp" ? "Medical camp" : "Medicine"} ${
        editingRecord ? "updated" : "added"
      }.`,
    );
    setShowForm(false);
    setEditingRecord(null);
  };

  const performDelete = () => {
    if (!confirmDelete) return;
    const { kind, record } = confirmDelete;
    setData((current) => {
      if (kind === "patient") {
        return {
          ...current,
          patients: current.patients.filter((item) => item.id !== record.id),
          medicines: current.medicines.filter((item) => item.patientId !== record.id),
          notifications: current.notifications.filter((item) => item.patientId !== record.id),
          alerts: current.alerts.filter((item) => item.patientId !== record.id),
          camps: current.camps.map((camp) => ({
            ...camp,
            registeredPatientIds: camp.registeredPatientIds.filter((id) => id !== record.id),
          })),
        };
      }
      const key = kind === "doctor" ? "doctors" : kind === "camp" ? "camps" : "medicines";
      return {
        ...current,
        [key]: current[key].filter((item) => item.id !== record.id),
      };
    });
    notify(`${kind[0].toUpperCase()}${kind.slice(1)} removed.`);
    setConfirmDelete(null);
  };

  const toggleMedicineActive = (medicine) => {
    setData((current) => ({
      ...current,
      medicines: current.medicines.map((item) =>
        item.id === medicine.id ? { ...item, active: !item.active } : item,
      ),
    }));
    notify(`${medicine.name} reminder ${medicine.active ? "paused" : "activated"}.`);
  };

  const visible = (items, values) =>
    items.filter((item) => values(item).toLowerCase().includes(query.toLowerCase()));

  const filteredPatients = useMemo(
    () =>
      visible(data.patients, (item) => `${item.name} ${item.id} ${item.phone} ${item.email}`).filter(
        (item) => patientStatusFilter === "All" || item.healthStatus === patientStatusFilter,
      ),
    [data.patients, query, patientStatusFilter],
  );

  const filteredDoctors = useMemo(
    () => visible(data.doctors, (item) => `${item.name} ${item.specialty} ${item.clinic}`),
    [data.doctors, query],
  );

  const filteredCamps = useMemo(
    () =>
      visible(data.camps, (item) => `${item.name} ${item.category} ${item.venue}`).filter(
        (item) => campFilter === "All" || item.status === campFilter,
      ),
    [data.camps, query, campFilter],
  );

  const filteredMedicines = useMemo(
    () =>
      visible(
        data.medicines,
        (item) =>
          `${item.name} ${item.dosage} ${
            data.patients.find((patient) => patient.id === item.patientId)?.name || ""
          }`,
      ).filter((item) =>
        medicineFilter === "All"
          ? true
          : medicineFilter === "Active"
            ? item.active
            : !item.active,
      ),
    [data.medicines, data.patients, query, medicineFilter],
  );

  const viewingPatient = data.patients.find((p) => p.id === viewingPatientId) || null;
  const viewingDoctor = data.doctors.find((d) => d.id === viewingDoctorId) || null;
  const viewingCamp = data.camps.find((c) => c.id === viewingCampId) || null;
  const medicineAlertHistory = data.notifications.filter(
    (item) => item.category === "Medicine Reminder",
  );

  return (
    <>
      {section === "dashboard" ? <AdminDashboard data={data} go={go} /> : null}

      {section === "patients" ? (
        <>
          <PageTitle
            eyebrow="PATIENT DIRECTORY"
            title="Patients"
            subtitle="Manage care records, assigned doctors, and emergency details."
            action={
              <ActionButton icon="plus" onClick={() => openForm("patient")}>
                Add patient
              </ActionButton>
            }
          />
          <SearchBar value={query} onChange={setQuery} placeholder="Search name, ID, or phone" />
          <div className="filter-scroll" role="group" aria-label="Filter patients by status">
            {["All", "Stable", "Monitoring"].map((status) => (
              <button
                type="button"
                key={status}
                className={`filter-chip ${patientStatusFilter === status ? "is-active" : ""}`}
                onClick={() => setPatientStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
          <div className="admin-record-list">
            {filteredPatients.map((patient) => (
              <article className="admin-record-card" key={patient.id}>
                <div className="admin-record-main">
                  <Avatar name={patient.name} />
                  <div className="admin-record-copy">
                    <div className="record-title-line">
                      <h2>{patient.name}</h2>
                      <StatusBadge tone={patient.healthStatus === "Stable" ? "success" : "warning"}>
                        {patient.healthStatus}
                      </StatusBadge>
                    </div>
                    <p>
                      {patient.id} · {patient.age} yrs · {patient.gender} · {patient.bloodGroup}
                    </p>
                    <small>
                      {patient.phone} · {patient.address}
                    </small>
                    <div className="record-tag-line">
                      {patient.conditions.slice(0, 3).map((condition) => (
                        <span className="soft-tag" key={condition}>
                          {condition}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="admin-record-foot">
                  <span>
                    Doctor ·{" "}
                    {data.doctors.find((doctor) => doctor.id === patient.doctorId)?.name ||
                      "Unassigned"}
                  </span>
                  <RecordActions
                    onView={() => setViewingPatientId(patient.id)}
                    viewLabel={`View ${patient.name}`}
                    onEdit={() => openForm("patient", patient)}
                    onDelete={() => setConfirmDelete({ kind: "patient", record: patient })}
                  />
                </div>
              </article>
            ))}
            {filteredPatients.length === 0 ? (
              <EmptyState
                icon="users"
                title="No patients found"
                detail="Try a different search or filter, or add a new patient."
              />
            ) : null}
          </div>
          <PatientForm
            open={showForm}
            draft={draft}
            setDraft={setDraft}
            data={data}
            onClose={() => setShowForm(false)}
            onSubmit={saveRecord}
            editing={Boolean(editingRecord)}
            error={formError}
          />
        </>
      ) : null}

      {section === "doctors" ? (
        <>
          <PageTitle
            eyebrow="CLINICAL TEAM"
            title="Doctors"
            subtitle="Keep clinician details and patient assignments up to date."
            action={
              <ActionButton icon="plus" onClick={() => openForm("doctor")}>
                Add doctor
              </ActionButton>
            }
          />
          <SearchBar value={query} onChange={setQuery} placeholder="Search doctor or specialty" />
          <div className="doctor-grid">
            {filteredDoctors.map((doctor) => (
              <article className="admin-record-card doctor-admin-card" key={doctor.id}>
                <div className="doctor-admin-top">
                  <Avatar name={doctor.name} tone="navy" size="large" />
                  <RecordActions
                    onView={() => setViewingDoctorId(doctor.id)}
                    viewLabel={`View ${doctor.name}`}
                    onEdit={() => openForm("doctor", doctor)}
                    onDelete={() => setConfirmDelete({ kind: "doctor", record: doctor })}
                  />
                </div>
                <p className="eyebrow">{doctor.specialty}</p>
                <h2>{doctor.name}</h2>
                <p>
                  {doctor.qualification} · {doctor.experience}
                </p>
                <div className="doctor-admin-details">
                  <span>
                    <Icon name="location" size={15} />
                    {doctor.clinic}
                  </span>
                  <span>
                    <Icon name="clock" size={15} />
                    {doctor.availability}
                  </span>
                  <a href={`tel:${doctor.phone.replace(/[^+\d]/g, "")}`}>
                    <Icon name="call" size={15} />
                    {doctor.phone}
                  </a>
                  <a href={`mailto:${doctor.email}`}>
                    <Icon name="mail" size={15} />
                    {doctor.email}
                  </a>
                </div>
                <div className="doctor-assignment">
                  <strong>
                    {data.patients.filter((patient) => patient.doctorId === doctor.id).length}
                  </strong>
                  <span>assigned patients</span>
                  <button
                    type="button"
                    className="text-link doctor-assign-link"
                    onClick={() => setViewingDoctorId(doctor.id)}
                  >
                    Manage patients
                  </button>
                </div>
              </article>
            ))}
            {filteredDoctors.length === 0 ? (
              <EmptyState
                icon="doctor"
                title="No doctors found"
                detail="Try another search or add a doctor."
              />
            ) : null}
          </div>
          <DoctorForm
            open={showForm}
            draft={draft}
            setDraft={setDraft}
            onClose={() => setShowForm(false)}
            onSubmit={saveRecord}
            editing={Boolean(editingRecord)}
            error={formError}
          />
          <DoctorDetailModal
            doctor={viewingDoctor}
            data={data}
            setData={setData}
            notify={notify}
            onClose={() => setViewingDoctorId(null)}
          />
        </>
      ) : null}

      {section === "camps" ? (
        <>
          <PageTitle
            eyebrow="COMMUNITY PROGRAMS"
            title="Medical camps"
            subtitle="Schedule camps and manage patient registrations."
            action={
              <ActionButton icon="plus" onClick={() => openForm("camp")}>
                Schedule camp
              </ActionButton>
            }
          />
          <SearchBar value={query} onChange={setQuery} placeholder="Search camps, category, or venue" />
          <div className="filter-scroll" role="group" aria-label="Filter medical camps">
            {["All", "Open", "Completed"].map((status) => (
              <button
                type="button"
                key={status}
                className={`filter-chip ${campFilter === status ? "is-active" : ""}`}
                onClick={() => setCampFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
          <div className="admin-record-list">
            {filteredCamps.map((camp) => (
              <article className="admin-record-card camp-admin-card" key={camp.id}>
                <div className="camp-admin-heading">
                  <div>
                    <span className="camp-category">{camp.category}</span>
                    <h2>{camp.name}</h2>
                  </div>
                  <StatusBadge tone={camp.status === "Completed" ? "neutral" : "teal"}>
                    {camp.status}
                  </StatusBadge>
                </div>
                <p>{camp.description}</p>
                <div className="camp-admin-info">
                  <span>
                    <Icon name="calendar" size={15} />
                    {fmtDate(camp.date)}
                  </span>
                  <span>
                    <Icon name="clock" size={15} />
                    {fmtTime(camp.startTime)} – {fmtTime(camp.endTime)}
                  </span>
                  <span>
                    <Icon name="location" size={15} />
                    {camp.venue}, {camp.address}
                  </span>
                </div>
                <div className="record-tag-line">
                  {camp.services.map((service) => (
                    <span className="soft-tag" key={service}>
                      {service}
                    </span>
                  ))}
                </div>
                <div className="admin-record-foot">
                  <span>
                    {camp.registeredPatientIds.length} patient registrations ·{" "}
                    {data.doctors.find((doctor) => doctor.id === camp.doctorId)?.name || "Care team"}
                  </span>
                  <RecordActions
                    onView={() => setViewingCampId(camp.id)}
                    viewLabel={`Manage registrations for ${camp.name}`}
                    onEdit={() => openForm("camp", camp)}
                    onDelete={() => setConfirmDelete({ kind: "camp", record: camp })}
                  />
                </div>
              </article>
            ))}
            {filteredCamps.length === 0 ? (
              <EmptyState
                icon="camp"
                title="No camps found"
                detail="Try another search or schedule a new camp."
              />
            ) : null}
          </div>
          <CampForm
            open={showForm}
            draft={draft}
            setDraft={setDraft}
            data={data}
            onClose={() => setShowForm(false)}
            onSubmit={saveRecord}
            editing={Boolean(editingRecord)}
            error={formError}
          />
          <CampDetailModal
            camp={viewingCamp}
            data={data}
            setData={setData}
            notify={notify}
            onClose={() => setViewingCampId(null)}
          />
        </>
      ) : null}

      {section === "medicines" ? (
        <>
          <PageTitle
            eyebrow="TREATMENT PLANS"
            title="Medicines & reminders"
            subtitle="Assign schedules, update doses, and send an in-app medicine alert."
            action={
              <ActionButton icon="plus" onClick={() => openForm("medicine")}>
                Add medicine
              </ActionButton>
            }
          />
          <div className="medicine-admin-summary">
            <div>
              <strong>{data.medicines.filter((medicine) => medicine.active).length}</strong>
              <span>active schedules</span>
            </div>
            <div>
              <strong>{data.medicines.length}</strong>
              <span>medicine records</span>
            </div>
            <div>
              <strong>{medicineAlertHistory.length}</strong>
              <span>medicine alerts sent</span>
            </div>
          </div>
          <SearchBar value={query} onChange={setQuery} placeholder="Search medicine or patient" />
          <div className="filter-scroll" role="group" aria-label="Filter medicine status">
            {["All", "Active", "Inactive"].map((status) => (
              <button
                type="button"
                key={status}
                className={`filter-chip ${medicineFilter === status ? "is-active" : ""}`}
                onClick={() => setMedicineFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
          <div className="admin-record-list">
            {filteredMedicines.map((medicine) => {
              const patient = data.patients.find((item) => item.id === medicine.patientId);
              const doctor = data.doctors.find((item) => item.id === medicine.doctorId);
              return (
                <article className="admin-record-card medicine-admin-card" key={medicine.id}>
                  <div className="medicine-admin-heading">
                    <span className="medicine-symbol">
                      <Icon name="pill" />
                    </span>
                    <div>
                      <h2>{medicine.name}</h2>
                      <p>
                        {medicine.dosage} · {medicine.frequency}
                      </p>
                    </div>
                    <StatusBadge tone={medicine.active ? "success" : "neutral"}>
                      {medicine.active ? "Active" : "Inactive"}
                    </StatusBadge>
                  </div>
                  <div className="medicine-admin-info">
                    <span>
                      Patient<strong>{patient?.name || "Unknown"}</strong>
                    </span>
                    <span>
                      Schedule<strong>{medicine.schedule.map(fmtTime).join(" · ") || "—"}</strong>
                    </span>
                    <span>
                      Course
                      <strong>
                        {fmtDate(medicine.startDate)} – {fmtDate(medicine.endDate)}
                      </strong>
                    </span>
                    <span>
                      Prescriber<strong>{doctor?.name || "Unassigned"}</strong>
                    </span>
                    <span>
                      Instructions<strong>{medicine.instructions}</strong>
                    </span>
                  </div>
                  <div className="admin-record-foot">
                    <span>
                      {medicine.active
                        ? "Reminder schedule is active in this demo"
                        : "Reminder schedule paused"}
                    </span>
                    <div className="record-action-group">
                      <ActionButton
                        size="small"
                        variant="quiet"
                        icon={medicine.active ? "pause" : "play"}
                        onClick={() => toggleMedicineActive(medicine)}
                      >
                        {medicine.active ? "Deactivate" : "Activate"}
                      </ActionButton>
                      <ActionButton
                        size="small"
                        variant="outline"
                        icon="send"
                        onClick={() => sendMedicineAlert(medicine, patient, setData, notify)}
                      >
                        Send alert
                      </ActionButton>
                      <RecordActions
                        onEdit={() => openForm("medicine", medicine)}
                        onDelete={() => setConfirmDelete({ kind: "medicine", record: medicine })}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
            {filteredMedicines.length === 0 ? (
              <EmptyState
                icon="pill"
                title="No medicines found"
                detail="Try another search or add a medicine schedule."
              />
            ) : null}
          </div>

          <div className="panel-heading sent-heading">
            <div>
              <p className="eyebrow">REMINDER HISTORY</p>
              <h2>
                Sent medicine alerts <span className="count-pill">{medicineAlertHistory.length}</span>
              </h2>
            </div>
          </div>
          <div className="admin-record-list">
            {medicineAlertHistory.length ? (
              medicineAlertHistory.map((notice) => {
                const patient = data.patients.find((p) => p.id === notice.patientId);
                return (
                  <article className="admin-record-card notification-admin-card" key={notice.id}>
                    <div className="notification-admin-mark">
                      <Icon name="pill" />
                    </div>
                    <div className="notification-admin-copy">
                      <div className="record-title-line">
                        <h2>{notice.title}</h2>
                        <StatusBadge tone={notice.read ? "neutral" : "teal"}>
                          {notice.read ? "Read" : "Unread"}
                        </StatusBadge>
                      </div>
                      <p>{notice.message}</p>
                      <small>
                        {patient?.name || "Patient"} · {fmtDate(notice.date)} at {fmtTime(notice.time)}
                      </small>
                    </div>
                  </article>
                );
              })
            ) : (
              <EmptyState
                icon="history"
                title="No reminder history yet"
                detail="Sent medicine alerts will appear here."
              />
            )}
          </div>

          <MedicineForm
            open={showForm}
            draft={draft}
            setDraft={setDraft}
            data={data}
            onClose={() => setShowForm(false)}
            onSubmit={saveRecord}
            editing={Boolean(editingRecord)}
            error={formError}
          />
        </>
      ) : null}

      {section === "notifications" ? (
        <NotificationsAdmin data={data} setData={setData} notify={notify} />
      ) : null}

      {section === "emergencies" ? (
        <EmergenciesAdmin
          data={data}
          setData={setData}
          notify={notify}
          onInspectPatient={(patient) => setViewingPatientId(patient.id)}
        />
      ) : null}

      {section === "reports" ? <ReportsAdmin data={data} /> : null}

      {section === "settings" ? (
        <SettingsAdmin data={data} setData={setData} notify={notify} />
      ) : null}

      <PatientDetailModal
        patient={viewingPatient}
        data={data}
        setData={setData}
        notify={notify}
        onClose={() => setViewingPatientId(null)}
        onEdit={
          section === "patients"
            ? (p) => openForm("patient", p)
            : undefined
        }
      />

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title={`Delete ${confirmDelete?.record?.name || "record"}?`}
        message="This will remove the record from the current demo session. This action cannot be undone."
        confirmLabel="Delete record"
        cancelLabel="Keep record"
        onConfirm={performDelete}
        onClose={() => setConfirmDelete(null)}
      />
    </>
  );
}

function BaseFormModal({ open, title, onClose, onSubmit, editing, error, children }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <ActionButton variant="outline" onClick={onClose}>
            Cancel
          </ActionButton>
          <ActionButton type="submit" form="admin-record-form">
            {editing ? "Save changes" : "Create record"}
          </ActionButton>
        </>
      }
    >
      <form id="admin-record-form" className="form-stack admin-form" onSubmit={onSubmit}>
        {children}
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}

function PatientForm({ open, draft, setDraft, data, onClose, onSubmit, editing, error }) {
  return (
    <BaseFormModal
      open={open}
      title={editing ? "Edit patient" : "Add patient"}
      onClose={onClose}
      onSubmit={onSubmit}
      editing={editing}
      error={error}
    >
      <div className="form-grid">
        <Field
          label="Full name"
          value={draft.name}
          onChange={(value) => setDraft({ ...draft, name: value })}
          required
        />
        <Field
          label="Patient ID"
          value={draft.id}
          onChange={(value) => setDraft({ ...draft, id: value })}
          required
          hint="Use a unique ID, e.g. MED-26009"
        />
        <Field
          label="Date of birth"
          type="date"
          value={draft.dob}
          onChange={(value) => setDraft({ ...draft, dob: value })}
        />
        <Field
          label="Age"
          type="number"
          min="1"
          max="120"
          value={draft.age}
          onChange={(value) => setDraft({ ...draft, age: value })}
          required
        />
        <SelectField
          label="Gender"
          value={draft.gender}
          onChange={(value) => setDraft({ ...draft, gender: value })}
          options={["Female", "Male", "Non-binary", "Prefer not to say"]}
        />
        <Field
          label="Mobile number"
          type="tel"
          value={draft.phone}
          onChange={(value) => setDraft({ ...draft, phone: value })}
          required
        />
        <Field
          label="Email"
          type="email"
          value={draft.email}
          onChange={(value) => setDraft({ ...draft, email: value })}
        />
        <Field
          label="Blood group"
          value={draft.bloodGroup}
          onChange={(value) => setDraft({ ...draft, bloodGroup: value })}
        />
        <Field
          label="Address"
          value={draft.address}
          onChange={(value) => setDraft({ ...draft, address: value })}
        />
        <SelectField
          label="Assigned doctor"
          value={draft.doctorId}
          onChange={(value) => setDraft({ ...draft, doctorId: value })}
          options={data.doctors.map((doctor) => ({ value: doctor.id, label: doctor.name }))}
        />
        <SelectField
          label="Health status"
          value={draft.healthStatus}
          onChange={(value) => setDraft({ ...draft, healthStatus: value })}
          options={["Stable", "Monitoring"]}
        />
      </div>
      <TextAreaField
        label="Medical conditions · comma separated"
        value={draft.conditions}
        onChange={(value) => setDraft({ ...draft, conditions: value })}
        placeholder="e.g. Hypertension, Type 2 diabetes"
      />
      <TextAreaField
        label="Allergies · comma separated"
        value={draft.allergies}
        onChange={(value) => setDraft({ ...draft, allergies: value })}
        placeholder="e.g. Penicillin, None known"
      />
      <TextAreaField
        label="Medical history · comma separated"
        value={draft.history}
        onChange={(value) => setDraft({ ...draft, history: value })}
        placeholder="e.g. Diabetes · 2022"
      />
      <TextAreaField
        label="Important health notes"
        value={draft.notes}
        onChange={(value) => setDraft({ ...draft, notes: value })}
      />
      <div className="form-section-title">
        <h3>Primary emergency contact</h3>
        <span>Optional</span>
      </div>
      <div className="form-grid">
        <Field
          label="Contact name"
          value={draft.emergencyName}
          onChange={(value) => setDraft({ ...draft, emergencyName: value })}
        />
        <Field
          label="Relationship"
          value={draft.emergencyRelationship}
          onChange={(value) => setDraft({ ...draft, emergencyRelationship: value })}
        />
        <Field
          label="Mobile number"
          type="tel"
          value={draft.emergencyPhone}
          onChange={(value) => setDraft({ ...draft, emergencyPhone: value })}
        />
      </div>
    </BaseFormModal>
  );
}

function DoctorForm({ open, draft, setDraft, onClose, onSubmit, editing, error }) {
  return (
    <BaseFormModal
      open={open}
      title={editing ? "Edit doctor" : "Add doctor"}
      onClose={onClose}
      onSubmit={onSubmit}
      editing={editing}
      error={error}
    >
      <div className="form-grid">
        <Field
          label="Doctor name"
          value={draft.name}
          onChange={(value) => setDraft({ ...draft, name: value })}
          required
        />
        <Field
          label="Specialization"
          value={draft.specialty}
          onChange={(value) => setDraft({ ...draft, specialty: value })}
          required
        />
        <Field
          label="Qualification"
          value={draft.qualification}
          onChange={(value) => setDraft({ ...draft, qualification: value })}
          required
        />
        <Field
          label="Mobile number"
          type="tel"
          value={draft.phone}
          onChange={(value) => setDraft({ ...draft, phone: value })}
          required
        />
        <Field
          label="Email"
          type="email"
          value={draft.email}
          onChange={(value) => setDraft({ ...draft, email: value })}
        />
        <Field
          label="Experience"
          value={draft.experience}
          onChange={(value) => setDraft({ ...draft, experience: value })}
        />
        <Field
          label="Hospital / clinic"
          value={draft.clinic}
          onChange={(value) => setDraft({ ...draft, clinic: value })}
        />
        <Field
          label="Availability"
          value={draft.availability}
          onChange={(value) => setDraft({ ...draft, availability: value })}
        />
      </div>
    </BaseFormModal>
  );
}

function CampForm({ open, draft, setDraft, data, onClose, onSubmit, editing, error }) {
  return (
    <BaseFormModal
      open={open}
      title={editing ? "Edit medical camp" : "Schedule medical camp"}
      onClose={onClose}
      onSubmit={onSubmit}
      editing={editing}
      error={error}
    >
      <div className="form-grid">
        <Field
          label="Camp name"
          value={draft.name}
          onChange={(value) => setDraft({ ...draft, name: value })}
          required
        />
        <Field
          label="Medical category"
          value={draft.category}
          onChange={(value) => setDraft({ ...draft, category: value })}
          required
        />
        <Field
          label="Date"
          type="date"
          value={draft.date}
          onChange={(value) => setDraft({ ...draft, date: value })}
          required
        />
        <Field
          label="Start time"
          type="time"
          value={draft.startTime}
          onChange={(value) => setDraft({ ...draft, startTime: value })}
          required
        />
        <Field
          label="End time"
          type="time"
          value={draft.endTime}
          onChange={(value) => setDraft({ ...draft, endTime: value })}
          required
        />
        <Field
          label="Venue"
          value={draft.venue}
          onChange={(value) => setDraft({ ...draft, venue: value })}
          required
        />
        <Field
          label="Full address"
          value={draft.address}
          onChange={(value) => setDraft({ ...draft, address: value })}
          required
        />
        <SelectField
          label="Assigned doctor"
          value={draft.doctorId}
          onChange={(value) => setDraft({ ...draft, doctorId: value })}
          options={data.doctors.map((doctor) => ({ value: doctor.id, label: doctor.name }))}
        />
        <SelectField
          label="Status"
          value={draft.status}
          onChange={(value) => setDraft({ ...draft, status: value })}
          options={["Open", "Completed"]}
        />
      </div>
      <TextAreaField
        label="Description"
        value={draft.description}
        onChange={(value) => setDraft({ ...draft, description: value })}
      />
      <Field
        label="Available services · comma separated"
        value={draft.services}
        onChange={(value) => setDraft({ ...draft, services: value })}
        placeholder="Blood pressure, doctor consultation"
      />
    </BaseFormModal>
  );
}

function MedicineForm({ open, draft, setDraft, data, onClose, onSubmit, editing, error }) {
  return (
    <BaseFormModal
      open={open}
      title={editing ? "Edit medicine" : "Assign medicine"}
      onClose={onClose}
      onSubmit={onSubmit}
      editing={editing}
      error={error}
    >
      <div className="form-grid">
        <SelectField
          label="Patient"
          value={draft.patientId}
          onChange={(value) => setDraft({ ...draft, patientId: value })}
          options={data.patients.map((patient) => ({ value: patient.id, label: patient.name }))}
        />
        <Field
          label="Medicine name"
          value={draft.name}
          onChange={(value) => setDraft({ ...draft, name: value })}
          required
        />
        <Field
          label="Dosage"
          value={draft.dosage}
          onChange={(value) => setDraft({ ...draft, dosage: value })}
          required
        />
        <SelectField
          label="Frequency"
          value={draft.frequency}
          onChange={(value) => setDraft({ ...draft, frequency: value })}
          options={["Once daily", "Twice daily", "Three times daily", "Once weekly", "As needed"]}
        />
        <Field
          label="Schedule · 24-hour times"
          value={draft.schedule}
          onChange={(value) => setDraft({ ...draft, schedule: value })}
          required
          placeholder="08:00, 20:00"
        />
        <Field
          label="Start date"
          type="date"
          value={draft.startDate}
          onChange={(value) => setDraft({ ...draft, startDate: value })}
          required
        />
        <Field
          label="End date"
          type="date"
          value={draft.endDate}
          onChange={(value) => setDraft({ ...draft, endDate: value })}
        />
        <SelectField
          label="Prescribing doctor"
          value={draft.doctorId}
          onChange={(value) => setDraft({ ...draft, doctorId: value })}
          options={data.doctors.map((doctor) => ({ value: doctor.id, label: doctor.name }))}
        />
      </div>
      <TextAreaField
        label="Instructions"
        value={draft.instructions}
        onChange={(value) => setDraft({ ...draft, instructions: value })}
        placeholder="Take with food"
      />
      <label className="check-field">
        <input
          type="checkbox"
          checked={Boolean(draft.active)}
          onChange={(event) => setDraft({ ...draft, active: event.target.checked })}
        />
        <span>Keep reminder schedule active</span>
      </label>
    </BaseFormModal>
  );
}

function sendMedicineAlert(medicine, patient, setData, notify) {
  if (!patient) return;
  const stamp = new Date();
  const notice = {
    id: makeId("note"),
    patientId: patient.id,
    title: `${medicine.name} reminder`,
    message: `${medicine.dosage} · ${medicine.schedule.map(fmtTime).join(", ") || "Follow your care plan"}. ${medicine.instructions}`,
    category: "Medicine Reminder",
    date: stamp.toISOString().slice(0, 10),
    time: stamp.toTimeString().slice(0, 5),
    read: false,
  };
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
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deletingNotice, setDeletingNotice] = useState(null);

  const send = (event) => {
    event.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const recipients =
      recipient === "all"
        ? data.patients
        : data.patients.filter((patient) => patient.id === recipient);
    const created = recipients.map((patient, index) => ({
      id: `${makeId("note")}-${index}`,
      patientId: patient.id,
      title: title.trim(),
      message: message.trim(),
      category,
      date: date || today(),
      time: time || "09:00",
      read: false,
    }));
    setData((current) => ({
      ...current,
      notifications: [...created, ...current.notifications],
    }));
    notify(`Update shared with ${created.length} patient${created.length === 1 ? "" : "s"}.`);
    setTitle("");
    setMessage("");
    setPreviewOpen(false);
  };

  const confirmRemoveNotice = () => {
    if (!deletingNotice) return;
    setData((current) => ({
      ...current,
      notifications: current.notifications.filter((item) => item.id !== deletingNotice.id),
    }));
    setDeletingNotice(null);
    notify("Notification removed.");
  };

  const recipientLabel =
    recipient === "all"
      ? `All patients (${data.patients.length})`
      : data.patients.find((p) => p.id === recipient)?.name || "Selected patient";

  return (
    <>
      <PageTitle
        eyebrow="PATIENT COMMUNICATION"
        title="Notifications"
        subtitle="Write an update and choose which patient sees it in their app."
      />
      <section className="admin-panel notification-composer">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">NEW UPDATE</p>
            <h2>Compose a notification</h2>
          </div>
          <span className="record-icon">
            <Icon name="send" />
          </span>
        </div>
        <form className="form-stack" onSubmit={send}>
          <div className="form-grid">
            <Field label="Notification title" value={title} onChange={setTitle} required />
            <SelectField
              label="Category"
              value={category}
              onChange={setCategory}
              options={categories}
            />
            <SelectField
              label="Recipient"
              value={recipient}
              onChange={setRecipient}
              options={[
                { value: "all", label: "All patients" },
                ...data.patients.map((patient) => ({ value: patient.id, label: patient.name })),
              ]}
            />
            <Field label="Schedule date" type="date" value={date} onChange={setDate} />
            <Field label="Schedule time" type="time" value={time} onChange={setTime} />
          </div>
          <TextAreaField
            label="Message"
            value={message}
            onChange={setMessage}
            placeholder="Write a clear, helpful update for the patient."
            rows={4}
            required
          />
          <div className="composer-footer">
            <p>
              <Icon name="info" size={15} />
              Scheduled date/time are simulated in React state; no background delivery is configured.
            </p>
            <div className="record-action-group">
              <ActionButton
                variant="outline"
                icon="eye"
                disabled={!title.trim() && !message.trim()}
                onClick={() => setPreviewOpen(true)}
              >
                Preview
              </ActionButton>
              <ActionButton type="submit" icon="send" disabled={!title.trim() || !message.trim()}>
                Send notification
              </ActionButton>
            </div>
          </div>
        </form>
      </section>

      <div className="panel-heading sent-heading">
        <div>
          <p className="eyebrow">MESSAGE HISTORY</p>
          <h2>
            Sent notifications <span className="count-pill">{data.notifications.length}</span>
          </h2>
        </div>
      </div>
      <div className="admin-record-list">
        {data.notifications.map((notice) => {
          const patient = data.patients.find((item) => item.id === notice.patientId);
          return (
            <article className="admin-record-card notification-admin-card" key={notice.id}>
              <div className="notification-admin-mark">
                <Icon
                  name={
                    notice.category === "Medicine Reminder"
                      ? "pill"
                      : notice.category === "Emergency Alert"
                        ? "alert"
                        : "bell"
                  }
                />
              </div>
              <div className="notification-admin-copy">
                <div className="record-title-line">
                  <h2>{notice.title}</h2>
                  <StatusBadge tone={notice.read ? "neutral" : "teal"}>
                    {notice.read ? "Read" : "Unread"}
                  </StatusBadge>
                </div>
                <p>{notice.message}</p>
                <small>
                  {notice.category} · {patient?.name || "Patient record"} · {fmtDate(notice.date)}{" "}
                  at {fmtTime(notice.time)}
                </small>
              </div>
              <IconButton
                label="Delete notification"
                icon="trash"
                onClick={() => setDeletingNotice(notice)}
              />
            </article>
          );
        })}
        {data.notifications.length === 0 ? (
          <EmptyState icon="bell" title="No notifications yet" detail="Sent updates will appear here." />
        ) : null}
      </div>

      <Modal
        open={previewOpen}
        title="Patient notification preview"
        onClose={() => setPreviewOpen(false)}
        footer={<ActionButton onClick={() => setPreviewOpen(false)}>Close preview</ActionButton>}
      >
        <div className="detail-stack">
          <p className="muted-note">
            Recipient: <strong>{recipientLabel}</strong>
          </p>
          <article className="notification-card">
            <span className="notification-mark notification-mark--teal">
              <Icon
                name={
                  category === "Medicine Reminder"
                    ? "pill"
                    : category === "Medical Camp"
                      ? "camp"
                      : category === "Emergency Alert"
                        ? "alert"
                        : "bell"
                }
              />
            </span>
            <div className="notification-card-copy">
              <div className="notification-card-title">
                <h3>{title.trim() || "Untitled notification"}</h3>
                <span className="unread-dot" aria-label="Unread preview" />
              </div>
              <p>{message.trim() || "No message content entered yet."}</p>
              <div className="notification-card-meta">
                <span>{category}</span>
                <span>
                  {fmtDate(date)} · {fmtTime(time)}
                </span>
              </div>
            </div>
          </article>
        </div>
      </Modal>

      <ConfirmModal
        open={Boolean(deletingNotice)}
        title="Delete notification?"
        message="This will remove the notification from both admin history and the patient's app in this demo."
        confirmLabel="Delete notification"
        cancelLabel="Keep"
        onConfirm={confirmRemoveNotice}
        onClose={() => setDeletingNotice(null)}
      />
    </>
  );
}

function EmergenciesAdmin({ data, setData, notify, onInspectPatient }) {
  const [filter, setFilter] = useState("All");
  const [viewingAlertId, setViewingAlertId] = useState(null);
  const active = data.alerts.filter((alert) => alert.status === "Active").length;
  const acknowledged = data.alerts.filter((alert) => alert.status === "Acknowledged").length;
  const resolved = data.alerts.filter((alert) => alert.status === "Resolved").length;

  const filteredAlerts = data.alerts.filter(
    (alert) => filter === "All" || alert.status === filter,
  );
  const viewingAlert = data.alerts.find((a) => a.id === viewingAlertId) || null;

  const updateStatus = (alert, status) => {
    setData((current) => ({
      ...current,
      alerts: current.alerts.map((item) =>
        item.id === alert.id ? { ...item, status } : item,
      ),
    }));
    notify(`Alert ${status.toLowerCase()}.`);
  };

  return (
    <>
      <PageTitle
        eyebrow="PATIENT SAFETY"
        title="Emergency alerts"
        subtitle="Review simulated SOS and fall-risk alerts. No external contact is notified."
      />
      <div className="emergency-stats">
        <Metric
          label="Total alerts"
          value={data.alerts.length}
          note="SOS & fall-risk records"
          icon="alert"
          tone="red"
        />
        <Metric label="Active" value={active} note="Requires attention" icon="clock" tone="gold" />
        <Metric
          label="Acknowledged"
          value={acknowledged}
          note="Care team responded"
          icon="check"
          tone="blue"
        />
        <Metric label="Resolved" value={resolved} note="Closed alerts" icon="shield" tone="green" />
      </div>
      <div className="filter-scroll" role="group" aria-label="Filter alerts by status">
        {["All", "Active", "Acknowledged", "Resolved"].map((status) => (
          <button
            type="button"
            key={status}
            className={`filter-chip ${filter === status ? "is-active" : ""}`}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>
      <div className="admin-record-list">
        {filteredAlerts.map((alert) => {
          const patient = data.patients.find((item) => item.id === alert.patientId);
          const primaryContact =
            patient?.emergencyContacts?.find((c) => c.primary) || patient?.emergencyContacts?.[0];
          return (
            <article
              className={`admin-record-card emergency-record emergency-record--${alert.status.toLowerCase()}`}
              key={alert.id}
            >
              <div className="emergency-record-top">
                <span className="record-icon record-icon--red">
                  <Icon name="alert" />
                </span>
                <div>
                  <p className="eyebrow">{alert.type}</p>
                  <h2>{patient?.name || "Patient record unavailable"}</h2>
                  <small>
                    {patient?.id || alert.patientId} · {fmtDate(alert.date)} at {fmtTime(alert.time)}
                  </small>
                </div>
                <StatusBadge
                  tone={
                    alert.status === "Resolved"
                      ? "success"
                      : alert.status === "Active"
                        ? "warning"
                        : "teal"
                  }
                >
                  {alert.status}
                </StatusBadge>
              </div>
              <div className="mock-location">
                <Icon name="location" size={16} />
                <div>
                  <span>Mock location · not live GPS</span>
                  <strong>{alert.location}</strong>
                </div>
              </div>
              <div className="emergency-record-bottom">
                <span>
                  Contact · {primaryContact?.name || "No contact listed"}
                  {primaryContact?.phone ? ` · ${primaryContact.phone}` : ""}
                </span>
                <div className="record-action-group">
                  <ActionButton
                    size="small"
                    variant="quiet"
                    icon="map"
                    onClick={() => setViewingAlertId(alert.id)}
                  >
                    View location
                  </ActionButton>
                  {patient ? (
                    <ActionButton
                      size="small"
                      variant="quiet"
                      icon="user"
                      onClick={() => onInspectPatient(patient)}
                    >
                      Patient
                    </ActionButton>
                  ) : null}
                  {alert.status === "Active" ? (
                    <ActionButton
                      size="small"
                      variant="outline"
                      onClick={() => updateStatus(alert, "Acknowledged")}
                    >
                      Acknowledge
                    </ActionButton>
                  ) : null}
                  {alert.status !== "Resolved" ? (
                    <ActionButton size="small" onClick={() => updateStatus(alert, "Resolved")}>
                      Mark resolved
                    </ActionButton>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
        {filteredAlerts.length === 0 ? (
          <EmptyState
            icon="shield"
            title="No emergency alerts in this view"
            detail="Manual patient safety alerts will be listed here."
          />
        ) : null}
      </div>

      <AlertDetailModal
        alert={viewingAlert}
        data={data}
        setData={setData}
        notify={notify}
        onClose={() => setViewingAlertId(null)}
        onInspectPatient={onInspectPatient}
      />
    </>
  );
}

function ReportsAdmin({ data }) {
  const [period, setPeriod] = useState("All time");

  const inPeriod = (dateStr) => {
    if (period === "All time" || !dateStr) return true;
    const now = new Date();
    const recordDate = new Date(`${dateStr}T12:00:00`);
    if (period === "This month") {
      return (
        recordDate.getFullYear() === now.getFullYear() &&
        recordDate.getMonth() === now.getMonth()
      );
    }
    const quarterStart = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    return recordDate >= quarterStart;
  };

  const filteredCamps = data.camps.filter((camp) => inPeriod(camp.date));
  const filteredAlerts = data.alerts.filter((alert) => inPeriod(alert.date));
  const campRegistrations = filteredCamps.reduce(
    (sum, camp) => sum + camp.registeredPatientIds.length,
    0,
  );

  const doseSlots = data.medicines.flatMap((medicine) => Object.values(medicine.todayStatus || {}));
  const takenDoses = doseSlots.filter((status) => status === "Taken").length;
  const adherence = doseSlots.length ? Math.round((takenDoses / doseSlots.length) * 100) : 0;
  const resolved = filteredAlerts.filter((alert) => alert.status === "Resolved").length;
  const stablePatients = data.patients.filter((p) => p.healthStatus === "Stable").length;
  const monitoringPatients = data.patients.filter((p) => p.healthStatus === "Monitoring").length;

  const registrationRows = data.patients.map((patient) => ({
    patient: patient.name,
    patientId: patient.id,
    status: patient.healthStatus,
    condition: patient.conditions.join("; "),
    bloodGroup: patient.bloodGroup,
    doctor: data.doctors.find((doctor) => doctor.id === patient.doctorId)?.name || "Unassigned",
  }));

  const exportReport = () =>
    downloadCsv("medielixir-patient-report.csv", registrationRows, [
      { key: "patient", label: "Patient" },
      { key: "patientId", label: "Patient ID" },
      { key: "status", label: "Health status" },
      { key: "condition", label: "Conditions" },
      { key: "bloodGroup", label: "Blood group" },
      { key: "doctor", label: "Assigned doctor" },
    ]);

  return (
    <>
      <PageTitle
        eyebrow="CARE INSIGHTS"
        title="Reports"
        subtitle="A simple snapshot of patient services and demo activity."
        action={
          <ActionButton icon="download" onClick={exportReport}>
            Download CSV
          </ActionButton>
        }
      />
      <div className="report-toolbar">
        <span>Reporting period</span>
        <div className="segmented-control" role="group" aria-label="Filter report period">
          {["This month", "This quarter", "All time"].map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <small>
          Showing {filteredCamps.length} camp{filteredCamps.length === 1 ? "" : "s"} and{" "}
          {filteredAlerts.length} alert{filteredAlerts.length === 1 ? "" : "s"} for{" "}
          <strong>{period}</strong>.
        </small>
      </div>

      <div className="report-metrics">
        <Metric
          label="Total patients"
          value={data.patients.length}
          note={`${stablePatients} stable · ${monitoringPatients} monitoring`}
          icon="users"
        />
        <Metric
          label="Camp participation"
          value={campRegistrations}
          note={`Across ${filteredCamps.length} camps`}
          icon="camp"
          tone="gold"
        />
        <Metric
          label="Medicine adherence"
          value={`${adherence}%`}
          note={`${takenDoses} of ${doseSlots.length} doses marked taken`}
          icon="check"
          tone="green"
        />
        <Metric
          label="Emergency alerts"
          value={`${resolved}/${filteredAlerts.length}`}
          note="Resolved in selected period"
          icon="shield"
          tone="blue"
        />
      </div>

      <section className="report-grid">
        <div className="admin-panel report-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">CAMP PARTICIPATION</p>
              <h2>Registrations by camp</h2>
            </div>
          </div>
          {filteredCamps.length ? (
            <div className="bar-chart">
              {filteredCamps.map((camp) => {
                const count = camp.registeredPatientIds.length;
                const max = Math.max(
                  ...filteredCamps.map((item) => item.registeredPatientIds.length),
                  1,
                );
                return (
                  <div className="bar-row" key={camp.id}>
                    <span>{camp.name}</span>
                    <div className="bar-track">
                      <i style={{ width: `${(count / max) * 100}%` }} />
                    </div>
                    <strong>{count}</strong>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon="camp"
              title="No camps in this period"
              detail="Select All time or This quarter to view camp metrics."
            />
          )}
        </div>

        <div className="admin-panel report-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">MEDICINE ACTIVITY</p>
              <h2>Today’s dose log</h2>
            </div>
          </div>
          <div className="adherence-ring" style={{ "--progress": `${adherence}%` }}>
            <div>
              <strong>{adherence}%</strong>
              <span>marked taken</span>
            </div>
          </div>
          <p className="report-disclaimer">
            Dose status is entered manually in the patient app; it is not clinically verified.
          </p>
        </div>

        <div className="admin-panel report-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">PATIENT REGISTRATION SUMMARY</p>
              <h2>Health status breakdown</h2>
            </div>
          </div>
          <div className="bar-chart">
            <div className="bar-row">
              <span>Stable</span>
              <div className="bar-track">
                <i style={{ width: `${(stablePatients / Math.max(data.patients.length, 1)) * 100}%` }} />
              </div>
              <strong>{stablePatients}</strong>
            </div>
            <div className="bar-row">
              <span>Monitoring</span>
              <div className="bar-track bar-track--warn">
                <i
                  style={{
                    width: `${(monitoringPatients / Math.max(data.patients.length, 1)) * 100}%`,
                  }}
                />
              </div>
              <strong>{monitoringPatients}</strong>
            </div>
          </div>
        </div>

        <div className="admin-panel report-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">EMERGENCY ALERT SUMMARY</p>
              <h2>Alerts by status ({period})</h2>
            </div>
          </div>
          <div className="bar-chart">
            {["Active", "Acknowledged", "Resolved"].map((status) => {
              const count = filteredAlerts.filter((a) => a.status === status).length;
              return (
                <div className="bar-row" key={status}>
                  <span>{status}</span>
                  <div
                    className={`bar-track ${
                      status === "Active" ? "bar-track--warn" : status === "Acknowledged" ? "bar-track--blue" : ""
                    }`}
                  >
                    <i
                      style={{
                        width: `${(count / Math.max(filteredAlerts.length, 1)) * 100}%`,
                      }}
                    />
                  </div>
                  <strong>{count}</strong>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <p className="prototype-note">
        <Icon name="info" size={15} />
        This CSV contains demonstration sample data. Treat it as non-clinical and non-production information.
      </p>
    </>
  );
}

function SettingsAdmin({ data, setData, notify }) {
  const [draft, setDraft] = useState({ ...data.settings });
  const [error, setError] = useState("");

  const save = (event) => {
    event.preventDefault();
    setError("");
    if (!draft.businessName.trim() || !draft.email.trim() || !draft.phone.trim()) {
      setError("Business name, email, and contact number are required.");
      return;
    }
    if (!draft.demoPassword.trim()) {
      setError("Demo password cannot be empty.");
      return;
    }
    setData((current) => ({
      ...current,
      settings: {
        ...draft,
        businessName: draft.businessName.trim(),
        tagline: draft.tagline?.trim() || "",
        email: draft.email.trim(),
        phone: draft.phone.trim(),
        address: draft.address.trim(),
        adminName: draft.adminName.trim() || "Medielixir Care Team",
      },
    }));
    notify("Business settings updated for this session.");
  };

  return (
    <>
      <PageTitle
        eyebrow="WORKSPACE PREFERENCES"
        title="Settings"
        subtitle="Update business details, branding, and demonstration notification preferences."
      />
      <section className="admin-panel settings-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">ORGANIZATION & BRANDING</p>
            <h2>Business details</h2>
          </div>
          <span className="record-icon">
            <Icon name="settings" />
          </span>
        </div>
        <form className="form-stack" onSubmit={save}>
          <div className="form-grid">
            <Field
              label="Business name"
              value={draft.businessName}
              onChange={(value) => setDraft({ ...draft, businessName: value })}
              required
            />
            <Field
              label="App branding tagline"
              value={draft.tagline}
              onChange={(value) => setDraft({ ...draft, tagline: value })}
              placeholder="Mumbai Community Care & Safety"
            />
            <Field
              label="Business email"
              type="email"
              value={draft.email}
              onChange={(value) => setDraft({ ...draft, email: value })}
              required
            />
            <Field
              label="Contact number"
              type="tel"
              value={draft.phone}
              onChange={(value) => setDraft({ ...draft, phone: value })}
              required
            />
            <Field
              label="Business address"
              value={draft.address}
              onChange={(value) => setDraft({ ...draft, address: value })}
              required
            />
            <Field
              label="Admin profile name"
              value={draft.adminName}
              onChange={(value) => setDraft({ ...draft, adminName: value })}
            />
            <Field
              label="Change demo password"
              type="password"
              value={draft.demoPassword}
              onChange={(value) => setDraft({ ...draft, demoPassword: value })}
              required
              hint="Updates the Admin demo sign-in password for this browser session."
            />
          </div>
          <div className="form-section-title">
            <div>
              <h3>Notification preferences</h3>
              <p>These are visual session preferences only.</p>
            </div>
          </div>
          <label className="check-field">
            <input
              type="checkbox"
              checked={Boolean(draft.medicineAlerts)}
              onChange={(event) => setDraft({ ...draft, medicineAlerts: event.target.checked })}
            />
            <span>Medicine alerts</span>
          </label>
          <label className="check-field">
            <input
              type="checkbox"
              checked={Boolean(draft.campUpdates)}
              onChange={(event) => setDraft({ ...draft, campUpdates: event.target.checked })}
            />
            <span>Medical camp updates</span>
          </label>
          <label className="check-field">
            <input
              type="checkbox"
              checked={Boolean(draft.emergencyAlerts)}
              onChange={(event) => setDraft({ ...draft, emergencyAlerts: event.target.checked })}
            />
            <span>Emergency alerts</span>
          </label>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="settings-save">
            <ActionButton type="submit">Save settings</ActionButton>
          </div>
        </form>
      </section>
      <section className="settings-limits">
        <span className="record-icon record-icon--blue">
          <Icon name="shield" />
        </span>
        <div>
          <h2>Prototype limitations</h2>
          <p>
            Changes stay in the current browser session only. This workspace has no real authentication, secure storage, background notifications, live GPS, or automatic fall detection.
          </p>
        </div>
      </section>
    </>
  );
}

export { AdminScreens };
