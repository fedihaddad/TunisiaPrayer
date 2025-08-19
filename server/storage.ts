import { type Location, type InsertLocation, type PrayerTimes, type InsertPrayerTimes } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getLocationByCoords(latitude: number, longitude: number): Promise<Location | undefined>;
  getLocationByCity(city: string): Promise<Location | undefined>;
  createLocation(location: InsertLocation): Promise<Location>;
  getPrayerTimes(locationId: string, date: string): Promise<PrayerTimes | undefined>;
  createPrayerTimes(prayerTimes: InsertPrayerTimes): Promise<PrayerTimes>;
  getAllTunisianCities(): Promise<Location[]>;
}

export class MemStorage implements IStorage {
  private locations: Map<string, Location>;
  private prayerTimes: Map<string, PrayerTimes>;

  constructor() {
    this.locations = new Map();
    this.prayerTimes = new Map();
    
    // Initialize with major Tunisian cities
    this.initializeTunisianCities();
  }

  private initializeTunisianCities() {
    const tunisianCities = [
      { city: "Tunis", latitude: 36.8065, longitude: 10.1815 },
      { city: "Sfax", latitude: 34.7406, longitude: 10.7603 },
      { city: "Sousse", latitude: 35.8256, longitude: 10.6369 },
      { city: "Kairouan", latitude: 35.6781, longitude: 10.0963 },
      { city: "Bizerte", latitude: 37.2746, longitude: 9.8739 },
      { city: "Gabès", latitude: 33.8815, longitude: 10.0982 },
      { city: "Ariana", latitude: 36.8621, longitude: 10.1946 },
      { city: "Gafsa", latitude: 34.4250, longitude: 8.7842 },
      { city: "Monastir", latitude: 35.7643, longitude: 10.8264 },
      { city: "Ben Arous", latitude: 36.7540, longitude: 10.2277 },
    ];

    tunisianCities.forEach(cityData => {
      const id = randomUUID();
      const location: Location = {
        id,
        city: cityData.city,
        country: "Tunisia",
        latitude: cityData.latitude,
        longitude: cityData.longitude,
      };
      this.locations.set(id, location);
    });
  }

  async getLocationByCoords(latitude: number, longitude: number): Promise<Location | undefined> {
    // Find the closest Tunisian city (within reasonable distance)
    let closestLocation: Location | undefined;
    let minDistance = Infinity;

    for (const location of Array.from(this.locations.values())) {
      const distance = this.calculateDistance(latitude, longitude, location.latitude, location.longitude);
      if (distance < minDistance && distance < 100) { // Within 100km
        minDistance = distance;
        closestLocation = location;
      }
    }

    return closestLocation;
  }

  async getLocationByCity(city: string): Promise<Location | undefined> {
    return Array.from(this.locations.values()).find(
      (location) => location.city.toLowerCase() === city.toLowerCase()
    );
  }

  async createLocation(insertLocation: InsertLocation): Promise<Location> {
    const id = randomUUID();
    const location: Location = { ...insertLocation, id };
    this.locations.set(id, location);
    return location;
  }

  async getPrayerTimes(locationId: string, date: string): Promise<PrayerTimes | undefined> {
    const key = `${locationId}-${date}`;
    return this.prayerTimes.get(key);
  }

  async createPrayerTimes(insertPrayerTimes: InsertPrayerTimes): Promise<PrayerTimes> {
    const id = randomUUID();
    const key = `${insertPrayerTimes.locationId}-${insertPrayerTimes.date}`;
    const prayerTimes: PrayerTimes = { 
      ...insertPrayerTimes, 
      id,
      createdAt: new Date(),
    };
    this.prayerTimes.set(key, prayerTimes);
    return prayerTimes;
  }

  async getAllTunisianCities(): Promise<Location[]> {
    return Array.from(this.locations.values());
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in kilometers
    return d;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}

export const storage = new MemStorage();
