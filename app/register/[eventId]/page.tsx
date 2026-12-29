import Link from 'next/link';
import RegistrationModal from '../../_components/RegistrationModal';

export default async function EventRegisterPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  return (
    <div style={{ paddingTop: '88px', paddingBottom: '56px', paddingLeft: 'max(16px, 5%)', paddingRight: 'max(16px, 5%)', position: 'relative', zIndex: 1 }}>
      <div style={{ maxWidth: '550px', margin: '0 auto 16px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link
          href="/#home"
          style={{
            fontSize: '0.84rem',
            fontWeight: 600,
            color: 'var(--accent)',
            textDecoration: 'none',
          }}
        >
          ← Back to Community Day Home
        </Link>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Direct Event Registration
        </span>
      </div>
      <RegistrationModal mode="page" preselectedEventId={eventId} />
    </div>
  );
}
