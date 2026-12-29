'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { ClientRegistrationConfig } from './RegisterModalContext';

export interface OpenEventItem {
  id: string;
  title: string;
  description?: string;
  date?: string;
  location?: string;
  venue?: string;
  category?: string;
  maxAttendees?: number;
  approvedCount?: number;
  availableSeats?: number;
  isFull?: boolean;
  status?: string;
  instructions?: string;
  registrationFee: number;
  jazzcashNumber: string;
  jazzcashAccountName: string;
  easypaisaNumber?: string;
  easypaisaAccountName?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountTitle?: string;
  adminWhatsappNumber?: string;
  paymentInstructions?: string;
}

interface RegistrationFormProps {
  mode: 'modal' | 'page';
  isOpen?: boolean;
  onClose?: () => void;
  preselectedEventId?: string;
  initialEvents?: OpenEventItem[];
  initialConfig?: ClientRegistrationConfig;
}

export default function RegistrationModal({
  mode,
  isOpen = true,
  onClose,
  preselectedEventId,
  initialEvents,
  initialConfig,
}: RegistrationFormProps) {
  const [events, setEvents] = useState<OpenEventItem[]>(initialEvents || []);
  const [allEvents, setAllEvents] = useState<OpenEventItem[]>(initialEvents || []);
  const [loadingEvents, setLoadingEvents] = useState(!initialEvents || initialEvents.length === 0);
  const [selectedEventId, setSelectedEventId] = useState<string>(preselectedEventId || '');
  const [regGate, setRegGate] = useState<{
    isOpen: boolean;
    closedButtonLabel: string;
    closedMessage: string;
    whatsapp: string;
  }>({
    isOpen: initialConfig ? Boolean(initialConfig.isOpen) : true,
    closedButtonLabel: initialConfig?.closedButtonLabel || 'Registration Closed',
    closedMessage:
      initialConfig?.closedMessage ||
      'Registration for this session is currently closed. Message our University of Layyah chapter WhatsApp helpdesk for upcoming workshop announcements.',
    whatsapp: '923440442160',
  });

  useEffect(() => {
    if (!initialConfig) return;
    setRegGate((prev) => ({
      ...prev,
      isOpen: Boolean(initialConfig.isOpen),
      closedButtonLabel: initialConfig.closedButtonLabel || prev.closedButtonLabel,
      closedMessage: initialConfig.closedMessage || prev.closedMessage,
    }));
  }, [initialConfig]);

  // Form fields (matching awssbggu.com modal + Layyah enhancements)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [cnic, setCnic] = useState('');
  const [university, setUniversity] = useState('');
  const [department, setDepartment] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentTxId, setPaymentTxId] = useState('');

  // Receipt upload state -> Neon S3 (`awscheck` bucket)
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [receiptThumb, setReceiptThumb] = useState<string>('');
  const [receiptFileName, setReceiptFileName] = useState<string>('');
  const [receiptFileSize, setReceiptFileSize] = useState<string>('');
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'uploaded' | 'failed'>('idle');
  const [uploadedSlipUrl, setUploadedSlipUrl] = useState<string>('');
  const [uploadErrorMsg, setUploadErrorMsg] = useState<string>('');

  // Validation & Submit state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedRegId, setCopiedRegId] = useState(false);

  // Success state
  const [successData, setSuccessData] = useState<{
    registrationId: string;
    eventTitle: string;
    paymentAmount: number;
    whatsappNotified?: boolean;
  } | null>(null);

  // Fetch open events if needed or refresh when modal opens
  useEffect(() => {
    if (mode === 'modal' && !isOpen) return;
    let active = true;
    setLoadingEvents(true);
    fetch('/api/register/events', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data.registrationConfig) {
          const waDigits = String(data.contactWhatsapp || '+923440442160').replace(/[^0-9]/g, '') || '923440442160';
          setRegGate({
            isOpen: Boolean(data.registrationConfig.isOpen),
            closedButtonLabel: data.registrationConfig.closedButtonLabel || 'Registration Closed',
            closedMessage:
              data.registrationConfig.closedMessage ||
              'Registration for this session is currently closed.',
            whatsapp: waDigits,
          });
        }
        if (Array.isArray(data.allEvents)) {
          setAllEvents(data.allEvents);
        }
        if (data.success && Array.isArray(data.events)) {
          setEvents(data.events);
          if (data.events.length > 0) {
            setSelectedEventId((prev) => {
              if (preselectedEventId && data.events.some((e: OpenEventItem) => e.id === preselectedEventId)) {
                return preselectedEventId;
              }
              if (prev && data.events.some((e: OpenEventItem) => e.id === prev)) {
                return prev;
              }
              return data.events[0].id;
            });
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingEvents(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, mode, preselectedEventId]);

  useEffect(() => {
    if (preselectedEventId) {
      setSelectedEventId(preselectedEventId);
    }
  }, [preselectedEventId]);

  // Lock body scroll & handle Escape when in modal mode
  useEffect(() => {
    if (mode !== 'modal' || !isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [mode, isOpen, onClose]);

  if (mode === 'modal' && !isOpen) return null;

  const preselectedRecord = preselectedEventId
    ? allEvents.find((e) => e.id === preselectedEventId) || null
    : null;
  const isSpecificEventClosed = Boolean(
    preselectedRecord &&
      (preselectedRecord.status === 'Registration Closed' ||
        preselectedRecord.status === 'Past' ||
        preselectedRecord.status === 'Completed')
  );
  const isRegistrationBlocked = !regGate.isOpen || isSpecificEventClosed || events.length === 0;

  const selectedEvent = events.find((e) => e.id === selectedEventId) || events[0] || preselectedRecord || null;
  const fee = selectedEvent ? Number(selectedEvent.registrationFee || 0) : 0;

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getPaymentDetails = () => {
    if (!selectedEvent || !paymentMethod) return null;
    if (paymentMethod === 'JazzCash') {
      return {
        label: `Rs ${fee} — JazzCash`,
        title: selectedEvent.jazzcashAccountName || 'Sachal (AWS Student Builder Group)',
        account: selectedEvent.jazzcashNumber || '03440442160',
        extra: null,
        note:
          selectedEvent.paymentInstructions ||
          'Please pay the registration fee via JazzCash and upload a clear screenshot of your receipt below.',
      };
    }
    if (paymentMethod === 'Easypaisa') {
      const epAcc = selectedEvent.easypaisaNumber || selectedEvent.jazzcashNumber || '03440442160';
      const isSameAsJazz = epAcc === selectedEvent.jazzcashNumber;
      return {
        label: `Rs ${fee} — Easypaisa`,
        title: selectedEvent.easypaisaAccountName || selectedEvent.jazzcashAccountName || 'Sachal (AWS Student Builder Group)',
        account: epAcc,
        extra: isSameAsJazz ? 'Raast ID / JazzCash Mobile Wallet (from Easypaisa App)' : null,
        note: 'Transfer from your Easypaisa app and upload the transaction receipt screenshot below.',
      };
    }
    return {
      label: `Rs ${fee} — Bank Transfer / Raast`,
      title: selectedEvent.bankAccountTitle || selectedEvent.jazzcashAccountName || 'Sachal (AWS Student Builder Group)',
      account: selectedEvent.bankAccountNumber || selectedEvent.jazzcashNumber || '03440442160',
      extra: selectedEvent.bankName || 'Raast ID / JazzCash IBFT',
      note: 'Transfer via any Banking App using Raast / IBFT and upload your payment receipt below.',
    };
  };

  const payDetails = getPaymentDetails();

  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const resetReceipt = () => {
    setReceiptThumb('');
    setReceiptFileName('');
    setReceiptFileSize('');
    setUploadStatus('idle');
    setUploadedSlipUrl('');
    setUploadErrorMsg('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    clearFieldError('receipt');

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, receipt: 'Please select a valid image file (PNG, JPG, WEBP).' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, receipt: 'Image size must be under 5 MB.' }));
      return;
    }

    // Generate instant local thumbnail
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setReceiptThumb(ev.target.result);
      }
    };
    reader.readAsDataURL(file);

    setReceiptFileName(file.name);
    setReceiptFileSize(formatBytes(file.size));
    setUploadStatus('uploading');
    setUploadErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'payment-slips');

      const res = await fetch('/api/storage/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Receipt upload failed');
      }

      setUploadedSlipUrl(data.publicUrl || data.signedUrl);
      setUploadStatus('uploaded');
    } catch (err: any) {
      setUploadStatus('failed');
      setUploadedSlipUrl('');
      setUploadErrorMsg(err?.message || 'Upload failed — please re-select image');
    }
  };

  const validateAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const nextErrors: Record<string, string> = {};
    if (!selectedEvent) {
      nextErrors.event = 'No active event available for registration.';
    }
    if (!fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    }
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    const phoneDigits = phone.replace(/[^0-9]/g, '');
    if (!phone.trim()) {
      nextErrors.phone = 'Phone / WhatsApp number is required.';
    } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      nextErrors.phone = 'Enter a valid WhatsApp/phone number (e.g. 0300 1234567 or +923001234567).';
    }

    if (!gender) {
      nextErrors.gender = 'Please select your gender.';
    }

    const cnicDigits = cnic.replace(/[^0-9]/g, '');
    if (cnic.trim() && cnicDigits.length !== 13) {
      nextErrors.cnic = 'CNIC must be 13 digits (dashes allowed, e.g. 32203-1234567-1).';
    }

    if (!university.trim()) {
      nextErrors.university = 'University / Organization is required.';
    }

    if (fee > 0) {
      if (!paymentMethod) {
        nextErrors.paymentMethod = 'Please select a payment method.';
      }
      if (uploadStatus === 'uploading') {
        nextErrors.receipt = 'Please wait a moment for your receipt upload to finish.';
      } else if (!uploadedSlipUrl) {
        nextErrors.receipt =
          uploadStatus === 'failed'
            ? 'Receipt upload failed. Please remove and re-select your image.'
            : 'Please upload your payment receipt screenshot.';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/register/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEvent!.id,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          gender,
          cnic: cnicDigits || undefined,
          university: university.trim(),
          department: department.trim() || undefined,
          paymentMethod: fee > 0 ? paymentMethod : 'Free',
          paymentTxId: paymentTxId.trim() || undefined,
          paymentSlipUrl: fee > 0 ? uploadedSlipUrl : undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setSubmitError(data.error || 'Registration failed. Please try again.');
        setSubmitting(false);
        return;
      }

      setSuccessData({
        registrationId: data.registrationId,
        eventTitle: data.eventTitle || selectedEvent!.title,
        paymentAmount: fee,
        whatsappNotified: data.whatsappNotified,
      });
      setSubmitting(false);
    } catch {
      setSubmitError('Network error. Please check your internet connection and try again.');
      setSubmitting(false);
    }
  };

  const handleResetAll = () => {
    setSuccessData(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setGender('');
    setCnic('');
    setUniversity('');
    setDepartment('');
    setPaymentMethod('');
    setPaymentTxId('');
    setSubmitError('');
    setErrors({});
    resetReceipt();
  };

  const innerContent = (
    <div className={mode === 'modal' ? 'sbg-modal' : 'sbg-modal mx-auto'} style={mode === 'page' ? { maxHeight: 'none' } : undefined}>
      {mode === 'modal' && (
        <button type="button" className="sbg-modal-close" onClick={onClose} aria-label="Close registration modal">
          ✕
        </button>
      )}

      {!successData ? (
        !regGate.isOpen || (!loadingEvents && isRegistrationBlocked) ? (
          <div
            style={{
              padding: '10px 4px 4px',
              textAlign: 'center',
            }}
          >
            {/* Prominent Lock Crest */}
            <div
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '18px',
                margin: '0 auto 14px',
                background: 'linear-gradient(145deg, rgba(255, 153, 0, 0.16), rgba(248, 113, 113, 0.14))',
                border: '1px solid rgba(248, 113, 113, 0.34)',
                boxShadow: '0 12px 32px rgba(0, 0, 0, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fca5a5',
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '5px 14px',
                borderRadius: '999px',
                background: 'rgba(248, 113, 113, 0.13)',
                border: '1px solid rgba(248, 113, 113, 0.36)',
                color: '#fca5a5',
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: '12px',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#f87171',
                }}
              />
              Registration Closed
            </div>

            <h2
              style={{
                fontSize: '1.45rem',
                fontWeight: 900,
                lineHeight: 1.2,
                marginBottom: '6px',
                color: '#111115',
              }}
            >
              {regGate.closedButtonLabel || 'Registration is Currently Closed'}
            </h2>

            {selectedEvent?.title && (
              <p
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--accent)',
                  marginBottom: '14px',
                }}
              >
                {selectedEvent.title}
              </p>
            )}

            <div
              style={{
                padding: '16px 18px',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.09)',
                margin: '0 auto 20px',
                maxWidth: '460px',
              }}
            >
              <p
                style={{
                  fontSize: '0.9rem',
                  color: 'var(--text-soft)',
                  lineHeight: 1.68,
                  margin: 0,
                }}
              >
                {regGate.closedMessage}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                justifyContent: 'center',
              }}
            >
              <a
                href={`https://wa.me/${regGate.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sbg-btn-register"
                style={{ flex: '1 1 220px', padding: '12px 20px' }}
              >
                WhatsApp Helpdesk →
              </a>
              {mode === 'modal' ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="sbg-btn-outline"
                  style={{ flex: '1 1 120px', padding: '12px 18px' }}
                >
                  Close
                </button>
              ) : (
                <Link
                  href="/"
                  className="sbg-btn-outline"
                  style={{ flex: '1 1 140px', padding: '12px 18px' }}
                >
                  ← Back to Home
                </Link>
              )}
            </div>
          </div>
        ) : (
        <>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '6px', color: '#111115' }}>
            Register for{' '}
            <span style={{ color: 'var(--accent)' }}>
              {selectedEvent?.title || 'Community Day'}
            </span>
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '18px', lineHeight: 1.5 }}>
            AWS Student Builder Group · University of Layyah — Official QR Admission Pass sent via WhatsApp &amp; Email upon verification.
          </p>

          {loadingEvents ? (
            <div style={{ padding: '28px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Checking registration status…
            </div>
          ) : (
            <form onSubmit={validateAndSubmit} noValidate>
              {/* Event Selector (if >1 event) OR Upfront Event Summary Badge */}
              {events.length > 1 ? (
                <div className="sbg-form-group">
                  <label htmlFor="r-event">
                    Select Event <span className="req">*</span>
                  </label>
                  <select
                    id="r-event"
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title} — {ev.registrationFee > 0 ? `Rs ${ev.registrationFee}` : 'Free Pass'}
                      </option>
                    ))}
                  </select>
                </div>
              ) : selectedEvent ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                    padding: '10px 14px',
                    marginBottom: '16px',
                    borderRadius: '10px',
                    background: 'rgba(255, 153, 0, 0.08)',
                    border: '1px solid rgba(255, 153, 0, 0.22)',
                    fontSize: '0.8rem',
                  }}
                >
                  <span style={{ color: 'var(--text-soft)', fontWeight: 600 }}>
                    📍 {selectedEvent.venue || selectedEvent.location || 'University of Layyah'}
                  </span>
                  <span
                    style={{
                      color: fee > 0 ? 'var(--aws-orange)' : '#22c55e',
                      fontWeight: 800,
                      letterSpacing: '0.03em',
                    }}
                  >
                    {fee > 0 ? `Fee: Rs ${fee}` : 'Free Pass'}
                  </span>
                </div>
              ) : null}

              {submitError && (
                <div
                  style={{
                    padding: '11px 14px',
                    marginBottom: '14px',
                    borderRadius: '8px',
                    background: 'rgba(248, 113, 113, 0.1)',
                    border: '1px solid rgba(248, 113, 113, 0.35)',
                    color: '#fca5a5',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                  }}
                >
                  {submitError}
                </div>
              )}

              {/* Full Name */}
              <div className="sbg-form-group">
                <label htmlFor="r-name">
                  Full Name <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="r-name"
                  placeholder="Muhammad Ali"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearFieldError('fullName');
                  }}
                  className={errors.fullName ? 'field-error' : ''}
                />
                {errors.fullName && <span className="sbg-field-error-msg">{errors.fullName}</span>}
              </div>

              {/* Email + Phone */}
              <div className="sbg-form-row">
                <div className="sbg-form-group">
                  <label htmlFor="r-email">
                    Email Address <span className="req">*</span>
                  </label>
                  <input
                    type="email"
                    id="r-email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    className={errors.email ? 'field-error' : ''}
                  />
                  {errors.email && <span className="sbg-field-error-msg">{errors.email}</span>}
                </div>
                <div className="sbg-form-group">
                  <label htmlFor="r-phone">
                    Phone / WhatsApp <span className="req">*</span>
                  </label>
                  <input
                    type="tel"
                    id="r-phone"
                    placeholder="03XX XXXXXXX"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                    className={errors.phone ? 'field-error' : ''}
                  />
                  {errors.phone && <span className="sbg-field-error-msg">{errors.phone}</span>}
                </div>
              </div>

              {/* Gender + CNIC */}
              <div className="sbg-form-row">
                <div className="sbg-form-group">
                  <label htmlFor="r-gender">
                    Gender <span className="req">*</span>
                  </label>
                  <select
                    id="r-gender"
                    value={gender}
                    onChange={(e) => {
                      setGender(e.target.value);
                      clearFieldError('gender');
                    }}
                    className={errors.gender ? 'field-error' : ''}
                  >
                    <option value="">Select…</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  {errors.gender && <span className="sbg-field-error-msg">{errors.gender}</span>}
                </div>
                <div className="sbg-form-group">
                  <label htmlFor="r-cnic">
                    CNIC <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
                  </label>
                  <input
                    type="text"
                    id="r-cnic"
                    placeholder="XXXXX-XXXXXXX-X"
                    value={cnic}
                    onChange={(e) => {
                      setCnic(e.target.value);
                      clearFieldError('cnic');
                    }}
                    className={errors.cnic ? 'field-error' : ''}
                  />
                  {errors.cnic && <span className="sbg-field-error-msg">{errors.cnic}</span>}
                </div>
              </div>

              {/* University / Organization + Department */}
              <div className="sbg-form-row">
                <div className="sbg-form-group">
                  <label htmlFor="r-org">
                    University / Organization <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    id="r-org"
                    placeholder="University of Layyah"
                    value={university}
                    onChange={(e) => {
                      setUniversity(e.target.value);
                      clearFieldError('university');
                    }}
                    className={errors.university ? 'field-error' : ''}
                  />
                  {errors.university && <span className="sbg-field-error-msg">{errors.university}</span>}
                </div>
                <div className="sbg-form-group">
                  <label htmlFor="r-dept">
                    Department / Semester <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
                  </label>
                  <input
                    type="text"
                    id="r-dept"
                    placeholder="BS CS · 5th Sem"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
              </div>

              {/* Payment Section (shown whenever event registrationFee > 0) */}
              {fee > 0 && (
                <>
                  <div className="sbg-form-group">
                    <label htmlFor="r-payment">
                      Payment Method <span className="req">*</span>
                    </label>
                    <select
                      id="r-payment"
                      value={paymentMethod}
                      onChange={(e) => {
                        setPaymentMethod(e.target.value);
                        clearFieldError('paymentMethod');
                      }}
                      className={errors.paymentMethod ? 'field-error' : ''}
                    >
                      <option value="">Select payment method…</option>
                      <option value="JazzCash">JazzCash</option>
                      <option value="Easypaisa">Easypaisa</option>
                      <option value="Bank Transfer">Bank Transfer / Raast</option>
                    </select>
                    {errors.paymentMethod && <span className="sbg-field-error-msg">{errors.paymentMethod}</span>}
                  </div>

                  {payDetails && (
                    <div className="sbg-pay-details">
                      <span className="sbg-pay-amount">{payDetails.label}</span>
                      <div>
                        <strong style={{ color: '#111115', display: 'inline-block', minWidth: '82px' }}>Title:</strong>{' '}
                        {payDetails.title}
                      </div>
                      {payDetails.extra && (
                        <div>
                          <strong style={{ color: '#111115', display: 'inline-block', minWidth: '82px' }}>Network:</strong>{' '}
                          {payDetails.extra}
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <span>
                          <strong style={{ color: '#111115', display: 'inline-block', minWidth: '82px' }}>Account:</strong>{' '}
                          <span style={{ color: '#111115', fontWeight: 700, letterSpacing: '0.03em' }}>
                            {payDetails.account}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(payDetails.account.replace(/\s+/g, ''));
                            setCopiedAccount(true);
                            setTimeout(() => setCopiedAccount(false), 2000);
                          }}
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '2px 9px',
                            borderRadius: '100px',
                            background: 'rgba(255, 153, 0, 0.2)',
                            border: '1px solid rgba(255, 153, 0, 0.4)',
                            color: '#111115',
                            cursor: 'pointer',
                          }}
                        >
                          {copiedAccount ? '✓ Copied' : 'Copy'}
                        </button>
                      </div>
                      <p style={{ marginTop: '6px', fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                        {payDetails.note}
                      </p>
                    </div>
                  )}

                  {/* Upload Payment Receipt -> Neon S3 (`awscheck`) */}
                  <div className="sbg-form-group">
                    <label htmlFor="r-screenshot">
                      Upload Payment Receipt <span className="req">*</span>
                    </label>
                    <div className={`sbg-upload-box ${errors.receipt ? 'error' : ''}`}>
                      {uploadStatus === 'idle' ? (
                        <>
                          <input
                            ref={fileInputRef}
                            type="file"
                            id="r-screenshot"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="sbg-upload-input"
                          />
                          <div className="sbg-upload-placeholder">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="28"
                              height="28"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              style={{ color: 'var(--accent)' }}
                            >
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="17 8 12 3 7 8" />
                              <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-soft)', fontWeight: 500 }}>
                              Click to upload or drag &amp; drop
                            </span>
                            <small style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                              PNG, JPG up to 5MB
                            </small>
                          </div>
                        </>
                      ) : (
                        <div className="sbg-receipt-card">
                          {receiptThumb && <img src={receiptThumb} alt="Payment receipt preview" />}
                          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span
                              style={{
                                fontSize: '0.84rem',
                                fontWeight: 600,
                                color: '#111115',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {receiptFileName}
                            </span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              {receiptFileSize}
                            </span>
                            <span
                              style={{
                                fontSize: '0.73rem',
                                fontWeight: 700,
                                color:
                                  uploadStatus === 'uploading'
                                    ? 'var(--aws-orange)'
                                    : uploadStatus === 'uploaded'
                                    ? '#22c55e'
                                    : '#f87171',
                              }}
                            >
                              {uploadStatus === 'uploading' && 'Uploading receipt…'}
                              {uploadStatus === 'uploaded' && '✓ Uploaded'}
                              {uploadStatus === 'failed' && `✗ ${uploadErrorMsg || 'Upload failed — remove & retry'}`}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={resetReceipt}
                            aria-label="Remove receipt"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-muted)',
                              cursor: 'pointer',
                              fontSize: '0.95rem',
                              padding: '6px',
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </div>
                    {errors.receipt && <span className="sbg-field-error-msg">{errors.receipt}</span>}
                  </div>

                  {/* Optional TID */}
                  <div className="sbg-form-group">
                    <label htmlFor="r-tid">
                      Transaction ID / Reference <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
                    </label>
                    <input
                      type="text"
                      id="r-tid"
                      placeholder="e.g. 084921048291"
                      value={paymentTxId}
                      onChange={(e) => setPaymentTxId(e.target.value)}
                    />
                  </div>
                </>
              )}

              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: '14px', lineHeight: 1.5 }}>
                By confirming registration, you agree to abide by the{' '}
                <a
                  href="https://aws.amazon.com/codeofconduct/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--accent)', textDecoration: 'underline' }}
                >
                  AWS Community Code of Conduct
                </a>
                .
              </p>

              <button
                type="submit"
                disabled={submitting || uploadStatus === 'uploading'}
                className="sbg-btn-register"
                style={{
                  width: '100%',
                  padding: '13px 24px',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  borderRadius: '10px',
                  opacity: submitting || uploadStatus === 'uploading' ? 0.7 : 1,
                }}
              >
                {submitting ? 'Confirming Registration…' : 'Confirm Registration →'}
              </button>
            </form>
          )}
        </>
        )
      ) : (
        /* Success View */
        <div style={{ textAlign: 'center', padding: '14px 4px 8px' }}>
          <div style={{ display: 'inline-flex', marginBottom: '14px' }}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="54"
              height="54"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ff9900"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px', color: '#111115' }}>
            You&apos;re <span style={{ color: 'var(--accent)' }}>In!</span> 🎉
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-soft)', lineHeight: 1.65, marginBottom: '18px' }}>
            Your registration for <strong style={{ color: '#111115' }}>{successData.eventTitle}</strong> has been received!
          </p>

          <div
            style={{
              background: 'rgba(255, 153, 0, 0.08)',
              border: '1px solid rgba(255, 153, 0, 0.28)',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '18px',
              textAlign: 'left',
            }}
          >
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              Registration Reference ID
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
              <code style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--aws-orange)', wordBreak: 'break-all' }}>
                {successData.registrationId}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(successData.registrationId);
                  setCopiedRegId(true);
                  setTimeout(() => setCopiedRegId(false), 2000);
                }}
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid var(--border)',
                  color: '#111115',
                  cursor: 'pointer',
                }}
              >
                {copiedRegId ? '✓ Copied' : 'Copy ID'}
              </button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-soft)', marginTop: '10px', lineHeight: 1.55 }}>
              ✅ Your payment receipt has been sent to our organizer WhatsApp verification bot. As soon as verified, your scannable{' '}
              <strong style={{ color: '#111115' }}>Digital QR Admission Ticket</strong> will be delivered directly to your{' '}
              <strong style={{ color: '#22c55e' }}>WhatsApp</strong> and <strong style={{ color: '#111115' }}>Email</strong>!
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {mode === 'modal' ? (
              <button
                type="button"
                onClick={() => {
                  handleResetAll();
                  onClose?.();
                }}
                className="sbg-btn-register"
                style={{ flex: 1, padding: '11px 20px' }}
              >
                Done
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetAll}
                className="sbg-btn-register"
                style={{ flex: 1, padding: '11px 20px' }}
              >
                Register Another Attendee
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (mode === 'page') {
    return innerContent;
  }

  return (
    <div
      className="sbg-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      {innerContent}
    </div>
  );
}
