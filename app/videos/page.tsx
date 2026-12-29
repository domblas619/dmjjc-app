import type { Metadata } from "next";
import { PageSection } from "@/components/page-section";
import { VideoLibrary } from "@/components/video-library";
import { getVideos } from "@/lib/sanity/queries";

export const metadata: Metadata = {
  title: "Videos"
};

export const revalidate = 60;

export default async function VideosPage() {
  const videos = await getVideos();

  return (
    <PageSection
      title="Training Videos"
      description="Movement, drills, and study material for students."
      tone="dark"
    >
      <VideoLibrary videos={videos} />
    </PageSection>
  );
}
