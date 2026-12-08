export const demoPatientCredentials = {
  email: "ramprasad.bhat@example.com",
  otp: "123456",
  password: "Patient123",
};
export const demoAdminCredentials = { email: "admin@medielixir.com", password: "Admin123" };

export function authenticatePatient(
  email,
  credential,
  method = "otp",
  expectedPassword = demoPatientCredentials.password,
) {
  if (email.trim().toLowerCase() !== demoPatientCredentials.email) return false;
  if (method === "password") return credential === expectedPassword;
  return credential.trim() === demoPatientCredentials.otp;
}

export function authenticateAdmin(email, password, expectedPassword = demoAdminCredentials.password) {
  return email.trim().toLowerCase() === demoAdminCredentials.email && password === expectedPassword;
}

export const initialDoctors = [
  { id: "doc-01", name: "Dr. Meera Iyer", specialty: "General Medicine", qualification: "MBBS, MD", phone: "+91 98201 44120", email: "meera.iyer@medielixir.com", clinic: "Harbour Health Clinic, Bandra West", experience: "12 years", availability: "Mon–Fri · 9:00 AM–5:00 PM" },
  { id: "doc-02", name: "Dr. Arjun Deshmukh", specialty: "Cardiology", qualification: "MBBS, DM Cardiology", phone: "+91 98203 55231", email: "arjun.d@medielixir.com", clinic: "CityCare Hospital, Andheri East", experience: "15 years", availability: "Tue–Sat · 10:00 AM–6:00 PM" },
  { id: "doc-03", name: "Dr. Sana Merchant", specialty: "Endocrinology", qualification: "MBBS, MD, DM", phone: "+91 98205 11864", email: "sana.m@medielixir.com", clinic: "Wellness Centre, Dadar West", experience: "9 years", availability: "Mon, Wed, Fri · 8:30 AM–2:00 PM" },
  { id: "doc-04", name: "Dr. Rohan Kulkarni", specialty: "Family Medicine", qualification: "MBBS, DNB", phone: "+91 98207 73428", email: "rohan.k@medielixir.com", clinic: "Medielixir Care, Kurla West", experience: "8 years", availability: "Mon–Sat · 11:00 AM–7:00 PM" },
];

