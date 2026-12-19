import { Suspense } from 'react';
import { getNow } from 'data-access/now/getNow';
import { plural, shortDate } from 'data-access/now/format';
import { WorldMap } from './WorldMap';
import styles from './WorldMap.module.scss';

const EARTH_CIRCUMFERENCE_KM = 40075;

/** The map and flight numbers for the Travel card on the board. Renders nothing until pulsar's tables exist. */
export const TravelStory = () => (
  <Suspense fallback={null}>
    <TravelStoryAsync />
  </Suspense>
);

const TravelStoryAsync = async () => {
  const { travel } = await getNow();
  if (!travel) return null;

  const laps = travel.distanceKm / EARTH_CIRCUMFERENCE_KM;
  const last = travel.lastFlight;

  return (
    <div className={styles.onPaper}>
      <WorldMap routes={travel.routes} places={travel.places} />
      <p className={styles.caption}>
        {plural(travel.flights, 'flight')}
        {travel.firstYear ? ` since ${travel.firstYear}` : ''}, {travel.distanceKm.toLocaleString()} km in all
        {laps >= 1 ? ` (${laps.toFixed(1)} times round the Earth)` : ''}.
        {last && ` Most recently ${last.from.city} to ${last.to.city}, ${shortDate(last.departureDate)}.`}
      </p>
    </div>
  );
};
