# Medielixir Care Companion

copy this repo:
https://github.com/sharik10ahmed/medielixir-care-companion-fb0818bc
and finish it
initial prompt was:

PROJECT: MEDIELIXIR – PATIENT HEALTHCARE & SAFETY APPLICATION

Act as a senior UI/UX designer and expert React frontend developer.

Build a complete, modern, professional, mobile-first healthcare application for Medielixir, a healthcare service provider based in Mumbai, Maharashtra, India.

The application must include two separate interfaces:
1. Patient / Caregiver Mobile Application
2. Admin Panel / Doctor's Office Management Portal

The Admin Panel must control and manage most of the content, patient information, medication reminders, doctor details, medical camps, emergency settings and notifications displayed in the patient application.

1. CLIENT INFORMATION

Business Name: Medielixir

Client Name: RAMPRASAD KRISHNARAJ BHAT

Location: Mumbai, Maharashtra, India

Contact Number: 9876543210

Email: support@medielixir.com

Business Category: Healthcare Services / Medical Camps / Patient Care / Health Monitoring.

2. STRICT TECHNOLOGY REQUIREMENTS

Use ONLY:

- React
- Vite
- Tailwind CSS
- JavaScript
- React useState, useEffect and other built-in React hooks when necessary.

IMPORTANT RESTRICTIONS:

- Do not use Next.js.
- Do not use TypeScript.
- Do not use Node.js backend.
- Do not use Express.
- Do not use Supabase.
- Do not use Firebase.
- Do not use MongoDB or any database.
- Do not use APIs.
- Do not use external UI component libraries.
- Do not use Material UI.
- Do not use Bootstrap.
- Do not use Shadcn UI.
- Do not use Ant Design.
- Do not use external icon libraries.
- Do not use any additional technology or libraries.

Use standard React components, Tailwind CSS classes and standard CSS only.

All application data must be stored in local JavaScript mock data.

Use React state to simulate adding, editing, deleting, updating and managing records.

Changes made in the Admin Panel must immediately reflect in the Patient Application during the same running session using shared React state or a common mock data store.

No actual database or backend is required.

This is a frontend-only functional prototype.

3. DESIGN SYSTEM & BRAND IDENTITY

Create a premium, trustworthy, modern healthcare design.

Brand Colors:

- Primary Medical Teal: #0D9488
- Deep Navy: #123047
- Secondary Teal: #14B8A6
- Light Teal Background: #E8F7F5
- Main Background: #F5F8FA
- White: #FFFFFF
- Text Primary: #183247
- Text Secondary: #718096
- Success Green: #16A34A
- Warning Orange: #F59E0B
- Emergency Red: #DC2626
- Border Color: #E5EAF0

Design Guidelines:

- Clean healthcare branding.
- Premium and minimal UI.
- Rounded cards.
- Soft shadows.
- Comfortable spacing.
- Professional typography.
- Clear visual hierarchy.
- Simple navigation.
- Modern dashboard cards.
- Beautiful empty states.
- Attractive notification badges.
- Smooth hover and click interactions.
- Subtle transitions.
- Consistent colors and spacing.

Create a simple Medielixir wordmark with a healthcare-inspired cross or medical symbol using CSS or inline SVG.

Avoid an overly complicated design.

The overall appearance should resemble a premium healthcare startup application.

4. APPLICATION STRUCTURE

Create two separate application experiences with role-based login.

A. Patient Login
B. Admin Login

Create a welcome/login screen with the Medielixir branding.

Provide two clearly separated login options:

- Continue as Patient
- Admin Login

Create demo authentication using mock credentials and React state.

Demo Patient:
Mobile: 9876543210
OTP: 123456

Demo Admin:
Email: admin@medielixir.com
Password: Admin123

These are demonstration credentials only.

Allow users to log out and switch roles.

Do not implement actual authentication APIs.

PART A: PATIENT MOBILE APPLICATION

The patient application must be designed specifically for mobile phones.

Use a mobile application layout with:

- Top header.
- Profile avatar.
- Notification icon.
- Main content area.
- Fixed bottom navigation.
- Smooth navigation between sections.

Bottom Navigation:

1. Home
2. Medical Camps
3. Medicines
4. Health Profile
5. More

