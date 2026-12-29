import { redirect } from 'next/navigation';

export default function LegacyEPassportRedirect() {
  redirect('/register');
}
