import { redirect } from 'next/navigation';

export default function LegacyPassportGatewayRedirect() {
  redirect('/register');
}