5. PATIENT HOME DASHBOARD

Create a beautiful healthcare dashboard.

Header:
- Medielixir logo.
- Greeting: Good Morning, [Patient Name].
- Patient profile image/avatar.
- Notification icon with unread notification count.

Dashboard Sections:

A. Health Overview

Display:

- Patient Name.
- Patient ID.
- Age.
- Gender.
- Blood Group.
- Assigned Doctor.
- Health Status.

B. Today's Medication

Display medication reminder cards.

Each card should contain:

- Medicine Name.
- Dosage.
- Scheduled Time.
- Instructions.
- Status: Upcoming / Taken / Missed.

Include a Mark as Taken button.

C. Upcoming Medical Camp

Display the next medical camp with:

- Camp Name.
- Date.
- Time.
- Venue.
- Address.
- View Details button.

D. Quick Actions

Create attractive quick-access buttons:

- My Health Profile.
- My Doctor.
- Emergency SOS.
- Emergency Contacts.
- Medicine Schedule.

E. Health Notifications

Display the latest notifications sent by the admin.

F. Emergency SOS Card

Create a visually prominent SOS card with an emergency red accent.

Include:
- Emergency SOS button.
- Emergency contact shortcut.
- Current location sharing option.

When the SOS button is clicked, show an emergency confirmation screen before simulating an alert.

Display a mock location and an alert delivery status.

6. MEDICAL CAMPS MODULE

Create a dedicated Medical Camps page.

Display upcoming and past medical camps.

Each camp card should include:

- Camp Name.
- Medical Category.
- Date.
- Start Time.
- End Time.
- Location.
- Complete Address.
- Description.
- Available Services.
- Registration Status.

Add filters:

- Upcoming.
- Completed.
- All Camps.

Each camp must have a View Details screen.

Add a Register for Camp button.

When clicked, simulate successful registration using React state.

Admin-created or updated camps must immediately reflect here.

7. HEALTH PROFILE MODULE

Create a detailed patient health profile.

Patient Information:

- Full Name.
- Patient ID.
- Date of Birth.
- Age.
- Gender.
- Mobile Number.
- Email.
- Address.
- Blood Group.

Health Information:

- Existing Medical Conditions.
- Allergies.
- Medical History.
- Current Medications.
- Important Health Notes.

Treating Doctor Information:

- Doctor Name.
- Specialization.
- Qualification.
- Hospital / Clinic Name.
- Contact Number.
- Email.
- Doctor Profile Photo or Avatar.

Add a Call Doctor button using a standard telephone link and an Email Doctor button.

Patients should be able to view their information.

Only Admin should be able to modify official medical conditions and assigned doctor information.

8. MEDICATION MANAGEMENT

Create a dedicated Medicines section.

Display:

- Current Medicines.
- Medicine Name.
- Dosage.
- Frequency.
- Start Date.
- End Date.
- Instructions.
- Prescribing Doctor.
- Reminder Schedule.

Create a daily medication timeline.

Example:

08:00 AM – Morning Medicine

02:00 PM – Afternoon Medicine

09:00 PM – Night Medicine

Each medication card should have:

- Mark as Taken.
- Skip.
- View Details.

Show medicine status:

- Upcoming.
- Taken.
- Missed.

Include a medication history section.

Create a medicine reminder notification interface.

IMPORTANT:

Since this is a frontend-only prototype, simulate push notifications using in-app notifications and mock reminder states.

Do not claim that real background push notifications are implemented.

Admin must be able to add, update and remove medications and send medicine-related alerts.

9. NOTIFICATIONS MODULE

Create a notification center.

Notification Categories:

- Medicine Reminders.
- Doctor Alerts.
- Medical Camp Updates.
- Health Updates.
- Emergency Notifications.
- General Announcements.

Each notification should contain:

- Title.
- Message.
- Date.
- Time.
- Notification Type.
- Read / Unread Status.

Add:

- Mark as Read.
- Mark All as Read.
- Delete Notification.

Admin-created notifications should immediately appear in the patient notification center.

10. EMERGENCY CONTACTS MODULE

Create an emergency contacts management screen.

Display emergency contacts as cards.

Each card contains:

- Contact Name.
- Relationship.
- Mobile Number.
- Primary Contact Status.

Actions:

- Add Contact.
- Edit Contact.
- Delete Contact.
- Call Contact.

Allow the patient to select a primary emergency contact.

Use mock data and React state.

11. GPS LOCATION & EMERGENCY SOS

Create an emergency safety interface.

Display:

- Emergency SOS button.
- Patient location.
- GPS sharing status.
- Emergency contact list.
- Emergency alert history.

For this frontend-only prototype:

- Use a clearly labelled mock GPS location.
- Do not claim actual GPS tracking.
- Simulate emergency alert sharing.
- Show confirmation before triggering SOS.
- Display the simulated alert status.
- Provide a cancel option before confirmation.

When SOS is triggered, show:

"Emergency Alert Triggered"

Display:

- Patient Name.
- Emergency Type.
- Mock Location.
- Date and Time.
- Emergency Contacts Notified (Simulation).

Create a Fall-Risk Alert module.

For Phase 1, implement a manual fall emergency button.

Include:

- I Have Fallen button.
- I'm Safe button.
- Emergency contact notification simulation.

IMPORTANT:

Do not implement automatic fall detection or pretend that phone sensors or wearables are connected.

Keep the interface structured so automatic detection can be integrated in a future phase.

PART B: ADMIN PANEL

12. ADMIN PANEL DESIGN

Create a separate Admin Panel with a professional healthcare management interface.

The Admin Panel should also be optimized for mobile use.

Use a clean dashboard layout with:

- Top header.
- Medielixir branding.
- Admin profile.
- Notification icon.
- Navigation menu.
- Dashboard overview.

Create a mobile-friendly side navigation drawer or bottom navigation.

Admin Navigation:

1. Dashboard
2. Patients
3. Doctors
4. Medical Camps
5. Medicines
6. Notifications
7. Emergency Alerts
8. Reports
9. Settings

Every module must have functional buttons and forms.

All records must use mock data.

13. ADMIN DASHBOARD

Create an attractive dashboard displaying:

Statistics Cards:

- Total Patients.
- Active Patients.
- Total Doctors.
- Upcoming Medical Camps.
- Active Medication Reminders.
- Emergency Alerts.

Add:

- Recent Patient Registrations.
- Upcoming Medical Camps.
- Recent Notifications.
- Recent Emergency Alerts.
- Medication Overview.

Use attractive charts or simple CSS-based statistics. Do not install any chart library.

Include a quick-action section:

- Add New Patient.
- Add Doctor.
- Schedule Medical Camp.
- Send Medicine Reminder.
- Send Notification.

14. PATIENT MANAGEMENT

Create a complete patient management module.

Admin can:

- Add New Patient.
- View Patient Details.
- Edit Patient Details.
- Delete Patient.
- Search Patients.
- Filter Patients.
- Assign Doctor.
- Update Health Conditions.
- Update Blood Group.
- Update Allergies.
- Update Medical History.
- Update Emergency Contacts.

Patient Form Fields:

- Full Name.
- Patient ID.
- Date of Birth.
- Gender.
- Mobile Number.
- Email.
- Address.
- Blood Group.
- Medical Conditions.
- Allergies.
- Medical History.
- Assigned Doctor.
- Emergency Contact.

Create a detailed patient profile screen.

Include separate tabs or sections:

- Personal Information.
- Health Information.
- Doctor Information.
- Medicines.
- Emergency Contacts.

All admin changes should reflect in the corresponding patient application.

15. DOCTOR MANAGEMENT

Create a Doctor Management module.

Admin can:

- Add Doctor.
- Edit Doctor.
- Delete Doctor.
- View Doctor Profile.
- Assign Doctor to Patients.

Doctor Form Fields:

- Doctor Name.
- Specialization.
- Qualification.
- Mobile Number.
- Email.
- Hospital / Clinic.
- Experience.
- Availability.
- Profile Image or Avatar.

Display a searchable doctor list.

16. MEDICAL CAMP MANAGEMENT

Admin should have complete control over medical camp schedules.

Features:

- Create Medical Camp.
- Edit Medical Camp.
- Delete Medical Camp.
- View Camp Details.
- Manage Camp Registrations.
- Update Camp Status.