export const initialPatients = [
  { id: "MED-26001", name: "Ramprasad Krishnaraj Bhat", dob: "1958-04-19", age: 68, gender: "Male", phone: "9876543210", email: "ramprasad.bhat@example.com", address: "Bandra West, Mumbai, Maharashtra", bloodGroup: "O+", conditions: ["Hypertension", "Type 2 diabetes"], allergies: ["Sulfa drugs"], history: ["Type 2 diabetes · 2018", "Hypertension · 2015"], notes: "Monitor blood pressure and fasting glucose at regular intervals.", doctorId: "doc-01", healthStatus: "Monitoring", emergencyContacts: [{ id: "ec-01", name: "Anjali Bhat", relationship: "Wife", phone: "+91 98200 31452", primary: true }, { id: "ec-02", name: "Nikhil Bhat", relationship: "Son", phone: "+91 98202 87410", primary: false }] },
  { id: "MED-26002", name: "Asha Nair", dob: "1974-09-11", age: 52, gender: "Female", phone: "9820117842", email: "asha.nair@example.com", address: "Powai, Mumbai, Maharashtra", bloodGroup: "B+", conditions: ["Hypothyroidism"], allergies: ["None known"], history: ["Hypothyroidism · 2021"], notes: "Annual thyroid review due.", doctorId: "doc-03", healthStatus: "Stable", emergencyContacts: [{ id: "ec-03", name: "Vijay Nair", relationship: "Husband", phone: "+91 98203 21882", primary: true }] },
  { id: "MED-26003", name: "Vikram Patil", dob: "1967-02-26", age: 59, gender: "Male", phone: "9820346261", email: "vikram.patil@example.com", address: "Andheri East, Mumbai, Maharashtra", bloodGroup: "A+", conditions: ["Coronary artery disease"], allergies: ["Penicillin"], history: ["Angioplasty · 2022"], notes: "Cardiology follow-up every six months.", doctorId: "doc-02", healthStatus: "Monitoring", emergencyContacts: [{ id: "ec-04", name: "Kavita Patil", relationship: "Wife", phone: "+91 98204 77201", primary: true }] },
  { id: "MED-26004", name: "Farida Shaikh", dob: "1983-07-08", age: 43, gender: "Female", phone: "9820569215", email: "farida.shaikh@example.com", address: "Kurla West, Mumbai, Maharashtra", bloodGroup: "AB+", conditions: ["Migraine"], allergies: ["None known"], history: ["Migraine · 2019"], notes: "Keep a symptom diary for the next appointment.", doctorId: "doc-04", healthStatus: "Stable", emergencyContacts: [{ id: "ec-05", name: "Yusuf Shaikh", relationship: "Brother", phone: "+91 98206 54011", primary: true }] },
  { id: "MED-26005", name: "Suresh Menon", dob: "1953-12-02", age: 72, gender: "Male", phone: "9820719054", email: "suresh.menon@example.com", address: "Dadar West, Mumbai, Maharashtra", bloodGroup: "A-", conditions: ["Hypertension", "Arthritis"], allergies: ["Aspirin"], history: ["Knee replacement · 2020"], notes: "Review mobility and pain management at next camp.", doctorId: "doc-01", healthStatus: "Monitoring", emergencyContacts: [{ id: "ec-06", name: "Lakshmi Menon", relationship: "Daughter", phone: "+91 98208 10325", primary: true }] },
  { id: "MED-26006", name: "Priya Desai", dob: "1990-05-30", age: 36, gender: "Female", phone: "9820911603", email: "priya.desai@example.com", address: "Vile Parle East, Mumbai, Maharashtra", bloodGroup: "O-", conditions: ["Asthma"], allergies: ["Dust mites"], history: ["Asthma · childhood"], notes: "Inhaler technique reviewed at last visit.", doctorId: "doc-04", healthStatus: "Stable", emergencyContacts: [{ id: "ec-07", name: "Karan Desai", relationship: "Partner", phone: "+91 98210 64750", primary: true }] },
  { id: "MED-26007", name: "Imran Qureshi", dob: "1978-10-17", age: 48, gender: "Male", phone: "9821128274", email: "imran.q@example.com", address: "Malad West, Mumbai, Maharashtra", bloodGroup: "B-", conditions: ["Type 2 diabetes"], allergies: ["None known"], history: ["Type 2 diabetes · 2020"], notes: "Nutrition counselling requested.", doctorId: "doc-03", healthStatus: "Monitoring", emergencyContacts: [{ id: "ec-08", name: "Sara Qureshi", relationship: "Wife", phone: "+91 98212 93641", primary: true }] },
  { id: "MED-26008", name: "Kavita Rao", dob: "1962-01-05", age: 64, gender: "Female", phone: "9821343098", email: "kavita.rao@example.com", address: "Chembur East, Mumbai, Maharashtra", bloodGroup: "AB-", conditions: ["Osteoporosis"], allergies: ["Latex"], history: ["Osteoporosis · 2023"], notes: "Discuss bone density screening at next review.", doctorId: "doc-02", healthStatus: "Stable", emergencyContacts: [{ id: "ec-09", name: "Amit Rao", relationship: "Son", phone: "+91 98214 77853", primary: true }] },
];

export const initialCamps = [
  { id: "camp-01", name: "Heart & Wellness Day", category: "Cardiology", date: "2026-12-15", startTime: "09:00", endTime: "13:00", venue: "Bandra Community Hall", address: "Hill Road, Bandra West, Mumbai 400050", description: "A friendly heart-health check-in with our clinical team.", services: ["Blood pressure", "ECG screening", "Doctor consultation"], doctorId: "doc-02", registeredPatientIds: ["MED-26001", "MED-26003"], status: "Open" },
  { id: "camp-02", name: "Diabetes Care Clinic", category: "Diabetes", date: "2026-12-20", startTime: "08:30", endTime: "12:30", venue: "Powai Health Centre", address: "Hiranandani Gardens, Powai, Mumbai 400076", description: "Practical support for day-to-day diabetes management.", services: ["Blood glucose", "Diet advice", "Foot screening"], doctorId: "doc-03", registeredPatientIds: ["MED-26001", "MED-26002", "MED-26007"], status: "Open" },
  { id: "camp-03", name: "Family Health Check-up", category: "General Health", date: "2027-01-09", startTime: "10:00", endTime: "15:00", venue: "Kurla Civic Centre", address: "LBS Road, Kurla West, Mumbai 400070", description: "Preventive screening and a conversation about your health.", services: ["General check-up", "Eye screening", "Health counselling"], doctorId: "doc-04", registeredPatientIds: [], status: "Open" },
  { id: "camp-04", name: "Healthy Joints Workshop", category: "Mobility", date: "2026-11-18", startTime: "09:30", endTime: "12:00", venue: "Dadar Wellness Hall", address: "Dadar West, Mumbai 400028", description: "Movement advice and joint-health consultations.", services: ["Mobility check", "Exercise guidance", "Doctor consultation"], doctorId: "doc-01", registeredPatientIds: ["MED-26005"], status: "Completed" },
  { id: "camp-05", name: "Breathing Well Camp", category: "Respiratory", date: "2026-11-05", startTime: "10:00", endTime: "13:00", venue: "Vile Parle Sports Club", address: "Vile Parle East, Mumbai 400057", description: "Respiratory health support for the local community.", services: ["Peak flow check", "Inhaler review", "Consultation"], doctorId: "doc-04", registeredPatientIds: ["MED-26006"], status: "Completed" },
];

