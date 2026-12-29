import { redirect } from 'next/navigation';

export default function LegacyPassportRedirect() {
  redirect('/register');
}
