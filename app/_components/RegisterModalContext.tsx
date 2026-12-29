'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import RegistrationModal from './RegistrationModal';

export interface ClientRegistrationConfig {
  isOpen: boolean;
  openButtonLabel: string;
  closedButtonLabel: string;
  closedMessage: string;
}

const DEFAULT_REG_CONFIG: ClientRegistrationConfig = {
  isOpen: true,
  openButtonLabel: 'Register Now',
  closedButtonLabel: 'Registration Closed',
  closedMessage:
    'Registration for this session is currently closed. Message our University of Layyah chapter WhatsApp helpdesk for upcoming workshop announcements.',
};

interface RegisterModalContextValue {
  isOpen: boolean;
  openModal: (eventId?: string) => void;
  closeModal: () => void;
  registrationConfig: ClientRegistrationConfig;
  refreshRegistrationConfig: () => void;
}

const RegisterModalContext = createContext<RegisterModalContextValue>({
  isOpen: false,
  openModal: () => {},
  closeModal: () => {},
  registrationConfig: DEFAULT_REG_CONFIG,
  refreshRegistrationConfig: () => {},
});

export function useRegisterModal() {
  return useContext(RegisterModalContext);
}

export function RegisterModalProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedEventId, setPreselectedEventId] = useState<string | undefined>(undefined);
  const [registrationConfig, setRegistrationConfig] =
    useState<ClientRegistrationConfig>(DEFAULT_REG_CONFIG);

  const refreshRegistrationConfig = useCallback(() => {
    if (typeof window === 'undefined') return;
    fetch('/api/register/events', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d?.registrationConfig) {
          setRegistrationConfig((prev) => ({
            ...prev,
            ...d.registrationConfig,
          }));
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (isAdmin) return;
    refreshRegistrationConfig();
  }, [isAdmin, pathname, refreshRegistrationConfig]);

  const openModal = useCallback((eventId?: string) => {
    setPreselectedEventId(eventId);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Automatically open registration modal if visitor lands on /#register or ?register=1
  useEffect(() => {
    if (isAdmin || typeof window === 'undefined') return;
    const checkUrlTrigger = () => {
      const hash = window.location.hash;
      const params = new URLSearchParams(window.location.search);
      if (hash === '#register' || params.get('register') === '1') {
        setIsOpen(true);
      }
    };
    checkUrlTrigger();
    window.addEventListener('hashchange', checkUrlTrigger);
    return () => window.removeEventListener('hashchange', checkUrlTrigger);
  }, [isAdmin]);

  return (
    <RegisterModalContext.Provider
      value={{
        isOpen,
        openModal,
        closeModal,
        registrationConfig,
        refreshRegistrationConfig,
      }}
    >
      {isAdmin ? (
        children
      ) : (
        <div className="sbg-shell">
          {children}
          <RegistrationModal
            mode="modal"
            isOpen={isOpen}
            onClose={closeModal}
            preselectedEventId={preselectedEventId}
            initialConfig={registrationConfig}
          />
        </div>
      )}
    </RegisterModalContext.Provider>
  );
}
