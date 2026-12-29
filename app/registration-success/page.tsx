import { redirect } from 'next/navigation';

export default function LegacyRegistrationSuccessRedirect() {
  redirect('/register');
}
