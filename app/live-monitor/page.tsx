import type { Metadata } from 'next'
import { LiveMonitorClient } from '@/components/live-monitor/LiveMonitorClient'

export const metadata: Metadata = {
  title: 'Celoris Live Monitor (9:16 Broadcast)',
  description: 'Live 9:16 broadcast monitor for Celoris verified jobs, student inquiries, Sunday contests, and Prompt Box drops.',
  robots: { index: false, follow: false },
}

export default function LiveMonitorPage() {
  return <LiveMonitorClient />
}
