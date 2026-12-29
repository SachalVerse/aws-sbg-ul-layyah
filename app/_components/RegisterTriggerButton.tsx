'use client';

import React from 'react';
import { useRegisterModal } from './RegisterModalContext';

export default function RegisterTriggerButton({
  eventId,
  className = 'sbg-btn-register',
  style,
  children,
}: {
  eventId?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const { openModal } = useRegisterModal();

  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => openModal(eventId)}
    >
      {children}
    </button>
  );
}
