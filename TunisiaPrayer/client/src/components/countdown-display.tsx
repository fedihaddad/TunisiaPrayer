import { CountdownTime } from "@shared/schema";

interface CountdownDisplayProps {
  countdown: CountdownTime;
  nextPrayerName: string;
  nextPrayerTime: string;
}

export function CountdownDisplay({ countdown, nextPrayerName, nextPrayerTime }: CountdownDisplayProps) {
  return (
    <div className="bg-gradient-to-br from-warm-orange to-orange-600 text-white rounded-2xl p-6 mb-6 shadow-lg">
      <div className="text-center">
        <div className="text-sm font-medium opacity-90 mb-2">Next Prayer</div>
        <div className="text-2xl font-bold mb-4">{nextPrayerName}</div>
        
        <div className="flex justify-center space-x-4 mb-4">
          <div className="text-center">
            <div className="text-3xl font-bold">{countdown.hours.toString().padStart(2, '0')}</div>
            <div className="text-xs opacity-80">Hours</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{countdown.minutes.toString().padStart(2, '0')}</div>
            <div className="text-xs opacity-80">Minutes</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{countdown.seconds.toString().padStart(2, '0')}</div>
            <div className="text-xs opacity-80">Seconds</div>
          </div>
        </div>
        
        <div className="text-sm opacity-90">
          Prayer time: <span className="font-semibold">{nextPrayerTime}</span>
        </div>
      </div>
    </div>
  );
}
