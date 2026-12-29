import { Suspense } from 'react';
import { ContributionGraph } from './ContributionGraph';
import { Timeline, TimelineSkeleton } from './Timeline/Timeline';
import { HomeLayout } from './HomeLayout';
import { MusicStats } from './MusicStats';
import { TopTrack } from './TopTrack';
import { ClaudeNote } from './ClaudeNote/ClaudeNote';
import { TravelStory } from './Travel/TravelStory';
import { AlbumGrid } from './Albums/AlbumGrid';
import { PosterShelf } from './PosterShelf/PosterShelf';
import { SongCard } from './TopSongs/SongCard';

export default function Page() {
  return (
    <HomeLayout
      topTrackSlot={<TopTrack />}
      musicStatsSlot={<MusicStats />}
      albumsSlot={<AlbumGrid />}
      travelSlot={<TravelStory />}
      noteSlot={
        <>
          <ClaudeNote />
          <PosterShelf />
        </>
      }
      songSlots={[<SongCard key={2} rank={2} />, <SongCard key={3} rank={3} />]}
      contributionsSlot={<ContributionGraph />}
      contributionsCardSlot={<ContributionGraph variant="card" />}
      feedSlot={
        <Suspense fallback={<TimelineSkeleton />}>
          <Timeline />
        </Suspense>
      }
    />
  );
}
