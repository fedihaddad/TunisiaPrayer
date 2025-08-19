import { Prayer } from "@shared/schema";
import { cn } from "@/lib/utils";

interface PrayerCardProps {
  prayer: Prayer;
  isCurrent: boolean;
}

export function PrayerCard({ prayer, isCurrent }: PrayerCardProps) {
  const iconClass = prayer.icon;
  
  return (
    <div
      className={cn(
        "flex items-center justify-between p-4 rounded-xl shadow-sm transition-all duration-300",
        isCurrent
          ? "bg-gradient-to-r from-islamic-green to-green-600 text-white shadow-md"
          : "bg-white border border-gray-100"
      )}
    >
      <div className="flex items-center space-x-3">
        <div
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center",
            isCurrent
              ? "bg-white bg-opacity-20"
              : prayer.name === 'asr'
              ? "bg-warm-orange bg-opacity-10"
              : prayer.name === 'maghrib'
              ? "bg-deep-blue bg-opacity-10"
              : prayer.name === 'isha'
              ? "bg-indigo-500 bg-opacity-10"
              : "bg-islamic-green bg-opacity-10"
          )}
        >
          <i
            className={cn(
              iconClass,
              isCurrent
                ? "text-white"
                : prayer.name === 'asr'
                ? "text-warm-orange"
                : prayer.name === 'maghrib'
                ? "text-deep-blue"
                : prayer.name === 'isha'
                ? "text-indigo-500"
                : "text-islamic-green"
            )}
          />
        </div>
        <div>
          <div className={cn("font-medium", isCurrent ? "text-white" : "text-gray-800")}>
            {prayer.displayName}
          </div>
          <div className={cn("text-xs", isCurrent ? "opacity-90" : "text-gray-500")}>
            {prayer.description}
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <div className={cn("text-lg font-semibold", isCurrent ? "text-white" : "text-gray-800")}>
          {prayer.time}
        </div>
        {isCurrent && (
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
        )}
      </div>
    </div>
  );
}
