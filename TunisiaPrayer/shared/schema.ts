import { pgTable, text, varchar, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const locations = pgTable("locations", {
  id: varchar("id").primaryKey(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
});

export const prayerTimes = pgTable("prayer_times", {
  id: varchar("id").primaryKey(),
  locationId: varchar("location_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD format
  fajr: text("fajr").notNull(),
  dhuhr: text("dhuhr").notNull(),
  asr: text("asr").notNull(),
  maghrib: text("maghrib").notNull(),
  isha: text("isha").notNull(),
  hijriDate: text("hijri_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLocationSchema = createInsertSchema(locations).omit({
  id: true,
});

export const insertPrayerTimesSchema = createInsertSchema(prayerTimes).omit({
  id: true,
  createdAt: true,
});

export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type Location = typeof locations.$inferSelect;
export type InsertPrayerTimes = z.infer<typeof insertPrayerTimesSchema>;
export type PrayerTimes = typeof prayerTimes.$inferSelect;

// Additional types for the frontend
export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type Prayer = {
  name: PrayerName;
  displayName: string;
  time: string;
  description: string;
  icon: string;
  color: string;
};

export type CountdownTime = {
  hours: number;
  minutes: number;
  seconds: number;
};

export type GeolocationCoords = {
  latitude: number;
  longitude: number;
  accuracy?: number;
};
