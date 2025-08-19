import { useQuery } from "@tanstack/react-query";
import { PrayerTimes, Location, Prayer, PrayerName } from "@shared/schema";

interface PrayerTimesResponse {
  location: Location;
  prayerTimes: PrayerTimes;
  gregorianDate: string;
}

export function usePrayerTimes(lat?: number, lng?: number, city?: string) {
  const queryParams = new URLSearchParams();
  
  if (lat && lng) {
    queryParams.append('lat', lat.toString());
    queryParams.append('lng', lng.toString());
  } else if (city) {
    queryParams.append('city', city);
  }

  return useQuery<PrayerTimesResponse>({
    queryKey: ['/api/prayer-times', queryParams.toString()],
    enabled: !!(lat && lng) || !!city,
  });
}

export function useCities() {
  return useQuery<Location[]>({
    queryKey: ['/api/cities'],
  });
}

export function formatPrayerTimes(prayerTimes: PrayerTimes): Prayer[] {
  const prayers: Prayer[] = [
    {
      name: 'fajr',
      displayName: 'Fajr',
      time: prayerTimes.fajr,
      description: 'Dawn Prayer',
      icon: 'fas fa-sun',
      color: 'bg-islamic-green',
    },
    {
      name: 'dhuhr',
      displayName: 'Dhuhr',
      time: prayerTimes.dhuhr,
      description: 'Noon Prayer',
      icon: 'fas fa-sun',
      color: 'bg-islamic-green',
    },
    {
      name: 'asr',
      displayName: 'Asr',
      time: prayerTimes.asr,
      description: 'Afternoon Prayer',
      icon: 'fas fa-sun',
      color: 'bg-warm-orange',
    },
    {
      name: 'maghrib',
      displayName: 'Maghrib',
      time: prayerTimes.maghrib,
      description: 'Sunset Prayer',
      icon: 'fas fa-moon',
      color: 'bg-deep-blue',
    },
    {
      name: 'isha',
      displayName: 'Isha',
      time: prayerTimes.isha,
      description: 'Night Prayer',
      icon: 'fas fa-moon',
      color: 'bg-indigo-500',
    },
  ];

  return prayers;
}

export function getCurrentPrayer(prayers: Prayer[]): Prayer | null {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();

  for (let i = 0; i < prayers.length; i++) {
    const prayer = prayers[i];
    const [hours, minutes] = prayer.time.split(':').map(Number);
    const prayerTime = hours * 60 + minutes;

    const nextPrayer = prayers[i + 1];
    if (nextPrayer) {
      const [nextHours, nextMinutes] = nextPrayer.time.split(':').map(Number);
      const nextPrayerTime = nextHours * 60 + nextMinutes;

      if (currentTime >= prayerTime && currentTime < nextPrayerTime) {
        return prayer;
      }
    } else {
      // Handle Isha to Fajr next day
      if (currentTime >= prayerTime || currentTime < 360) { // Before 6 AM
        return prayer;
      }
    }
  }

  return prayers[0]; // Default to Fajr
}

export function getNextPrayer(prayers: Prayer[]): Prayer | null {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();

  for (const prayer of prayers) {
    const [hours, minutes] = prayer.time.split(':').map(Number);
    const prayerTime = hours * 60 + minutes;

    if (currentTime < prayerTime) {
      return prayer;
    }
  }

  // If all prayers have passed, next prayer is Fajr tomorrow
  return prayers[0];
}
