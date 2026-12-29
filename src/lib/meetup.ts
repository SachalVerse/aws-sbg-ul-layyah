/**
 * Optional Meetup Integration Module for AWS SBG Layyah
 * 
 * Provides optional synchronization of public event details from Meetup.com.
 * Per project specifications:
 * - Does not scrape private attendee data.
 * - Does not make the internal registration or attendance platform dependent on Meetup.
 * - Operates as an optional discovery bridge.
 */

export interface MeetupEvent {
  id: string;
  title: string;
  description: string;
  dateTime: string;
  eventUrl: string;
  venue?: {
    name: string;
    address: string;
    city: string;
  };
}

export async function fetchMeetupPublicEvents(groupUrlname?: string): Promise<MeetupEvent[]> {
  const group = groupUrlname || process.env.MEETUP_GROUP_URLNAME;
  if (!group) {
    return [];
  }

  try {
    // Optional Meetup public GraphQL / REST endpoint
    const res = await fetch(`https://api.meetup.com/${encodeURIComponent(group)}/events?status=upcoming&page=10`, {
      headers: {
        'Accept': 'application/json',
      },
      next: { revalidate: 3600 },
    } as any);

    if (!res.ok) {
      return [];
    }

    const data = await res.json();
    if (!Array.isArray(data)) return [];

    return data.map((item: any) => ({
      id: item.id,
      title: item.name,
      description: item.description?.replace(/<[^>]*>/g, '') || '',
      dateTime: item.local_date ? `${item.local_date} ${item.local_time || ''}` : '',
      eventUrl: item.link,
      venue: item.venue ? {
        name: item.venue.name,
        address: item.venue.address_1,
        city: item.venue.city,
      } : undefined,
    }));
  } catch (error) {
    console.warn('[Meetup Integration Notice] Could not fetch external Meetup events:', error);
    return [];
  }
}
