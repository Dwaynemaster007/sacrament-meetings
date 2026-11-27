import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import MeetingDetail from '@/components/MeetingDetail';
import PrintButton from '@/components/PrintButton';
import DeleteMeetingButton from '@/components/DeleteMeetingButton';
import { MEETING_TYPE_LABELS, WARD_NAME, formatMeetingDate } from '@/lib/meeting-utils';
import { getMeetingById } from '@/lib/meetings-db';
import type { SacramentMeeting } from '@/lib/types';
import { getSession } from '@/lib/session';

interface MeetingPageProps {
  params: Promise<{ id: string }>;
}

/** Only digits count as an id; "abc" or "1.5" show the not-found page without a database call. */
async function findMeeting(id: string): Promise<SacramentMeeting | null> {
  return /^\d+$/.test(id) ? getMeetingById(Number(id)) : null;
}

/** e.g. "Sacrament Meeting for Mbabane Ward. Conducting: Brother Dube. Speakers: Sister Nkosi, Brother Shongwe." */
function describeMeeting(meeting: SacramentMeeting): string {
  const speakers = meeting.speakers.filter((item) => item.type === 'speaker').map((item) => item.name);
  const parts = [
    `${MEETING_TYPE_LABELS[meeting.meetingType]} for ${WARD_NAME}.`,
    `Conducting: ${meeting.conducting}.`,
    speakers.length > 0 ? `Speakers: ${speakers.join(', ')}.` : '',
  ];
  const text = parts.filter(Boolean).join(' ');
  return text.length <= 160 ? text : `${text.slice(0, 159).trimEnd()}…`;
}

// Each program gets its own title and description from the database, so a shared link
// (e.g. in a ward WhatsApp group) shows the date and who is speaking.
export async function generateMetadata({ params }: MeetingPageProps): Promise<Metadata> {
  const { id } = await params;
  const meeting = await findMeeting(id);

  if (!meeting) {
    return { title: 'Meeting not found', description: 'This sacrament meeting could not be found.' };
  }

  const title = formatMeetingDate(meeting.date);
  const description = describeMeeting(meeting);

  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${WARD_NAME}`,
      description,
      type: 'article',
      // Setting openGraph here replaces the inherited one, so the site image is listed again.
      images: ['/opengraph-image.png'],
    },
  };
}

export default async function MeetingPage({ params }: MeetingPageProps) {
  const { id } = await params;
  const [meeting, session] = await Promise.all([findMeeting(id), getSession()]);

  if (!meeting) notFound();
  const canManage = Boolean(session?.user);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/meetings" className="text-sm font-semibold text-brand hover:underline">
          ← Back to all meetings
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          {canManage && (
            <>
              <Link
                href={`/meetings/${meeting.id}/edit`}
                className="rounded-lg border border-brand px-4 py-2 text-sm font-semibold text-brand hover:bg-brand hover:text-white"
              >
                Edit
              </Link>
              <DeleteMeetingButton
                id={meeting.id}
                label={formatMeetingDate(meeting.date)}
                className="rounded-lg border border-red-700 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-700 hover:text-white disabled:opacity-60"
              />
            </>
          )}
          <PrintButton />
        </div>
      </div>
      <MeetingDetail meeting={meeting} />
    </>
  );
}
