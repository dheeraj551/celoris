import { Metadata } from 'next';
import { CandidateGateway } from '@/components/interview/CandidateGateway';

export const metadata: Metadata = {
  title: 'Celoris Interview Gateway — Join Your Interview',
  description:
    'Enter your unique interview code to join your scheduled private interview session with the Celoris team.',
  openGraph: {
    title: 'Celoris Interview Gateway — Join Your Interview',
    description:
      'Enter your unique interview code to join your scheduled private interview session with the Celoris team.',
    url: 'https://celorisdesigns.com/interviews',
    siteName: 'Celoris Interview Gateway',
    type: 'website',
  },
};

export default function InterviewsPage() {
  return <CandidateGateway />;
}
