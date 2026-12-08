import { useEffect, useMemo, useState } from "react";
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
  StatusBadge,
} from "./Primitives.jsx";

const formatDate = (value) =>
  value
    ? new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const formatTime = (value) => {
  if (!value) return "—";
  const [hours = 0, minutes = 0] = value.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
};

const doctorFor = (data, id) =>
  data.doctors.find((doctor) => doctor.id === id) || data.doctors[0];

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
};

function updateMedicineStatus(setData, medicineId, time, status) {
  setData((current) => ({
    ...current,
    medicines: current.medicines.map((medicine) =>
      medicine.id === medicineId
        ? { ...medicine, todayStatus: { ...medicine.todayStatus, [time]: status } }
        : medicine,
    ),
  }));
}

function registerPatientForCamp(setData, camp, patientId, notify) {
  setData((current) => ({
    ...current,
    camps: current.camps.map((item) =>
      item.id === camp.id
        ? {
            ...item,
            registeredPatientIds: [...new Set([...item.registeredPatientIds, patientId])],
          }
        : item,
    ),
    notifications: [
      {
        id: `note-${Date.now()}`,
        patientId,
        title: "Camp registration confirmed",
        message: `Your place at ${camp.name} is confirmed.`,
        category: "Medical Camp",
        date: new Date().toISOString().slice(0, 10),
        time: new Date().toTimeString().slice(0, 5),
        read: false,
      },
      ...current.notifications,
    ],
  }));
  notify("Your camp registration is confirmed.");
}

function createEmergencyAlert({ setData, patient, alertType, location, shareLocation }) {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const time = now.toTimeString().slice(0, 5);
  const locationLabel = shareLocation
    ? location
    : "Location sharing paused by patient (mock location hidden)";
  const alert = {
    id: `alert-${Date.now()}`,
    patientId: patient.id,
    type: alertType,
    date,
    time,
    location: locationLabel,
    status: "Active",
  };
  const notice = {
    id: `note-${Date.now() + 1}`,
    patientId: patient.id,
    title: `${alertType} triggered`,
    message: `A simulated ${alertType.toLowerCase()} alert was created. ${shareLocation ? `Mock location: ${location}.` : "Location sharing was paused."}`,
    category: "Emergency Alert",
    date,
    time,
    read: false,
  };
  setData((current) => ({
    ...current,
    alerts: [alert, ...current.alerts],
    notifications: [notice, ...current.notifications],
  }));
  return alert;
}

function MedicineStatus({ status }) {
  const tone =
    status === "Taken"
      ? "success"
      : status === "Missed" || status === "Skipped"
        ? "warning"
        : "teal";
  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}

function MedicineDetailsModal({ medicine, doctor, onClose }) {
  if (!medicine) return null;
  return (
    <Modal
      open={Boolean(medicine)}
      title={medicine.name}
      onClose={onClose}
      footer={<ActionButton onClick={onClose}>Close</ActionButton>}
    >
      <div className="detail-stack">
        <div className="record-title-line">
          <StatusBadge tone={medicine.active ? "success" : "neutral"}>
            {medicine.active ? "Active schedule" : "Paused / Ended"}
          </StatusBadge>
          <StatusBadge tone="teal">{medicine.frequency}</StatusBadge>
        </div>
        <div className="detail-grid">
          <div>
            <span>Dosage</span>
            <strong>{medicine.dosage}</strong>
          </div>
          <div>
            <span>Schedule times</span>
            <strong>{medicine.schedule.map(formatTime).join(" · ") || "—"}</strong>
          </div>
          <div>
            <span>Start date</span>
            <strong>{formatDate(medicine.startDate)}</strong>
          </div>
          <div>
            <span>End date</span>
            <strong>{formatDate(medicine.endDate)}</strong>
          </div>
          <div>
            <span>Prescribing doctor</span>
            <strong>{doctor?.name || "Medielixir care team"}</strong>
          </div>
          <div>
            <span>Instructions</span>
            <strong>{medicine.instructions || "Follow prescription"}</strong>
          </div>
        </div>
        <div>
          <p className="section-label">Today’s dose status</p>
          <div className="tag-list">
            {medicine.schedule.map((time) => (
              <span className="soft-tag" key={time}>
                {formatTime(time)} · {medicine.todayStatus?.[time] || "Upcoming"}
              </span>
            ))}
          </div>
        </div>
        <p className="muted-note">
          Simulated reminder schedule for demonstration only. Background push notifications are not active.
        </p>
      </div>
    </Modal>
  );
}

