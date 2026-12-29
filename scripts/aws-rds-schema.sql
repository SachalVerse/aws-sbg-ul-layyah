-- AWS RDS PostgreSQL schema for AWS SBG Layyah (ap-south-1)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student',
  password_hash TEXT,
  reset_token TEXT,
  reset_token_expires_at TIMESTAMPTZ,
  dept TEXT,
  year TEXT,
  university TEXT DEFAULT 'University of Layyah',
  github TEXT,
  linkedin TEXT,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  date TIMESTAMPTZ,
  location TEXT,
  type TEXT DEFAULT 'workshop',
  image_url TEXT,
  max_attendees INTEGER,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  category TEXT DEFAULT 'WORKSHOP',
  start_time TEXT,
  end_time TEXT,
  venue TEXT,
  registration_start TIMESTAMPTZ,
  registration_end TIMESTAMPTZ,
  status TEXT DEFAULT 'Published',
  instructions TEXT,
  registration_fee INTEGER DEFAULT 0,
  jazzcash_number TEXT,
  jazzcash_account_name TEXT,
  easypaisa_number TEXT,
  easypaisa_account_name TEXT,
  bank_name TEXT,
  bank_account_number TEXT,
  bank_account_title TEXT,
  admin_whatsapp_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rsvps (
  id SERIAL PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT,
  status TEXT DEFAULT 'RSVP',
  checked_in BOOLEAN DEFAULT FALSE,
  checked_in_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

CREATE TABLE IF NOT EXISTS event_registrations (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  gender TEXT,
  cnic TEXT,
  university TEXT NOT NULL DEFAULT 'University of Layyah',
  department TEXT,
  degree_program TEXT,
  semester TEXT,
  student_id TEXT,
  github TEXT,
  linkedin TEXT,
  technical_interests TEXT,
  aws_experience TEXT,
  is_guest BOOLEAN DEFAULT FALSE,
  email_verified BOOLEAN DEFAULT FALSE,
  approval_status TEXT NOT NULL DEFAULT 'Pending',
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  ticket_issued BOOLEAN DEFAULT FALSE,
  payment_amount INTEGER DEFAULT 0,
  payment_method TEXT,
  payment_slip_url TEXT,
  payment_tx_id TEXT,
  payment_status TEXT DEFAULT 'Pending',
  whatsapp_notified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, email)
);
CREATE INDEX IF NOT EXISTS idx_reg_event ON event_registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_reg_email ON event_registrations(email);
CREATE INDEX IF NOT EXISTS idx_reg_status ON event_registrations(event_id, approval_status);

CREATE TABLE IF NOT EXISTS event_tickets (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL REFERENCES event_registrations(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  ticket_token TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active',
  pdf_url TEXT,
  email_sent BOOLEAN DEFAULT FALSE,
  email_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(registration_id)
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id SERIAL PRIMARY KEY,
  transaction_uuid TEXT UNIQUE NOT NULL,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  registration_id TEXT NOT NULL REFERENCES event_registrations(id) ON DELETE CASCADE,
  ticket_token TEXT,
  scanner_user_id TEXT,
  scanner_device_id TEXT,
  scanned_at TIMESTAMPTZ NOT NULL,
  synced_at TIMESTAMPTZ DEFAULT NOW(),
  is_conflict BOOLEAN DEFAULT FALSE,
  conflict_notes TEXT,
  is_manual BOOLEAN DEFAULT FALSE,
  manual_admin_id TEXT,
  manual_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, registration_id)
);

CREATE TABLE IF NOT EXISTS email_verifications (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL,
  otp_hash TEXT NOT NULL,
  purpose TEXT NOT NULL DEFAULT 'registration',
  event_id TEXT,
  attempts INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS event_scanner_assignments (
  id SERIAL PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  action TEXT NOT NULL,
  actor_id TEXT,
  target_type TEXT,
  target_id TEXT,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS news (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  image_url TEXT,
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hero_slides (
  id SERIAL PRIMARY KEY,
  image_url TEXT NOT NULL,
  title TEXT DEFAULT '',
  description TEXT DEFAULT '',
  slide_order INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS image_overrides (
  key TEXT PRIMARY KEY,
  cloudinary_url TEXT NOT NULL,
  updated_by TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portfolio_projects (
  id SERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  tags TEXT[],
  project_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_members (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  dept TEXT NOT NULL DEFAULT 'Executive Body',
  category TEXT DEFAULT 'Executive Body',
  bg_color TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  github TEXT DEFAULT '',
  linkedin TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  is_lead BOOLEAN DEFAULT FALSE,
  is_leader BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learning_paths (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  icon TEXT DEFAULT 'cloud',
  duration TEXT DEFAULT '2 weeks',
  level TEXT DEFAULT 'Beginner',
  tag TEXT DEFAULT 'FREE',
  image_url TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_content (
  id SERIAL PRIMARY KEY,
  section TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(section, key)
);

CREATE TABLE IF NOT EXISTS vouchers (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  title TEXT,
  voucher_type TEXT,
  discount_pct INTEGER DEFAULT 100,
  status TEXT DEFAULT 'Available',
  expires_at TIMESTAMPTZ,
  created_by TEXT,
  assigned_to_user_id TEXT,
  assigned_to_email TEXT,
  assigned_to_name TEXT,
  assigned_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS whatsapp_bot_logs (
  id TEXT PRIMARY KEY,
  sender_phone TEXT,
  sender_name TEXT,
  incoming_text TEXT,
  media_type TEXT DEFAULT 'text',
  reply_text TEXT,
  ai_model TEXT,
  delivery_status TEXT DEFAULT 'sent',
  delivery_error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS neon_object_storage (
  id TEXT PRIMARY KEY,
  bucket TEXT DEFAULT 'awslayah-storage-415754421980',
  region TEXT DEFAULT 'ap-south-1',
  key TEXT NOT NULL,
  file_name TEXT NOT NULL,
  folder TEXT DEFAULT 'aws-sbg',
  mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
  size_bytes INTEGER NOT NULL DEFAULT 0,
  data_base64 TEXT NOT NULL,
  uploaded_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