export const initialMedicines = [
  { id: "med-01", patientId: "MED-26001", name: "Metformin", dosage: "500 mg", frequency: "Twice daily", schedule: ["08:00", "20:00"], startDate: "2026-10-01", endDate: "2027-03-31", instructions: "Take with food", doctorId: "doc-01", active: true, todayStatus: { "08:00": "Upcoming", "20:00": "Upcoming" } },
  { id: "med-02", patientId: "MED-26001", name: "Amlodipine", dosage: "5 mg", frequency: "Once daily", schedule: ["09:00"], startDate: "2026-09-15", endDate: "2027-03-15", instructions: "Take after breakfast", doctorId: "doc-01", active: true, todayStatus: { "09:00": "Upcoming" } },
  { id: "med-03", patientId: "MED-26001", name: "Vitamin D3", dosage: "1000 IU", frequency: "Once daily", schedule: ["14:00"], startDate: "2026-10-10", endDate: "2027-01-10", instructions: "Take with lunch", doctorId: "doc-01", active: true, todayStatus: { "14:00": "Taken" } },
  { id: "med-04", patientId: "MED-26002", name: "Levothyroxine", dosage: "50 mcg", frequency: "Once daily", schedule: ["07:00"], startDate: "2026-08-01", endDate: "2027-02-01", instructions: "Take before breakfast", doctorId: "doc-03", active: true, todayStatus: { "07:00": "Taken" } },
  { id: "med-05", patientId: "MED-26002", name: "Calcium carbonate", dosage: "500 mg", frequency: "Once daily", schedule: ["20:00"], startDate: "2026-08-01", endDate: "2027-02-01", instructions: "Take with dinner", doctorId: "doc-03", active: true, todayStatus: { "20:00": "Upcoming" } },
  { id: "med-06", patientId: "MED-26003", name: "Atorvastatin", dosage: "20 mg", frequency: "Once daily", schedule: ["21:00"], startDate: "2026-05-15", endDate: "2027-05-15", instructions: "Take in the evening", doctorId: "doc-02", active: true, todayStatus: { "21:00": "Upcoming" } },
  { id: "med-07", patientId: "MED-26003", name: "Aspirin", dosage: "75 mg", frequency: "Once daily", schedule: ["08:00"], startDate: "2026-05-15", endDate: "2027-05-15", instructions: "Take after breakfast", doctorId: "doc-02", active: true, todayStatus: { "08:00": "Taken" } },
  { id: "med-08", patientId: "MED-26004", name: "Sumatriptan", dosage: "50 mg", frequency: "As needed", schedule: ["12:00"], startDate: "2026-07-20", endDate: "2027-01-20", instructions: "Use only when prescribed for migraine", doctorId: "doc-04", active: true, todayStatus: { "12:00": "Upcoming" } },
  { id: "med-09", patientId: "MED-26005", name: "Losartan", dosage: "25 mg", frequency: "Once daily", schedule: ["08:30"], startDate: "2026-06-01", endDate: "2027-06-01", instructions: "Take with water", doctorId: "doc-01", active: true, todayStatus: { "08:30": "Missed" } },
  { id: "med-10", patientId: "MED-26006", name: "Budesonide inhaler", dosage: "200 mcg", frequency: "Twice daily", schedule: ["08:00", "20:00"], startDate: "2026-09-01", endDate: "2027-03-01", instructions: "Rinse mouth after use", doctorId: "doc-04", active: true, todayStatus: { "08:00": "Taken", "20:00": "Upcoming" } },
  { id: "med-11", patientId: "MED-26007", name: "Metformin", dosage: "500 mg", frequency: "Twice daily", schedule: ["08:00", "20:00"], startDate: "2026-08-10", endDate: "2027-02-10", instructions: "Take with meals", doctorId: "doc-03", active: true, todayStatus: { "08:00": "Upcoming", "20:00": "Upcoming" } },
  { id: "med-12", patientId: "MED-26008", name: "Alendronate", dosage: "70 mg", frequency: "Once weekly", schedule: ["09:00"], startDate: "2026-09-01", endDate: "2027-09-01", instructions: "Take with water before food", doctorId: "doc-02", active: true, todayStatus: { "09:00": "Taken" } },
];