function MedicineRows({ medicines, data, setData, notify, compact = false, onInspect }) {
  const today = medicines
    .filter((medicine) => medicine.active)
    .flatMap((medicine) =>
      medicine.schedule.map((time) => ({
        medicine,
        time,
        status: medicine.todayStatus[time] || "Upcoming",
      })),
    )
    .sort((a, b) => a.time.localeCompare(b.time));

  if (!today.length) {
    return (
      <EmptyState
        icon="pill"
        title="No medicines scheduled"
        detail="Your care team has not added an active medicine schedule yet."
      />
    );
  }

  return (
    <div className={`medicine-list ${compact ? "medicine-list--compact" : ""}`}>
      {today.map(({ medicine, time, status }) => (
        <article className="medicine-row" key={`${medicine.id}-${time}`}>
          <div className="medicine-time">
            <strong>{formatTime(time)}</strong>
            <span className="timeline-dot" />
          </div>
          <div className="medicine-row-main">
            <div className="medicine-row-heading">
              <div>
                <h3>{medicine.name}</h3>
                <p>
                  {medicine.dosage} <span>·</span> {medicine.instructions}
                </p>
              </div>
              <MedicineStatus status={status} />
            </div>
            <div className="medicine-actions">
              {status === "Upcoming" ? (
                <>
                  <ActionButton
                    size="small"
                    onClick={() => {
                      updateMedicineStatus(setData, medicine.id, time, "Taken");
                      notify(`${medicine.name} marked as taken.`);
                    }}
                  >
                    Mark taken
                  </ActionButton>
                  <ActionButton
                    size="small"
                    variant="quiet"
                    onClick={() => {
                      updateMedicineStatus(setData, medicine.id, time, "Skipped");
                      notify(`${medicine.name} marked as skipped.`);
                    }}
                  >
                    Skip
                  </ActionButton>
                </>
              ) : null}
              {status === "Taken" ? (
                <span className="inline-confirm">
                  <Icon name="check" size={14} /> Logged for today
                </span>
              ) : null}
              {onInspect ? (
                <button
                  type="button"
                  className="text-link"
                  onClick={() => onInspect(medicine)}
                >
                  View details
                </button>
              ) : null}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function SosConfirmModal({ pendingType, patient, location, shareLocation, onCancel, onConfirm }) {
  if (!pendingType) return null;
  return (
    <Modal
      open={Boolean(pendingType)}
      title={`Confirm ${pendingType === "Manual SOS" ? "emergency SOS" : "fall alert"}`}
      onClose={onCancel}
      footer={
        <>
          <ActionButton variant="outline" onClick={onCancel}>
            Cancel
          </ActionButton>
          <ActionButton variant="danger" onClick={onConfirm}>
            Trigger simulated alert
          </ActionButton>
        </>
      }
    >
      <div className="confirmation-copy">
        <span className="confirm-icon">
          <Icon name="alert" size={22} />
        </span>
        <p>
          This creates a demo alert for <strong>{patient.name}</strong> and simulates notifying your emergency contacts inside this app.
        </p>
        <div className="confirm-location">
          <Icon name="location" size={16} />
          <span>
            {shareLocation
              ? location
              : "Location sharing paused (location withheld in demo alert)"}
          </span>
        </div>
        <p className="muted-note">
          No call, SMS, WhatsApp message, live GPS lookup, or external alert is sent.
        </p>
      </div>
    </Modal>
  );
}

function TriggeredAlertCard({ alert, patient, contacts, onDismiss }) {
  if (!alert) return null;
  return (
    <section className="sos-triggered-card" role="status" aria-live="polite">
      <div className="sos-triggered-head">
        <span className="sos-mark">
          <Icon name="alert" size={20} />
        </span>
        <div>
          <p className="eyebrow">SIMULATED ALERT STATUS</p>
          <h2>Emergency Alert Triggered</h2>
        </div>
        {onDismiss ? (
          <IconButton label="Dismiss alert summary" icon="close" onClick={onDismiss} />
        ) : null}
      </div>
      <div className="sos-triggered-grid">
        <div>
          <span>Patient name</span>
          <strong>{patient.name}</strong>
        </div>
        <div>
          <span>Emergency type</span>
          <strong>{alert.type}</strong>
        </div>
        <div>
          <span>Mock location</span>
          <strong>{alert.location}</strong>
        </div>
        <div>
          <span>Date & time</span>
          <strong>
            {formatDate(alert.date)} · {formatTime(alert.time)}
          </strong>
        </div>
      </div>
      <div className="sos-notified-box">
        <p className="section-label">Emergency contacts notified (Simulation)</p>
        {contacts.length ? (
          <div className="tag-list">
            {contacts.map((contact) => (
              <span className="soft-tag soft-tag--warm" key={contact.id}>
                {contact.name} ({contact.relationship || "Contact"}) · Simulated
              </span>
            ))}
          </div>
        ) : (
          <p className="muted-note">No emergency contacts added yet. Alert logged for care team review.</p>
        )}
      </div>
    </section>
  );
}

function CampCard({ camp, doctor, registered, onDetails, onRegister }) {
  return (
    <article className="camp-card">
      <div className="camp-card-top">
        <span className="camp-category">{camp.category}</span>
        <StatusBadge
          tone={registered ? "success" : camp.status === "Completed" ? "neutral" : "teal"}
        >
          {registered ? "Registered" : camp.status}
        </StatusBadge>
      </div>
      <h3>{camp.name}</h3>
      <p className="camp-description">{camp.description}</p>
      <div className="camp-meta">
        <span>
          <Icon name="calendar" size={15} />
          {formatDate(camp.date)}
        </span>
        <span>
          <Icon name="clock" size={15} />
          {formatTime(camp.startTime)} – {formatTime(camp.endTime)}
        </span>
      </div>
      <p className="camp-venue">
        <Icon name="location" size={15} />
        <span>
          {camp.venue}, {camp.address}
        </span>
      </p>
      {camp.services?.length ? (
        <div className="tag-list">
          {camp.services.slice(0, 3).map((service) => (
            <span className="soft-tag" key={service}>
              {service}
            </span>
          ))}
        </div>
      ) : null}
      <p className="camp-doctor">Care team · {doctor?.name || "Medielixir team"}</p>
      <div className="camp-card-actions">
        <ActionButton variant="outline" size="small" onClick={onDetails}>
          View details
        </ActionButton>
        {camp.status !== "Completed" && !registered ? (
          <ActionButton size="small" onClick={onRegister}>
            Register
          </ActionButton>
        ) : null}
      </div>
    </article>
  );
}

function CampDetails({ camp, doctor, patient, setData, notify, onClose }) {
  if (!camp) return null;
  const registered = camp.registeredPatientIds.includes(patient.id);
  const register = () => {
    registerPatientForCamp(setData, camp, patient.id, notify);
    onClose();
  };
  return (
    <Modal
      open={Boolean(camp)}
      title={camp.name}
      onClose={onClose}
      footer={
        <>
          <ActionButton variant="outline" onClick={onClose}>
            Close
          </ActionButton>
          {camp.status !== "Completed" && !registered ? (
            <ActionButton onClick={register}>Register for camp</ActionButton>
          ) : registered ? (
            <StatusBadge tone="success">You are registered</StatusBadge>
          ) : null}
        </>
      }
    >
      <div className="detail-stack">
        <StatusBadge tone="teal">{camp.category}</StatusBadge>
        <p>{camp.description}</p>
        <div className="detail-grid">
          <div>
            <span>Date</span>
            <strong>{formatDate(camp.date)}</strong>
          </div>
          <div>
            <span>Time</span>
            <strong>
              {formatTime(camp.startTime)} – {formatTime(camp.endTime)}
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
            <strong>{doctor?.name || "Medielixir team"}</strong>
          </div>
          <div>
            <span>Status</span>
            <strong>{registered ? "Registered" : camp.status}</strong>
          </div>
        </div>
        <div>
          <p className="section-label">Available services</p>
          <div className="tag-list">
            {camp.services.map((service) => (
              <span className="soft-tag" key={service}>
                {service}
              </span>
            ))}
          </div>
        </div>
        <p className="muted-note">
          Camp details and registration are demonstration data for this prototype.
        </p>
      </div>
    </Modal>
  );
}

function HomeScreen({ patient, data, setData, go, notify }) {
  const doctor = doctorFor(data, patient.doctorId);
  const patientMeds = data.medicines.filter((medicine) => medicine.patientId === patient.id);
  const upcoming = [...data.camps]
    .filter((camp) => camp.status !== "Completed" && camp.date >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const [campDetail, setCampDetail] = useState(null);
  const [medDetail, setMedDetail] = useState(null);
  const [shareLocation, setShareLocation] = useState(true);
  const [pendingSos, setPendingSos] = useState(false);
  const [triggeredAlert, setTriggeredAlert] = useState(null);

  const contacts = patient.emergencyContacts || [];
  const primaryContact = contacts.find((c) => c.primary) || contacts[0];
  const mockLocation = `Near ${patient.address.split(",")[0]}, Mumbai (demo location)`;
  const patientNotifications = data.notifications.filter((item) => item.patientId === patient.id);
  const unread = patientNotifications.filter((item) => !item.read).length;

  const confirmHomeSos = () => {
    const alert = createEmergencyAlert({
      setData,
      patient,
      alertType: "Manual SOS",
      location: mockLocation,
      shareLocation,
    });
    setPendingSos(false);
    setTriggeredAlert(alert);
    notify("Emergency alert triggered · simulation only.");
  };

  return (
    <>
      <PageTitle
        eyebrow="Your care, at a glance"
        title={`${greeting()}, ${patient.name.split(" ")[0]}`}
        subtitle="Here’s your health plan for today."
      />

      <section className="overview-panel">
        <div className="overview-heading">
          <div className="profile-intro">
            <Avatar name={patient.name} size="large" />
            <div>
              <span className="eyebrow">PATIENT ID · {patient.id}</span>
              <h2>{patient.name}</h2>
              <p>
                {patient.age} years <span>·</span> {patient.gender} <span>·</span> {patient.bloodGroup}
              </p>
            </div>
          </div>
          <StatusBadge tone={patient.healthStatus === "Stable" ? "success" : "warning"}>
            {patient.healthStatus}
          </StatusBadge>
        </div>
        <div className="overview-details">
          <span>
            <Icon name="doctor" size={15} />
            {doctor?.name || "Care team"}
          </span>
          <span>
            <Icon name="heart" size={15} />
            {patient.conditions.slice(0, 2).join(" · ") || "No conditions listed"}
          </span>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR PLAN</p>
          <h2>Today’s medicines</h2>
        </div>
        <button className="text-link" type="button" onClick={() => go("medicines")}>
          See schedule <Icon name="arrow" size={15} />
        </button>
      </div>
      <section className="content-section">
        <MedicineRows
          medicines={patientMeds}
          data={data}
          setData={setData}
          notify={notify}
          compact
          onInspect={setMedDetail}
        />
      </section>

      <section className="camp-feature">
        <div className="camp-feature-mark">
          <Icon name="cross" size={24} />
        </div>
        <div className="camp-feature-content">
          <p className="eyebrow">NEXT MEDICAL CAMP</p>
          {upcoming ? (
            <>
              <h2>{upcoming.name}</h2>
              <p>
                {formatDate(upcoming.date)} <span>·</span> {formatTime(upcoming.startTime)} <span>·</span> {upcoming.venue}
              </p>
              <small className="camp-feature-address">{upcoming.address}</small>
              <button className="camp-feature-link" type="button" onClick={() => setCampDetail(upcoming)}>
                View details <Icon name="arrow" size={15} />
              </button>
            </>
          ) : (
            <>
              <h2>We’ll keep you posted</h2>
              <p>New community health camps will appear here.</p>
              <button className="camp-feature-link" type="button" onClick={() => go("camps")}>
                Explore camps <Icon name="arrow" size={15} />
              </button>
            </>
          )}
        </div>
        <Icon name="calendar" size={22} className="camp-feature-icon" />
      </section>

      <div className="section-heading">
        <div>
          <p className="eyebrow">QUICK ACCESS</p>
          <h2>What do you need?</h2>
        </div>
      </div>
      <section className="quick-grid">
        {[
          { label: "My Health Profile", icon: "heart", section: "profile" },
          { label: "My Doctor", icon: "doctor", section: "profile", intent: { target: "doctor" } },
          { label: "Medicine Schedule", icon: "pill", section: "medicines" },
          { label: "Emergency Contacts", icon: "users", section: "contacts" },
          { label: "Emergency SOS", icon: "shield", section: "safety" },
        ].map((item) => (
          <button
            className="quick-action"
            type="button"
            key={item.label}
            onClick={() => go(item.section, item.intent)}
          >
            <span>
              <Icon name={item.icon} size={19} />
            </span>
            <strong>{item.label}</strong>
            <Icon name="arrow" size={15} className="quick-arrow" />
          </button>
        ))}
      </section>

      <section className="sos-banner sos-banner--card">
        <div className="sos-banner-top">
          <div className="sos-mark">
            <Icon name="alert" size={21} />
          </div>
          <div>
            <p className="eyebrow">EMERGENCY SAFETY</p>
            <h2>Need urgent help?</h2>
            <p>Send a simulated emergency SOS alert with your mock location to your safety circle.</p>
          </div>
        </div>
        <div className="sos-banner-meta">
          <label className="check-field sos-location-toggle">
            <input
              type="checkbox"
              checked={shareLocation}
              onChange={(event) => setShareLocation(event.target.checked)}
            />
            <span>
              Share mock location: <strong>{shareLocation ? mockLocation : "Paused"}</strong>
            </span>
          </label>
        </div>
        <div className="sos-banner-actions">
          <ActionButton variant="danger" size="small" icon="alert" onClick={() => setPendingSos(true)}>
            Emergency SOS
          </ActionButton>
          {primaryContact ? (
            <a
              className="action-button action-button--outline action-button--small"
              href={`tel:${primaryContact.phone.replace(/[^+\d]/g, "")}`}
            >
              <Icon name="call" size={15} />
              Call {primaryContact.name.split(" ")[0]}
            </a>
          ) : (
            <ActionButton variant="outline" size="small" onClick={() => go("contacts")}>
              Add contact
            </ActionButton>
          )}
          <button type="button" className="text-link" onClick={() => go("safety")}>
            Safety tools <Icon name="arrow" size={14} />
          </button>
        </div>
      </section>

      {triggeredAlert ? (
        <TriggeredAlertCard
          alert={triggeredAlert}
          patient={patient}
          contacts={contacts}
          onDismiss={() => setTriggeredAlert(null)}
        />
      ) : null}

      <section className="notification-preview">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FROM YOUR CARE TEAM</p>
            <h2>Recent updates</h2>
          </div>
          <button className="text-link" type="button" onClick={() => go("notifications")}>
            All updates {unread ? <span className="unread-counter">{unread}</span> : null}
          </button>
        </div>
        {patientNotifications.length ? (
          patientNotifications.slice(0, 3).map((notification) => (
            <button
              className="notification-row"
              type="button"
              key={notification.id}
              onClick={() => go("notifications")}
            >
              <span className="notification-mark">
                <Icon
                  name={
                    notification.category === "Medicine Reminder"
                      ? "pill"
                      : notification.category === "Medical Camp"
                        ? "camp"
                        : notification.category === "Emergency Alert"
                          ? "alert"
                          : "bell"
                  }
                  size={17}
                />
              </span>
              <span className="notification-copy">
                <strong>{notification.title}</strong>
                <small>{notification.message}</small>
              </span>
              <span className="notification-date">{formatDate(notification.date)}</span>
            </button>
          ))
        ) : (
          <EmptyState
            icon="bell"
            title="No notifications yet"
            detail="Messages and reminders from your care team will appear here."
          />
        )}
      </section>

      <CampDetails
        camp={campDetail}
        doctor={campDetail ? doctorFor(data, campDetail.doctorId) : null}
        patient={patient}
        setData={setData}
        notify={notify}
        onClose={() => setCampDetail(null)}
      />
      <MedicineDetailsModal
        medicine={medDetail}
        doctor={medDetail ? doctorFor(data, medDetail.doctorId) : null}
        onClose={() => setMedDetail(null)}
      />
      <SosConfirmModal
        pendingType={pendingSos ? "Manual SOS" : null}
        patient={patient}
        location={mockLocation}
        shareLocation={shareLocation}
        onCancel={() => setPendingSos(false)}
        onConfirm={confirmHomeSos}
      />
    </>
  );
}

function CampsScreen({ patient, data, setData, notify }) {
  const [filter, setFilter] = useState("Upcoming");
  const [selected, setSelected] = useState(null);

  const camps = useMemo(
    () =>
      data.camps
        .filter((camp) => {
          const isPast =
            camp.status === "Completed" || camp.date < new Date().toISOString().slice(0, 10);
          return filter === "All camps" || (filter === "Upcoming" ? !isPast : isPast);
        })
        .sort((a, b) => a.date.localeCompare(b.date)),
    [data.camps, filter],
  );

  return (
    <>
      <PageTitle
        eyebrow="COMMUNITY CARE"
        title="Medical camps"
        subtitle="Local health check-ins and support from your care team."
      />
      <div className="segmented-control" role="group" aria-label="Filter medical camps">
        {["Upcoming", "Completed", "All camps"].map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {value}
          </button>
        ))}
      </div>
      <div className="camp-list">
        {camps.length ? (
          camps.map((camp) => (
            <CampCard
              key={camp.id}
              camp={camp}
              doctor={doctorFor(data, camp.doctorId)}
              registered={camp.registeredPatientIds.includes(patient.id)}
              onDetails={() => setSelected(camp)}
              onRegister={() => registerPatientForCamp(setData, camp, patient.id, notify)}
            />
          ))
        ) : (
          <EmptyState
            icon="camp"
            title="No camps in this view"
            detail="Try another filter to see more community care events."
          />
        )}
      </div>
      <CampDetails
        camp={selected}
        doctor={selected ? doctorFor(data, selected.doctorId) : null}
        patient={patient}
        setData={setData}
        notify={notify}
        onClose={() => setSelected(null)}
      />
    </>
  );
}

function MedicinesScreen({ patient, data, setData, notify }) {
  const [tab, setTab] = useState("Today");
  const [inspecting, setInspecting] = useState(null);
  const medicines = data.medicines.filter((medicine) => medicine.patientId === patient.id);
  const active = medicines.filter((medicine) => medicine.active);
  const history = medicines.flatMap((medicine) =>
    medicine.schedule
      .filter((time) => ["Taken", "Skipped", "Missed"].includes(medicine.todayStatus[time]))
      .map((time) => ({ medicine, time, status: medicine.todayStatus[time] })),
  );

  const unreadMedReminder = data.notifications.find(
    (item) =>
      item.patientId === patient.id &&
      item.category === "Medicine Reminder" &&
      !item.read,
  );

  const dismissReminder = () => {
    if (!unreadMedReminder) return;
    setData((current) => ({
      ...current,
      notifications: current.notifications.map((item) =>
        item.id === unreadMedReminder.id ? { ...item, read: true } : item,
      ),
    }));
    notify("In-app medicine reminder marked as read.");
  };

  return (
    <>
      <PageTitle
        eyebrow="YOUR TREATMENT PLAN"
        title="Medicines"
        subtitle="A simple view of the schedule shared by your care team."
      />
      {unreadMedReminder ? (
        <section className="medicine-reminder-banner" role="region" aria-label="In-app medicine reminder">
          <div className="medicine-reminder-icon">
            <Icon name="bell" size={18} />
          </div>
          <div className="medicine-reminder-copy">
            <div className="record-title-line">
              <strong>{unreadMedReminder.title}</strong>
              <StatusBadge tone="teal">Simulated reminder</StatusBadge>
            </div>
            <p>{unreadMedReminder.message}</p>
          </div>
          <ActionButton size="small" variant="outline" onClick={dismissReminder}>
            Acknowledge
          </ActionButton>
        </section>
      ) : null}
      <div className="med-summary">
        <div>
          <span className="summary-icon">
            <Icon name="pill" />
          </span>
          <strong>{active.length}</strong>
          <small>active medicines</small>
        </div>
        <div>
          <span className="summary-icon">
            <Icon name="check" />
          </span>
          <strong>{history.filter((item) => item.status === "Taken").length}</strong>
          <small>logged today</small>
        </div>
        <p>
          Reminders shown here are in-app demonstrations only and do not send real background push notifications.
        </p>
      </div>
      <div className="segmented-control" role="group" aria-label="Medicine views">
        {["Today", "Medicine list", "History"].map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
          >
            {value}
          </button>
        ))}
      </div>
      {tab === "Today" ? (
        <MedicineRows
          medicines={active}
          data={data}
          setData={setData}
          notify={notify}
          onInspect={setInspecting}
        />
      ) : null}
      {tab === "Medicine list" ? (
        medicines.length ? (
          <div className="medicine-catalog">
            {medicines.map((medicine) => (
              <article className="medicine-detail-card" key={medicine.id}>
                <div className="medicine-detail-heading">
                  <span className="medicine-symbol">
                    <Icon name="pill" />
                  </span>
                  <div>
                    <h3>{medicine.name}</h3>
                    <p>
                      {medicine.dosage} · {medicine.frequency}
                    </p>
                  </div>
                  <StatusBadge tone={medicine.active ? "success" : "neutral"}>
                    {medicine.active ? "Active" : "Ended"}
                  </StatusBadge>
                </div>
                <div className="medicine-detail-grid">
                  <div>
                    <span>Schedule</span>
                    <strong>{medicine.schedule.map(formatTime).join(" · ")}</strong>
                  </div>
                  <div>
                    <span>Course</span>
                    <strong>
                      {formatDate(medicine.startDate)} – {formatDate(medicine.endDate)}
                    </strong>
                  </div>
                  <div>
                    <span>Prescribed by</span>
                    <strong>{doctorFor(data, medicine.doctorId)?.name}</strong>
                  </div>
                  <div>
                    <span>Instructions</span>
                    <strong>{medicine.instructions}</strong>
                  </div>
                </div>
                <div className="medicine-actions">
                  <ActionButton
                    size="small"
                    variant="outline"
                    onClick={() => setInspecting(medicine)}
                  >
                    View details
                  </ActionButton>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="pill"
            title="No prescribed medicines"
            detail="Medicines assigned by your care team will appear here."
          />
        )
      ) : null}
      {tab === "History" ? (
        history.length ? (
          <div className="history-list">
            {history.map((item, index) => (
              <div className="history-row" key={`${item.medicine.id}-${item.time}-${index}`}>
                <span className="history-date">
                  <Icon name="history" size={17} />
                </span>
                <div>
                  <strong>{item.medicine.name}</strong>
                  <small>
                    {formatTime(item.time)} · {item.medicine.dosage}
                  </small>
                </div>
                <MedicineStatus status={item.status} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="history"
            title="No medicine history yet"
            detail="Your logged doses will appear here."
          />
        )
      ) : null}
      <MedicineDetailsModal
        medicine={inspecting}
        doctor={inspecting ? doctorFor(data, inspecting.doctorId) : null}
        onClose={() => setInspecting(null)}
      />
    </>
  );
}

function ProfileScreen({ patient, data, sectionIntent }) {
  const doctor = doctorFor(data, patient.doctorId);
  const currentMedicines = data.medicines.filter(
    (medicine) => medicine.patientId === patient.id && medicine.active,
  );
  const rows = [
    ["Date of birth", formatDate(patient.dob)],
    ["Age & gender", `${patient.age} years · ${patient.gender}`],
    ["Mobile number", patient.phone],
    ["Email", patient.email || "—"],
    ["Address", patient.address || "—"],
    ["Blood group", patient.bloodGroup || "—"],
  ];

  useEffect(() => {
    if (sectionIntent?.target === "doctor" && typeof document !== "undefined") {
      document.getElementById("treating-doctor")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [sectionIntent]);

  return (
    <>
      <PageTitle
        eyebrow="YOUR HEALTH RECORD"
        title="Health profile"
        subtitle="Your care team keeps this information up to date."
      />
      <section className="profile-card">
        <div className="profile-card-top">
          <Avatar name={patient.name} size="large" />
          <div>
            <h2>{patient.name}</h2>
            <p>Patient ID · {patient.id}</p>
          </div>
          <StatusBadge tone={patient.healthStatus === "Stable" ? "success" : "warning"}>
            {patient.healthStatus}
          </StatusBadge>
        </div>
        <div className="profile-facts">
          {rows.map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="profile-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">HEALTH INFORMATION</p>
            <h2>Conditions & care notes</h2>
          </div>
          <span className="official-tag">
            <Icon name="shield" size={13} /> Care-team managed
          </span>
        </div>
        <div className="health-list">
          <div>
            <h3>Existing medical conditions</h3>
            <div className="tag-list">
              {patient.conditions.length ? (
                patient.conditions.map((item) => (
                  <span className="soft-tag" key={item}>
                    {item}
                  </span>
                ))
              ) : (
                <span className="muted-inline">None recorded</span>
              )}
            </div>
          </div>
          <div>
            <h3>Allergies</h3>
            <div className="tag-list">
              {patient.allergies.length ? (
                patient.allergies.map((item) => (
                  <span className="soft-tag soft-tag--warm" key={item}>
                    {item}
                  </span>
                ))
              ) : (
                <span className="muted-inline">None recorded</span>
              )}
            </div>
          </div>
          <div>
            <h3>Current medications</h3>
            <div className="tag-list">
              {currentMedicines.length ? (
                currentMedicines.map((med) => (
                  <span className="soft-tag" key={med.id}>
                    {med.name} · {med.dosage} ({med.frequency})
                  </span>
                ))
              ) : (
                <span className="muted-inline">No active medications listed</span>
              )}
            </div>
          </div>
          <div>
            <h3>Medical history</h3>
            {patient.history.length ? (
              patient.history.map((item) => (
                <p className="history-note" key={item}>
                  <span />
                  {item}
                </p>
              ))
            ) : (
              <span className="muted-inline">No history notes recorded</span>
            )}
          </div>
          {patient.notes ? (
            <div>
              <h3>Important health notes</h3>
              <p className="important-note">{patient.notes}</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="doctor-profile" id="treating-doctor">
        <div className="doctor-profile-heading">
          <Avatar name={doctor?.name || "Medielixir Care"} tone="navy" size="large" />
          <div>
            <p className="eyebrow">YOUR TREATING DOCTOR</p>
            <h2>{doctor?.name || "Assigned clinician"}</h2>
            <p>
              {doctor?.specialty} · {doctor?.qualification}
            </p>
          </div>
        </div>
        <div className="doctor-details">
          <span>
            <Icon name="location" size={15} />
            {doctor?.clinic}
          </span>
          <span>
            <Icon name="clock" size={15} />
            {doctor?.availability}
          </span>
          <span>
            <Icon name="call" size={15} />
            {doctor?.phone}
          </span>
          <span>
            <Icon name="mail" size={15} />
            {doctor?.email}
          </span>
        </div>
        <div className="doctor-actions">
          <a
            className="action-button action-button--outline action-button--regular"
            href={`tel:${doctor?.phone?.replace(/[^+\d]/g, "")}`}
          >
            <Icon name="call" size={16} />
            Call doctor
          </a>
          <a
            className="action-button action-button--quiet action-button--regular"
            href={`mailto:${doctor?.email}`}
          >
            <Icon name="mail" size={16} />
            Email doctor
          </a>
        </div>
      </section>

      <p className="privacy-footnote">
        <Icon name="info" size={15} />
        This demonstration profile uses sample information. Only your care team (Admin) can modify official medical conditions and assigned doctor details.
      </p>
    </>
  );
}

function NotificationsScreen({ patient, data, setData, notify }) {
  const [filter, setFilter] = useState("All");
  const allForPatient = data.notifications.filter((item) => item.patientId === patient.id);
  const unreadCount = allForPatient.filter((item) => !item.read).length;
  const notifications = allForPatient.filter(
    (item) => filter === "All" || item.category === filter,
  );
  const categories = [
    "All",
    "Medicine Reminder",
    "Medical Camp",
    "Doctor Announcement",
    "Health Update",
    "General Announcement",
    "Emergency Alert",
  ];

  const markAllRead = () => {
    setData((current) => ({
      ...current,
      notifications: current.notifications.map((item) =>
        item.patientId === patient.id ? { ...item, read: true } : item,
      ),
    }));
    notify("All notifications marked as read.");
  };

  return (
    <>
      <PageTitle
        eyebrow="YOUR CARE TEAM"
        title="Notifications"
        subtitle="Updates and reminders shared with you."
        action={
          <ActionButton
            variant="outline"
            size="small"
            disabled={unreadCount === 0}
            onClick={markAllRead}
          >
            Mark all read
          </ActionButton>
        }
      />
      <div className="filter-scroll">
        {categories.map((category) => (
          <button
            type="button"
            className={`filter-chip ${filter === category ? "is-active" : ""}`}
            key={category}
            onClick={() => setFilter(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="notification-list">
        {notifications.length ? (
          notifications.map((item) => (
            <article className={`notification-card ${item.read ? "is-read" : ""}`} key={item.id}>
              <span
                className={`notification-mark notification-mark--${
                  item.category === "Medicine Reminder"
                    ? "teal"
                    : item.category === "Emergency Alert"
                      ? "red"
                      : "blue"
                }`}
              >
                <Icon
                  name={
                    item.category === "Medicine Reminder"
                      ? "pill"
                      : item.category === "Medical Camp"
                        ? "camp"
                        : item.category === "Emergency Alert"
                          ? "alert"
                          : "bell"
                  }
                />
              </span>
              <div className="notification-card-copy">
                <div className="notification-card-title">
                  <h3>{item.title}</h3>
                  {!item.read ? <span className="unread-dot" aria-label="Unread" /> : null}
                </div>
                <p>{item.message}</p>
                <div className="notification-card-meta">
                  <span>{item.category}</span>
                  <span>
                    {formatDate(item.date)} · {formatTime(item.time)}
                  </span>
                </div>
                <div className="notification-actions">
                  {!item.read ? (
                    <button
                      type="button"
                      className="text-link"
                      onClick={() =>
                        setData((current) => ({
                          ...current,
                          notifications: current.notifications.map((notice) =>
                            notice.id === item.id ? { ...notice, read: true } : notice,
                          ),
                        }))
                      }
                    >
                      Mark as read
                    </button>
                  ) : (
                    <span className="muted-inline">Read</span>
                  )}
                  <button
                    type="button"
                    className="text-link text-link--danger"
                    onClick={() => {
                      setData((current) => ({
                        ...current,
                        notifications: current.notifications.filter(
                          (notice) => notice.id !== item.id,
                        ),
                      }));
                      notify("Notification removed.");
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <EmptyState
            icon="bell"
            title="No updates here"
            detail="Your care team’s messages will appear in this list."
          />
        )}
      </div>
    </>
  );
}

function ContactsScreen({ patient, setData, notify }) {
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({ name: "", relationship: "", phone: "", primary: false });
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const contacts = patient.emergencyContacts || [];

  const openForm = (contact) => {
    setFormError("");
    setEditing(contact?.id || "new");
    setDraft(
      contact
        ? { ...contact }
        : { name: "", relationship: "", phone: "", primary: contacts.length === 0 },
    );
  };

  const save = (event) => {
    event.preventDefault();
    const cleanName = draft.name.trim();
    const cleanPhone = draft.phone.trim();
    const digits = cleanPhone.replace(/\D/g, "");
    if (!cleanName) {
      setFormError("Please enter a contact name.");
      return;
    }
    if (digits.length < 7) {
      setFormError("Please enter a valid mobile number with at least 7 digits.");
      return;
    }

    setData((current) => ({
      ...current,
      patients: current.patients.map((item) => {
        if (item.id !== patient.id) return item;
        const remaining = (item.emergencyContacts || [])
          .filter((contact) => contact.id !== (editing === "new" ? "" : editing))
          .map((contact) => ({
            ...contact,
            primary: draft.primary ? false : contact.primary,
          }));
        const nextContact = {
          ...draft,
          id: editing === "new" ? `ec-${Date.now()}` : editing,
          name: cleanName,
          relationship: draft.relationship.trim() || "Family / Caregiver",
          phone: cleanPhone,
          primary: Boolean(draft.primary) || remaining.length === 0,
        };
        return { ...item, emergencyContacts: [...remaining, nextContact] };
      }),
    }));
    notify(editing === "new" ? "Emergency contact added." : "Emergency contact updated.");
    setEditing(null);
  };

  const remove = () => {
    setData((current) => ({
      ...current,
      patients: current.patients.map((item) => {
        if (item.id !== patient.id) return item;
        const filtered = item.emergencyContacts.filter((contact) => contact.id !== deleting);
        if (filtered.length > 0 && !filtered.some((c) => c.primary)) {
          filtered[0] = { ...filtered[0], primary: true };
        }
        return { ...item, emergencyContacts: filtered };
      }),
    }));
    setDeleting(null);
    notify("Emergency contact removed.");
  };

  const makePrimary = (contactId) => {
    setData((current) => ({
      ...current,
      patients: current.patients.map((item) =>
        item.id === patient.id
          ? {
              ...item,
              emergencyContacts: item.emergencyContacts.map((contact) => ({
                ...contact,
                primary: contact.id === contactId,
              })),
            }
          : item,
      ),
    }));
    notify("Primary emergency contact updated.");
  };

  return (
    <>
      <PageTitle
        eyebrow="YOUR SAFETY CIRCLE"
        title="Emergency contacts"
        subtitle="People you may want your care team to reach in an emergency."
        action={
          <ActionButton icon="plus" size="small" onClick={() => openForm(null)}>
            Add contact
          </ActionButton>
        }
      />
      <div className="safety-note">
        <Icon name="info" size={17} />
        <p>
          Calls and emergency notifications are simulated in this prototype. No external message is sent automatically.
        </p>
      </div>
      <div className="contact-list">
        {contacts.length ? (
          contacts.map((contact) => (
            <article className="contact-card" key={contact.id}>
              <Avatar name={contact.name} tone="blue" />
              <div className="contact-info">
                <div className="contact-name-row">
                  <h3>{contact.name}</h3>
                  {contact.primary ? <StatusBadge tone="teal">Primary</StatusBadge> : null}
                </div>
                <p>
                  {contact.relationship} · {contact.phone}
                </p>
                <a className="contact-call" href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}>
                  <Icon name="call" size={14} />
                  Call contact
                </a>
              </div>
              <div className="contact-tools">
                <IconButton
                  label={`Edit ${contact.name}`}
                  icon="edit"
                  onClick={() => openForm(contact)}
                />
                <IconButton
                  label={`Delete ${contact.name}`}
                  icon="trash"
                  onClick={() => setDeleting(contact.id)}
                />
              </div>
              {!contact.primary ? (
                <button
                  type="button"
                  className="primary-link"
                  onClick={() => makePrimary(contact.id)}
                >
                  Make primary
                </button>
              ) : null}
            </article>
          ))
        ) : (
          <EmptyState
            icon="users"
            title="No emergency contacts yet"
            detail="Add someone you trust to your safety circle."
            action={
              <ActionButton icon="plus" onClick={() => openForm(null)}>
                Add a contact
              </ActionButton>
            }
          />
        )}
      </div>

      <Modal
        open={Boolean(editing)}
        title={editing === "new" ? "Add emergency contact" : "Edit contact"}
        onClose={() => setEditing(null)}
        footer={
          <>
            <ActionButton variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </ActionButton>
            <ActionButton type="submit" form="contact-form">
              {editing === "new" ? "Save contact" : "Save changes"}
            </ActionButton>
          </>
        }
      >
        <form id="contact-form" className="form-stack" onSubmit={save} noValidate>
          <Field
            label="Contact name"
            value={draft.name}
            onChange={(value) => setDraft({ ...draft, name: value })}
            required
            placeholder="e.g. Anjali Bhat"
          />
          <Field
            label="Relationship"
            value={draft.relationship}
            onChange={(value) => setDraft({ ...draft, relationship: value })}
            placeholder="e.g. Wife / Daughter"
          />
          <Field
            label="Mobile number"
            value={draft.phone}
            onChange={(value) => setDraft({ ...draft, phone: value })}
            required
            type="tel"
            placeholder="+91 98..."
          />
          <label className="check-field">
            <input
              type="checkbox"
              checked={Boolean(draft.primary)}
              onChange={(event) => setDraft({ ...draft, primary: event.target.checked })}
            />
            <span>Set as primary emergency contact</span>
          </label>
          {formError ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleting)}
        title="Remove this contact?"
        message="This will remove the contact from your safety circle in this demo."
        confirmLabel="Remove contact"
        cancelLabel="Keep contact"
        onConfirm={remove}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

function SafetyScreen({ patient, data, setData, go, notify }) {
  const [pendingType, setPendingType] = useState(null);
  const [shareLocation, setShareLocation] = useState(true);
  const [latestAlert, setLatestAlert] = useState(null);
  const contacts = patient.emergencyContacts || [];
  const location = `Near ${patient.address.split(",")[0]}, Mumbai (demo location)`;
  const alerts = data.alerts.filter((alert) => alert.patientId === patient.id);
  const activeAlerts = alerts.filter((alert) => alert.status !== "Resolved");

  const trigger = () => {
    const created = createEmergencyAlert({
      setData,
      patient,
      alertType: pendingType,
      location,
      shareLocation,
    });
    setPendingType(null);
    setLatestAlert(created);
    notify("Emergency alert triggered · simulation only.");
  };

  const markSafe = () => {
    const now = new Date();
    const date = now.toISOString().slice(0, 10);
    const time = now.toTimeString().slice(0, 5);
    setData((current) => ({
      ...current,
      alerts: current.alerts.map((alert) =>
        alert.patientId === patient.id && alert.status !== "Resolved"
          ? { ...alert, status: "Resolved" }
          : alert,
      ),
      notifications: [
        {
          id: `note-${Date.now()}`,
          patientId: patient.id,
          title: "Patient checked in safe",
          message: `${patient.name} marked "I'm Safe". Simulated emergency status cleared.`,
          category: "Health Update",
          date,
          time,
          read: false,
        },
        ...current.notifications,
      ],
    }));
    setLatestAlert(null);
    notify("Marked as safe · active alerts resolved in this demo.");
  };

  return (
    <>
      <PageTitle
        eyebrow="PATIENT SAFETY"
        title="Emergency support"
        subtitle="A manual alert can help your circle know you may need help."
      />
      <section className="emergency-hero">
        <div className="emergency-icon">
          <Icon name="shield" size={24} />
        </div>
        <p className="eyebrow">SIMULATED SAFETY TOOLS · PHASE 1 MANUAL</p>
        <h2>Your safety circle is here</h2>
        <p>Choose an alert only when you need it. Nothing is sent outside this demonstration app.</p>

        <div className="location-strip">
          <div>
            <span>
              <Icon name="location" size={16} />
              Mock GPS location · {shareLocation ? "Sharing enabled" : "Sharing paused"}
            </span>
            <strong>{shareLocation ? location : "Mock location hidden by patient"}</strong>
          </div>
          <label className="check-field sos-location-toggle">
            <input
              type="checkbox"
              checked={shareLocation}
              onChange={(event) => setShareLocation(event.target.checked)}
            />
            <span>Share mock location</span>
          </label>
        </div>

        <div className="safety-action-stack">
          <ActionButton
            variant="danger"
            size="large"
            icon="alert"
            onClick={() => setPendingType("Manual SOS")}
          >
            Emergency SOS
          </ActionButton>
          <ActionButton
            variant="outline"
            size="large"
            icon="alert"
            onClick={() => setPendingType("Fall-risk alert")}
          >
            I have fallen
          </ActionButton>
          <ActionButton
            variant="quiet"
            size="large"
            icon="check"
            onClick={markSafe}
          >
            I’m safe{activeAlerts.length ? ` (${activeAlerts.length} active)` : ""}
          </ActionButton>
        </div>
        <p className="small-disclaimer">
          Manual alerts only · no live GPS tracking, SMS/WhatsApp delivery, wearables, or automatic fall detection sensors are connected.
        </p>
      </section>

      {latestAlert ? (
        <TriggeredAlertCard
          alert={latestAlert}
          patient={patient}
          contacts={contacts}
          onDismiss={() => setLatestAlert(null)}
        />
      ) : null}

      <section className="safety-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR SAFETY CIRCLE</p>
            <h2>Emergency contacts</h2>
          </div>
          <button type="button" className="text-link" onClick={() => go("contacts")}>
            Manage <Icon name="arrow" size={15} />
          </button>
        </div>
        {contacts.map((contact) => (
          <div className="safety-contact" key={contact.id}>
            <Avatar name={contact.name} size="small" />
            <div>
              <strong>{contact.name}</strong>
              <small>
                {contact.relationship}
                {contact.primary ? " · Primary" : ""}
              </small>
            </div>
            <a
              href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}
              className="icon-button"
              aria-label={`Call ${contact.name}`}
            >
              <Icon name="call" size={17} />
            </a>
          </div>
        ))}
        {contacts.length === 0 ? (
          <p className="muted-inline">
            Add an emergency contact in Emergency contacts to complete your safety circle.
          </p>
        ) : null}
      </section>

      <section className="safety-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">RECENT ACTIVITY</p>
            <h2>Alert history</h2>
          </div>
        </div>
        {alerts.length ? (
          alerts.map((alert) => (
            <article className="alert-history-card" key={alert.id}>
              <span className="alert-history-icon">
                <Icon name="alert" size={17} />
              </span>
              <div>
                <strong>{alert.type}</strong>
                <small>
                  {formatDate(alert.date)} · {formatTime(alert.time)}
                </small>
                <p>
                  <Icon name="location" size={13} />
                  {alert.location}
                </p>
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
            </article>
          ))
        ) : (
          <EmptyState
            icon="shield"
            title="No alerts recorded"
            detail="Your manual alert history will appear here."
          />
        )}
      </section>

      <SosConfirmModal
        pendingType={pendingType}
        patient={patient}
        location={location}
        shareLocation={shareLocation}
        onCancel={() => setPendingType(null)}
        onConfirm={trigger}
      />
    </>
  );
}

function MoreScreen({ go, patient, data, onLogout }) {
  const groups = [
    {
      title: "Your care",
      items: [
        { label: "Health profile", detail: "Conditions and treating doctor", icon: "heart", section: "profile" },
        { label: "Medicine schedule", detail: "Your daily treatment plan", icon: "pill", section: "medicines" },
        { label: "Medical camps", detail: "Local care and screening", icon: "camp", section: "camps" },
        { label: "Notifications", detail: "Updates from your care team", icon: "bell", section: "notifications" },
      ],
    },
    {
      title: "Safety & account",
      items: [
        { label: "Emergency contacts", detail: "Manage your safety circle", icon: "users", section: "contacts" },
        { label: "Emergency support", detail: "Manual SOS and fall alerts", icon: "shield", section: "safety" },
      ],
    },
  ];

  return (
    <>
      <PageTitle
        eyebrow="MORE FOR YOU"
        title="Your care, together"
        subtitle="The details and support connected to your care."
      />
      <div className="more-profile">
        <Avatar name={patient.name} size="large" />
        <div>
          <strong>{patient.name}</strong>
          <span>Patient ID · {patient.id}</span>
        </div>
        <StatusBadge tone={patient.healthStatus === "Stable" ? "success" : "warning"}>
          {patient.healthStatus}
        </StatusBadge>
      </div>
      {groups.map((group) => (
        <section className="more-group" key={group.title}>
          <p className="eyebrow">{group.title}</p>
          {group.items.map((item) => (
            <button className="more-link" type="button" key={item.label} onClick={() => go(item.section)}>
              <span className="more-icon">
                <Icon name={item.icon} />
              </span>
              <span className="more-link-copy">
                <strong>{item.label}</strong>
                <small>{item.detail}</small>
              </span>
              <Icon name="arrow" size={17} />
            </button>
          ))}
        </section>
      ))}
      <div className="demo-note">
        <Icon name="info" size={16} />
        <p>
          {data.settings.businessName} · {data.settings.address} ({data.settings.phone}). Sample data for demonstration only.
        </p>
      </div>
      <ActionButton variant="outline" icon="logout" className="logout-button" onClick={onLogout}>
        Log out
      </ActionButton>
    </>
  );
}

export function PatientScreens({
  section,
  sectionIntent,
  patient,
  data,
  setData,
  go,
  notify,
  onLogout,
}) {
  if (section === "home")
    return <HomeScreen patient={patient} data={data} setData={setData} go={go} notify={notify} />;
  if (section === "camps")
    return <CampsScreen patient={patient} data={data} setData={setData} notify={notify} />;
  if (section === "medicines")
    return <MedicinesScreen patient={patient} data={data} setData={setData} notify={notify} />;
  if (section === "profile")
    return <ProfileScreen patient={patient} data={data} sectionIntent={sectionIntent} />;
  if (section === "notifications")
    return <NotificationsScreen patient={patient} data={data} setData={setData} notify={notify} />;
  if (section === "contacts")
    return <ContactsScreen patient={patient} setData={setData} notify={notify} />;
  if (section === "safety")
    return <SafetyScreen patient={patient} data={data} setData={setData} go={go} notify={notify} />;
  return <MoreScreen go={go} patient={patient} data={data} onLogout={onLogout} />;
}
