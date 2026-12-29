# AWS Student Builder Group — University of Layyah
## Step-by-Step Visual Guide (User Panel, WhatsApp & Admin Panel)

- **Public Website (User Panel):** https://awsbuilderlayyah-kappa.vercel.app
- **Admin Panel:** https://awsbuilderlayyah-kappa.vercel.app/admin
- **Mobile Scanner APK:** https://awsbuilderlayyah-kappa.vercel.app/downloads/aws-sbg-scanner.apk
- **Overleaf / PDF LaTeX File:** `./USER_GUIDE.tex`

---

## 1. User Panel — Student Registration Process

### Step 1: Open Public Homepage (`/`)
Open `https://awsbuilderlayyah-kappa.vercel.app` and click the purple **`Register Now`** button. *(If registration is closed by Admin, clicking it shows the "Registration Closed" popup notice.)*

![Step 1 (User Panel): Homepage & Register Now Button](./guide-screenshots/01-public-homepage.png)

---

### Step 2: Browse Events & Seat Capacity (`/events`)
Open **`Events`** from the top navbar to check active workshops, date, venue, seat limit, and click **`Register Now`**.

![Step 2 (User Panel): Events & Workshops Page](./guide-screenshots/02-events-catalog.png)

---

### Step 3: Fill Student Personal & University Info (`/register`)
Select the workshop and enter **Full Name**, **Email**, **WhatsApp Number**, **Gender**, and **University / Department**.

![Step 3 (User Panel): Registration Form — Student Information](./guide-screenshots/03-register-step1-personal-info.png)

---

### Step 4: Pay Fee & Upload Payment Slip (`/register`)
Copy the chapter **JazzCash / Easypaisa** account number, send the exact fee, upload the payment receipt screenshot, and click **`Complete Registration →`**.

![Step 4 (User Panel): Registration Form — JazzCash Fee & Receipt Upload](./guide-screenshots/04-register-step2-payment-receipt.png)

---

### Step 5: Contact, Sponsor or Speaker Proposal (`/contact`)
Use `/contact` for general student questions, chapter sponsorship offers, or guest speaker talk proposals.

![Step 5 (User Panel): Contact, Sponsor & Speaker Form](./guide-screenshots/05-contact-speaker-sponsor-form.png)

---

## 2. WhatsApp Flow — User Confirmation, Admin Approval & QR Pass

### Step 6 (User Side): WhatsApp Registration Received Message
Right after submitting `/register`, the student receives an instant WhatsApp confirmation with their **Registration ID** and **`Pending Admin Verification`** status *(students can also ask AI helpdesk questions here anytime)*.

![Step 6 (WhatsApp — User Side): AI Helpdesk & Registration Received Alert](./guide-screenshots/24-whatsapp-student-registration-received.png)

---

### Step 7 (Admin Side): Payment Slip Received with `Approve (OK)` / `Reject` Buttons
At the same time, Admin receives the student's details and uploaded payment slip on WhatsApp with one-tap **`Approve (OK)`** and **`Reject`** buttons.

![Step 7 (WhatsApp — Admin Side): Payment Slip Card with Approve (OK) & Reject Buttons](./guide-screenshots/25-whatsapp-admin-approve-reject-slip.png)

---

### Step 8 (Admin Side): Instant Verification Confirmation
When Admin taps **`Approve (OK)`** in WhatsApp, the bot verifies the student, issues their ticket token, and replies **`STUDENT VERIFIED & QR PASS ISSUED`**.

![Step 8 (WhatsApp — Admin Side): Student Verified & QR Pass Issued Confirmation](./guide-screenshots/26-whatsapp-admin-instant-approval-confirmation.png)

---

### Step 9 (User Side): Approved Official Digital QR Pass Delivered
Within seconds, the student receives their scannable **Official Digital QR Pass** and `/ticket/...` link directly on WhatsApp to show at the entrance gate.

![Step 9 (WhatsApp — User Side): Official Approved QR Pass Received by Student](./guide-screenshots/27-whatsapp-student-approved-qr-pass.png)

---

## 3. Admin Panel — Complete Management Sequence

### Step 10: Admin Panel Sign-In (`/admin/login`)
Open `https://awsbuilderlayyah-kappa.vercel.app/admin/login`, enter **Admin ID**, **Email**, and **Password**, and click **`Sign In to Dashboard →`**.

![Step 10 (Admin Panel): Admin Login Screen](./guide-screenshots/06-admin-login-form.png)

---

### Step 11: Admin Overview Dashboard (`/admin`)
View live counts of Total Registrations, Pending Payment Slips, Active Workshops, and Unread Inquiries.

![Step 11 (Admin Panel): Overview & Live Telemetry Dashboard](./guide-screenshots/07-admin-overview-dashboard.png)

---

### Step 12: Open Admin Sidebar Menu
Click the top-left menu button (`☰`) to switch between **Operations**, **Website CMS**, and **Field & Governance** modules.

![Step 12 (Admin Panel): Sidebar Navigation Menu](./guide-screenshots/08-admin-sidebar-navigation.png)

---

