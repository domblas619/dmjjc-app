import type { Metadata } from "next";
import { EventsBoard } from "@/components/events-board";
import { PageSection } from "@/components/page-section";
import { getUpcomingEvents } from "@/lib/content-filters";
import { getEvents } from "@/lib/sanity/queries";

export const metadata: Metadata = {
  title: "Events"
};

export const revalidate = 60;

export default async function EventsPage() {
  const events = await getEvents();
  const upcomingEvents = getUpcomingEvents(events);

  return (
    <PageSection
      eyebrow="Plan your training"
      title="Calendar"
      description="Upcoming club events and changes to your regular classes."
      tone="dark"
    >
      <EventsBoard events={upcomingEvents} />
    </PageSection>
  );
}
