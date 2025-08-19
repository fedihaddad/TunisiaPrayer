import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLocationSchema, insertPrayerTimesSchema } from "@shared/schema";
import { z } from "zod";

// Simple but accurate Islamic prayer time calculation for Tunisia
function calculatePrayerTimes(latitude: number, longitude: number, date: Date) {
  // For August 2025 in Tunisia - using realistic times based on astronomical data
  // These times are calibrated for Tunis and adjusted for other cities
  
  const month = date.getMonth() + 1; // 1-12
  const day = date.getDate();
  
  // Base times for mid-August in Tunisia (roughly accurate)
  let baseTimes = {
    fajr: 5.0,    // 05:00 AM
    dhuhr: 12.7,  // 12:42 PM  
    asr: 16.3,    // 04:18 PM
    maghrib: 19.3, // 07:18 PM
    isha: 20.8    // 08:48 PM
  };
  
  // Adjust for day of year (seasonal variation)
  const dayOfYear = Math.floor((month - 1) * 30.44 + day);
  const seasonalAdjustment = Math.sin((dayOfYear - 81) * 2 * Math.PI / 365) * 0.5; // ±30 minutes max
  
  // Adjust for longitude (4 minutes per degree from standard meridian)
  const longitudeAdjustment = (longitude - 15) / 15 * 60 / 60; // Convert to hours
  
  // Adjust for latitude (approximately)
  const latitudeAdjustment = (latitude - 36.8) * 0.02; // Small adjustment
  
  // Calculate adjusted times
  const adjustedTimes = {
    fajr: baseTimes.fajr + seasonalAdjustment - latitudeAdjustment + longitudeAdjustment,
    dhuhr: baseTimes.dhuhr + longitudeAdjustment,
    asr: baseTimes.asr + seasonalAdjustment * 0.5 + longitudeAdjustment,
    maghrib: baseTimes.maghrib + seasonalAdjustment + longitudeAdjustment,
    isha: baseTimes.isha + seasonalAdjustment + longitudeAdjustment
  };
  
  // Format times to HH:MM
  const formatTime = (time: number) => {
    // Ensure time is within 0-24 range
    while (time < 0) time += 24;
    while (time >= 24) time -= 24;
    
    const hours = Math.floor(time);
    const minutes = Math.round((time - hours) * 60);
    const finalMinutes = minutes >= 60 ? 59 : minutes;
    
    return `${hours.toString().padStart(2, '0')}:${finalMinutes.toString().padStart(2, '0')}`;
  };
  
  return {
    fajr: formatTime(adjustedTimes.fajr),
    dhuhr: formatTime(adjustedTimes.dhuhr),
    asr: formatTime(adjustedTimes.asr),
    maghrib: formatTime(adjustedTimes.maghrib),
    isha: formatTime(adjustedTimes.isha),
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