export const initialNotifications = [
  { id: "note-01", patientId: "MED-26001", title: "Morning medicine reminder", message: "Your Metformin is scheduled for 8:00 AM. Take it with food as prescribed.", category: "Medicine Reminder", date: "2026-12-08", time: "07:45", read: false },
  { id: "note-02", patientId: "MED-26001", title: "Heart & Wellness Day", message: "You are invited to our health camp on 15 December at Bandra Community Hall.", category: "Medical Camp", date: "2026-12-07", time: "16:30", read: false },
  { id: "note-03", patientId: "MED-26001", title: "A note from Dr. Meera", message: "Please bring your recent blood pressure readings to your next review.", category: "Doctor Announcement", date: "2026-12-05", time: "11:10", read: true },
  { id: "note-04", patientId: "MED-26001", title: "Health profile updated", message: "Your care team reviewed your health notes. Please contact the clinic with questions.", category: "Health Update", date: "2026-12-02", time: "09:20", read: true },
  { id: "note-05", patientId: "MED-26002", title: "Evening medicine reminder", message: "Your Calcium carbonate is scheduled for 8:00 PM.", category: "Medicine Reminder", date: "2026-12-08", time: "19:45", read: false },
  { id: "note-06", patientId: "MED-26003", title: "Cardiology review", message: "Your care team recommends booking your next follow-up.", category: "Doctor Announcement", date: "2026-12-06", time: "10:00", read: false },
  { id: "note-07", patientId: "MED-26004", title: "Camp registration confirmed", message: "Your place at Family Health Check-up is confirmed.", category: "Medical Camp", date: "2026-12-03", time: "13:15", read: true },
  { id: "note-08", patientId: "MED-26005", title: "Care team update", message: "Your health notes are ready to review with your doctor.", category: "Health Update", date: "2026-12-01", time: "08:00", read: true },
  { id: "note-09", patientId: "MED-26006", title: "Inhaler reminder", message: "Your evening inhaler is scheduled for 8:00 PM.", category: "Medicine Reminder", date: "2026-12-08", time: "19:30", read: false },
  { id: "note-10", patientId: "MED-26007", title: "Welcome to Medielixir", message: "Your care team is here to support your health journey.", category: "General Announcement", date: "2026-11-29", time: "09:00", read: true },
];

export const initialAlerts = [
  { id: "alert-01", patientId: "MED-26001", type: "Manual SOS", date: "2026-11-24", time: "10:18", location: "Near Bandra West, Mumbai (demo location)", status: "Resolved" },
  { id: "alert-02", patientId: "MED-26003", type: "Fall-risk alert", date: "2026-11-16", time: "15:42", location: "Andheri East, Mumbai (demo location)", status: "Acknowledged" },
  { id: "alert-03", patientId: "MED-26005", type: "Manual SOS", date: "2026-11-10", time: "08:06", location: "Dadar West, Mumbai (demo location)", status: "Resolved" },
  { id: "alert-04", patientId: "MED-26008", type: "Fall-risk alert", date: "2026-10-30", time: "12:14", location: "Chembur East, Mumbai (demo location)", status: "Active" },
];

export function makeInitialData() {
  return {
    patients: initialPatients.map((patient) => ({ ...patient, conditions: [...patient.conditions], allergies: [...patient.allergies], history: [...patient.history], emergencyContacts: patient.emergencyContacts.map((contact) => ({ ...contact })) })),
    doctors: initialDoctors.map((doctor) => ({ ...doctor })),
    camps: initialCamps.map((camp) => ({ ...camp, services: [...camp.services], registeredPatientIds: [...camp.registeredPatientIds] })),
    medicines: initialMedicines.map((medicine) => ({ ...medicine, schedule: [...medicine.schedule], todayStatus: { ...medicine.todayStatus } })),
    notifications: initialNotifications.map((notification) => ({ ...notification })),
    alerts: initialAlerts.map((alert) => ({ ...alert })),
    settings: { businessName: "Medielixir", tagline: "Mumbai Community Care & Safety", email: "support@medielixir.com", phone: "9876543210", address: "Mumbai, Maharashtra, India", adminName: "Medielixir Care Team", demoPassword: "Admin123", medicineAlerts: true, campUpdates: true, emergencyAlerts: true },
  };
}