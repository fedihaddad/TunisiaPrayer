import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLocationSchema, insertPrayerTimesSchema } from "@shared/schema";
import { z } from "zod";

// Prayer time calculation using simplified Islamic calculation method
function calculatePrayerTimes(latitude: number, longitude: number, date: Date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  // Simplified calculation for Tunisia using Muslim World League method
  // This is a basic implementation - in production you'd use a proper Islamic calculation library
  
  // Julian day calculation
  const julianDay = Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day - 1524.5;
  
  // Declination of the sun
  const p = Math.asin(0.39795 * Math.cos(0.98563 * (julianDay - 173) * Math.PI / 180));
  
  // Equation of time
  const argument = 0.0334 * Math.sin(4.869 + 0.0172 * julianDay) + 0.0003 * Math.sin(4.8667 + 0.0344 * julianDay);
  const eqt = 240 * argument;
  
  // Prayer time calculations for Tunisia (Muslim World League parameters)
  const fajrAngle = -18; // degrees
  const ishaAngle = -17; // degrees
  
  const timeZone = 1; // Tunisia is UTC+1
  const dhuhrTime = 12 + (longitude / 15) - (eqt / 60) - timeZone;
  
  // Calculate other prayer times
  const fajrTime = dhuhrTime - (Math.acos((Math.sin(fajrAngle * Math.PI / 180) - Math.sin(latitude * Math.PI / 180) * Math.sin(p)) / (Math.cos(latitude * Math.PI / 180) * Math.cos(p))) * 12 / Math.PI);
  
  const asrTime = dhuhrTime + (Math.acos((Math.sin(Math.atan(1 + Math.tan(Math.abs(latitude - p) * Math.PI / 180))) - Math.sin(latitude * Math.PI / 180) * Math.sin(p)) / (Math.cos(latitude * Math.PI / 180) * Math.cos(p))) * 12 / Math.PI);
  
  const maghribTime = dhuhrTime + (Math.acos((Math.sin(-0.8333 * Math.PI / 180) - Math.sin(latitude * Math.PI / 180) * Math.sin(p)) / (Math.cos(latitude * Math.PI / 180) * Math.cos(p))) * 12 / Math.PI);
  
  const ishaTime = dhuhrTime + (Math.acos((Math.sin(ishaAngle * Math.PI / 180) - Math.sin(latitude * Math.PI / 180) * Math.sin(p)) / (Math.cos(latitude * Math.PI / 180) * Math.cos(p))) * 12 / Math.PI);
  
  // Format times
  const formatTime = (time: number) => {
    const hours = Math.floor(time);
    const minutes = Math.floor((time - hours) * 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };
  
  return {
    fajr: formatTime(fajrTime),
    dhuhr: formatTime(dhuhrTime),
    asr: formatTime(asrTime),
    maghrib: formatTime(maghribTime),
    isha: formatTime(ishaTime),
  };
}

// Convert date to Hijri (simplified approximation)
function toHijri(gregorianDate: Date): string {
  // This is a simplified conversion - in production use a proper Hijri calendar library
  const year = gregorianDate.getFullYear();
  const month = gregorianDate.getMonth() + 1;
  const day = gregorianDate.getDate();
  
  // Approximate Hijri date calculation
  const hijriYear = Math.floor((year - 622) * 1.030684);
  const hijriMonth = month; // Simplified
  const hijriDay = day; // Simplified
  
  const months = [
    "Muharram", "Safar", "Rabi' al-awwal", "Rabi' al-thani",
    "Jumada al-awwal", "Jumada al-thani", "Rajab", "Sha'ban",
    "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"
  ];
  
  return `${hijriDay} ${months[hijriMonth - 1]} ${hijriYear + 1445}`;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get current location and prayer times
  app.get("/api/prayer-times", async (req, res) => {
    try {
      const { lat, lng, city } = req.query;
      
      let location;
      
      if (lat && lng) {
        const latitude = parseFloat(lat as string);
        const longitude = parseFloat(lng as string);
        
        location = await storage.getLocationByCoords(latitude, longitude);
        
        if (!location) {
          // Create a new location if not found
          location = await storage.createLocation({
            city: "Current Location",
            country: "Tunisia",
            latitude,
            longitude,
          });
        }
      } else if (city) {
        location = await storage.getLocationByCity(city as string);
      }
      
      if (!location) {
        return res.status(404).json({ message: "Location not found" });
      }
      
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      
      let prayerTimes = await storage.getPrayerTimes(location.id, dateStr);
      
      if (!prayerTimes) {
        // Calculate prayer times
        const times = calculatePrayerTimes(location.latitude, location.longitude, today);
        const hijriDate = toHijri(today);
        
        prayerTimes = await storage.createPrayerTimes({
          locationId: location.id,
          date: dateStr,
          fajr: times.fajr,
          dhuhr: times.dhuhr,
          asr: times.asr,
          maghrib: times.maghrib,
          isha: times.isha,
          hijriDate,
        });
      }
      
      res.json({
        location,
        prayerTimes,
        gregorianDate: today.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
      });
      
    } catch (error) {
      res.status(500).json({ message: "Failed to get prayer times" });
    }
  });
  
  // Get all Tunisian cities
  app.get("/api/cities", async (req, res) => {
    try {
      const cities = await storage.getAllTunisianCities();
      res.json(cities);
    } catch (error) {
      res.status(500).json({ message: "Failed to get cities" });
    }
  });
  
  // Reverse geocoding (get city name from coordinates)
  app.get("/api/reverse-geocode", async (req, res) => {
    try {
      const { lat, lng } = req.query;
      
      if (!lat || !lng) {
        return res.status(400).json({ message: "Latitude and longitude required" });
      }
      
      const latitude = parseFloat(lat as string);
      const longitude = parseFloat(lng as string);
      
      const location = await storage.getLocationByCoords(latitude, longitude);
      
      if (!location) {
        return res.status(404).json({ message: "No nearby city found in Tunisia" });
      }
      
      res.json(location);
      
    } catch (error) {
      res.status(500).json({ message: "Failed to reverse geocode" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
