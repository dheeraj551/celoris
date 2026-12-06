import type { Metadata } from "next"
import { SundayContestsClient } from "@/components/contests/SundayContestsClient"

export const metadata: Metadata = {
  title: "Sunday Creative Reel Contests — Win 5,000 Credits | Celoris",
  description:
    "Participate in Celoris Sunday Creative Reel Contests. Reserve your weekly creator seat for 500 credits and compete to win up to 3,000 in-app Celoris credits.",
}

export default function CommunityContestsPage() {
  return <SundayContestsClient />
}
