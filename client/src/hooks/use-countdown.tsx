import { useState, useEffect } from "react";
import { CountdownTime, Prayer } from "@shared/schema";

export function useCountdown(nextPrayer: Prayer | null): CountdownTime {
  const [countdown, setCountdown] = useState<CountdownTime>({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!nextPrayer) return;

    const updateCountdown = () => {
      const now = new Date();
      const [hours, minutes] = nextPrayer.time.split(':').map(Number);
      
      let targetTime = new Date();
      targetTime.setHours(hours, minutes, 0, 0);

      // If the prayer time has passed today, set target to tomorrow
      if (targetTime <= now) {
        targetTime.setDate(targetTime.getDate() + 1);
      }

      const timeDiff = targetTime.getTime() - now.getTime();

      if (timeDiff > 0) {
        const hoursLeft = Math.floor(timeDiff / (1000 * 60 * 60));
        const minutesLeft = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        const secondsLeft = Math.floor((timeDiff % (1000 * 60)) / 1000);

        setCountdown({
          hours: hoursLeft,
          minutes: minutesLeft,
          seconds: secondsLeft,
        });
      } else {
        setCountdown({ hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [nextPrayer]);

  return countdown;
}