### Step 13: Open/Close Registration Gate, JazzCash & Admin WhatsApp Setup
In **`Events & Payment Setup`**, toggle **`Registration Open / Closed`**, set the closed popup message, update **JazzCash Fee/Number**, and save your personal **Admin WhatsApp** number.

![Step 13 (Admin Panel): Registration Open/Closed Switch & Payment Setup](./guide-screenshots/11-admin-registration-gate-payment-setup.png)

---

### Step 14: Create, Edit, Close or Delete Workshops
Scroll down in **`Events & Payment Setup`** to publish a new event or click **`Manage & Slips →`** on any existing workshop.

![Step 14 (Admin Panel): Create & Manage Workshops](./guide-screenshots/12-admin-events-create-manage.png)

---

### Step 15: View All Student Registrations & Export CSV
Open **`All Registrations & Slips`** to search students across all events, filter by status, or click **`⬇ Download CSV`**.

![Step 15 (Admin Panel): All Registrations & Slips List](./guide-screenshots/09-admin-all-registrations.png)

---

### Step 16: Check Payment Receipt Image (`View Slip`)
Click **`View Slip`** on any row to inspect the uploaded JazzCash/Easypaisa receipt and click **`✓ Approve & Issue QR Pass`**, **`✕ Reject`**, or **`🗑 Delete User`**.

![Step 16 (Admin Panel): Payment Slip Preview Modal](./guide-screenshots/10-admin-receipt-inspect-and-delete.png)

---

### Step 17: Event Operations — Single & Bulk Approve, Reject or Delete
Inside `/admin/events/[eventId]`, approve or reject slips, dispatch QR passes, or delete unwanted/test registrations using the row **`🗑 Delete`** button or bulk **`🗑 Delete Selected`**.

![Step 17 (Admin Panel): Event Console — Approve, Reject & Delete Controls](./guide-screenshots/13-admin-event-operations-bulk-and-row-delete.png)

---

### Step 18: Confirm Permanent User Deletion
Click **`🗑 Permanently Delete`** in the confirmation popup to remove the user's record and revoke old tickets so that email can register again cleanly.

![Step 18 (Admin Panel): Delete User Confirmation Popup](./guide-screenshots/14-admin-delete-user-confirmation-modal.png)

---

### Step 19: WhatsApp AI Agent & Logs Console
Open **`WhatsApp AI Agent`** to check Cloud API status, test AI replies, and review recent WhatsApp verification logs.

![Step 19 (Admin Panel): WhatsApp Cloud API & Groq AI Console](./guide-screenshots/15-admin-whatsapp-ai-agent-console.png)

---

### Step 20: Read Contact Inquiries & Sponsorship Proposals
Open **`Inquiries & Proposals`** to view and reply to messages submitted through `/contact`.

![Step 20 (Admin Panel): Inquiries, Speaker & Sponsor Inbox](./guide-screenshots/16-admin-inquiries-proposals.png)

---

### Step 21: Update Agenda, Sponsors & Website Info Live
Open **`Agenda, Sponsors & Info`** to edit the event schedule, sponsors, hero photo, and social links, then click **`💾 Publish Changes Live`**.

![Step 21 (Admin Panel): Live Website CMS](./guide-screenshots/17-admin-website-cms-agenda-sponsors.png)

---

### Step 22: Manage Speakers & Core Guild Team
Open **`Speakers & Core Guild`** to add, edit, or reorder chapter leads and guest speakers.

![Step 22 (Admin Panel): Speakers & Core Guild Roster](./guide-screenshots/18-admin-speakers-core-guild.png)

---

### Step 23: Generate & Allocate AWS Exam Vouchers
Open **`AWS Exam Vouchers`** to create certification voucher codes and allocate them to top students.

![Step 23 (Admin Panel): AWS Exam Vouchers](./guide-screenshots/19-admin-aws-exam-vouchers.png)

---

### Step 24: Manage Gate Scanner Volunteers & Download Scanner APK
Open **`Scanner Volunteers`** to download the Android Scanner APK (`📲 Download Scanner APK`) and view gate team members.

![Step 24 (Admin Panel): Scanner Volunteers List](./guide-screenshots/21-admin-scanner-volunteers-roster.png)

---

### Step 25: Create Mobile Scanner Volunteer Login
Click **`+ Add Scanner Volunteer`** to create an **Email + Password** login for the Mobile QR Gate Scanner App.

![Step 25 (Admin Panel): Create Scanner Volunteer Account Modal](./guide-screenshots/22-admin-scanner-volunteer-account-modal.png)

---

### Step 26: Live Gate QR Check-In & Manual Check-In
On event day, open **`Gate QR Check-In`** to watch live attendance counts from the Mobile Scanner App or manually check in students by ID.

![Step 26 (Admin Panel): Live Gate QR Check-In Console](./guide-screenshots/20-admin-gate-qr-checkin.png)

---

### Step 27: System Audit Logs
Open **`System Audit Logs`** to verify every admin action (`REGISTRATION_DELETED`, approvals, event edits, and check-ins).

![Step 27 (Admin Panel): System Audit Logs](./guide-screenshots/23-admin-system-audit-logs.png)
