import { Metadata } from 'next';
import { InterviewStudio } from '@/components/interview/InterviewStudio';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ roomId: string }>;
}): Promise<Metadata> {
  const { roomId } = await params;
  return {
    title: `Interview Room #${roomId} | Celoris`,
    description: `Private interview session #${roomId} with the Celoris hiring team.`,
    openGraph: {
      title: `Interview Room #${roomId} | Celoris`,
      description: `Join your scheduled private interview session #${roomId} with Celoris.`,
      url: `https://celorisdesigns.com/interviews/${roomId}`,
      siteName: 'Celoris Interview Gateway',
      type: 'website',
    },
  };
}

export default async function InterviewRoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ roomId: string }>;
  searchParams: Promise<{ role?: string; name?: string }>;
}) {
  const { roomId } = await params;
  const { role, name } = await searchParams;
  const initialRole = role === 'candidate' ? 'candidate' : 'interviewer';

  return (
    <InterviewStudio
      initialRoomId={roomId}
      defaultView="video"
      initialRole={initialRole}
      initialCandidateName={name}
    />
  );
}