Camp Form:

- Camp Name.
- Medical Category.
- Description.
- Date.
- Start Time.
- End Time.
- Venue.
- Full Address.
- Available Services.
- Assigned Doctor.
- Registration Status.

Add a patient selection or registration management section.

When the admin creates or updates a medical camp, the changes should immediately appear in the Patient App.

17. MEDICINE & REMINDER MANAGEMENT

This is one of the most important Admin modules.

Admin must have complete control over patient medication schedules.

Features:

- Add Medicine.
- Edit Medicine.
- Delete Medicine.
- Assign Medicine to Patient.
- Update Dosage.
- Set Medication Frequency.
- Set Reminder Time.
- Set Start Date.
- Set End Date.
- Add Instructions.
- Assign Prescribing Doctor.
- Activate / Deactivate Reminder.

Create a form for adding a medicine.

Fields:

- Select Patient.
- Medicine Name.
- Dosage.
- Frequency.
- Schedule.
- Start Date.
- End Date.
- Instructions.
- Doctor Name.

Add a Send Medicine Alert button.

When the admin sends a reminder, it must appear immediately in the selected patient's notification section and medication section.

Create a reminder history section.

18. NOTIFICATION MANAGEMENT

Admin should have the ability to send notifications to patients.

Create a notification composer.

Fields:

- Notification Title.
- Notification Message.
- Notification Category.
- Select Recipient.
- Select All Patients or Individual Patient.
- Schedule Date.
- Schedule Time.

Notification Categories:

- Medicine Reminder.
- Medical Camp.
- Doctor Announcement.
- Health Update.
- Emergency Alert.
- General Announcement.

Actions:

- Send Notification.
- Preview Notification.
- View Sent Notifications.
- Delete Notification.

For this demo, scheduling and sending must be simulated using React state.

19. EMERGENCY ALERT MANAGEMENT

Create an Emergency Management dashboard.

Display:

- Total Emergency Alerts.
- Active Alerts.
- Resolved Alerts.
- Recent SOS Requests.
- Fall-Risk Alerts.

Each alert should contain:

- Patient Name.
- Patient ID.
- Alert Type.
- Date.
- Time.
- Mock GPS Location.
- Emergency Contact Details.
- Alert Status.

Alert Status:

- Active.
- Acknowledged.
- Resolved.

Admin actions:

- View Alert.
- Acknowledge Alert.
- Mark as Resolved.
- View Patient Details.
- View Mock Location.

Use an interactive simulated location display without requiring any map library or map API.

20. REPORTS MODULE

Create a simple reports dashboard.

Display:

- Total Patients.
- Patient Registration Summary.
- Medical Camp Participation.
- Medicine Adherence Summary.
- Emergency Alert Summary.

Add date filters.

Create CSS-based charts, summary cards and progress bars.

Add a Download Report button that generates a simple CSV file using standard JavaScript and browser functionality.

No additional libraries.

21. SETTINGS MODULE

Create an admin settings page.

Include:

- Business Name.
- Business Email.
- Contact Number.
- Business Address.
- App Branding.
- Admin Profile.
- Change Demo Password.
- Notification Preferences.

Default Business Details:

Medielixir

Mumbai, Maharashtra, India

9876543210

support@medielixir.com

Use React state for settings changes.

22. MOCK DATA REQUIREMENTS

Create realistic sample data for demonstration.

Include at least:

- 8 Patients.
- 4 Doctors.
- 5 Medical Camps.
- 12 Medicine Records.
- 10 Notifications.
- 5 Emergency Contacts across patient records.
- 4 Emergency Alert Records.

Use Indian names, Indian phone number formats, Mumbai locations and realistic healthcare information.

Use sample health information only.

Create a centralized mock data structure.

Ensure that all patient records, medicines, doctors, camps, notifications and emergency alerts are connected logically through patient IDs.

Use shared React state so that admin updates are reflected in patient screens immediately.

Do not use a database or localStorage.

Data persistence across page refreshes is not required.

23. FUNCTIONALITY REQUIREMENTS

The application must not be just a static UI design.

Implement working interactions for:

- Login and Logout.
- Role-based navigation.
- Dashboard navigation.
- Adding Patients.
- Editing Patients.
- Deleting Patients.
- Adding Doctors.
- Editing Doctors.
- Assigning Doctors.
- Creating Medical Camps.
- Editing Medical Camps.
- Deleting Medical Camps.
- Camp Registration.
- Adding Medicines.
- Updating Medicines.
- Deleting Medicines.
- Sending Medicine Alerts.
- Sending Notifications.
- Reading Notifications.
- Managing Emergency Contacts.
- Triggering SOS.
- Triggering Fall-Risk Alerts.
- Updating Emergency Alert Status.
- Searching and Filtering Records.
- Generating CSV Reports.

Use React state and reusable components.

Add proper form validation.

Use confirmation dialogs for destructive actions.

Add success and error feedback using simple custom React components.

Make every button functional.

Do not create dead buttons or non-functional navigation items.

24. MOBILE RESPONSIVE REQUIREMENTS

This application is specifically designed and optimized for mobile phones.

Primary target screen sizes:

- 360px width.
- 375px width.
- 390px width.
- 412px width.
- 430px width.

Requirements:

- Mobile-first layout.
- No horizontal overflow.
- Touch-friendly buttons.
- Minimum comfortable touch target of approximately 44px.
- Fixed bottom navigation for patients.
- Mobile navigation drawer for admin.
- Responsive cards.
- Readable text.
- Proper input spacing.
- Mobile-friendly forms.
- Scrollable content.
- Safe-area padding for mobile devices.
- Appropriate keyboard-friendly form layouts.

Do not create a desktop-first website.

Do not display a desktop sidebar on the patient application.

The entire experience should feel like a real mobile healthcare application.

25. IMPORTANT PROJECT STRUCTURE

Keep the project organized with reusable React components.

Suggested structure:

src/
  components/
    common/
    patient/
    admin/
  pages/
    Login.jsx
    patient/
    admin/
  data/
    mockData.js
  context/
    AppContext.jsx
  App.jsx
  main.jsx
  index.css

Use JavaScript JSX files only.

Use Tailwind CSS for styling.

Use inline SVG or CSS for icons.

Avoid unnecessary abstraction.

26. FINAL QUALITY REQUIREMENTS

Before completing the project, verify the following:

1. Patient Login works.
2. Admin Login works.
3. Patient and Admin interfaces are separate.
4. Admin can add and manage patients.
5. Admin can manage doctors.
6. Admin can create and manage medical camps.
7. Admin can assign medications to patients.
8. Admin can send notifications.
9. Patient can view all assigned information.
10. Admin changes reflect immediately in the patient interface.
11. Patient can mark medicines as taken.
12. Patient can manage emergency contacts.
13. Patient can trigger a simulated SOS alert.
14. Admin can manage emergency alerts.
15. All buttons and forms work.
16. All screens are mobile responsive.
17. No database or external backend is used.
18. No prohibited libraries or frameworks are installed.

27. IMPORTANT SCOPE & SAFETY LIMITATIONS

This project is a frontend demonstration prototype.

Do not represent mock functionality as production-ready healthcare infrastructure.

Clearly distinguish simulated functionality from real services.

The following require future backend and native mobile integration:

- Actual push notifications.
- Real-time GPS tracking.
- Background location monitoring.
- Automatic fall detection.
- SMS or WhatsApp emergency delivery.
- Real authentication.
- Secure patient data storage.
- Actual encryption of health records.

Do not claim these capabilities are active in this prototype.

Keep the architecture and UI ready for future integration.

FINAL INSTRUCTION

Build the entire Medielixir application, including all Patient and Admin screens.

Prioritize a beautiful, premium, professional healthcare UI and fully working frontend interactions.

Start by creating the complete application structure, design system, shared mock data and role-based navigation.

Then implement all Patient modules and Admin modules.

Do not stop after building just the dashboard.

Do not provide only a design preview.

Build the complete interactive application with all the modules described above.

The final result should look and feel like a polished, premium healthcare mobile application ready for a client demonstration.

current status:

I brought over the repository’s sample data, patient screens, and authentication checks, and drafted the admin screens. The app is not yet connected or styled, and the flows remain untested;

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/77049f32-abe4-482a-b87d-e4b0248c7e13).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
