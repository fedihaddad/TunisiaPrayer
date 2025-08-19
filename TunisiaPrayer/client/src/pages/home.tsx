import { useState, useEffect } from "react";
import { MapPin, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGeolocation } from "@/hooks/use-geolocation";
import { usePrayerTimes, useCities, formatPrayerTimes, getCurrentPrayer, getNextPrayer } from "@/hooks/use-prayer-times";
import { useCountdown } from "@/hooks/use-countdown";
import { LocationPermissionModal } from "@/components/location-permission-modal";
import { LoadingOverlay } from "@/components/loading-overlay";
import { PrayerCard } from "@/components/prayer-card";
import { CountdownDisplay } from "@/components/countdown-display";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  // Device orientation state
  const [deviceHeading, setDeviceHeading] = useState<number>(0);

  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      // 'alpha' is the compass heading (0 = North)
      if (typeof event.alpha === 'number') {
        setDeviceHeading(event.alpha);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [showCitySelector, setShowCitySelector] = useState(false);
    const [darkMode, setDarkMode] = useState(() => {
      if (typeof window !== "undefined") {
        return window.localStorage.getItem("theme") === "dark";
      }
      return false;
    });
  
  const { coordinates, error, loading, requestPermission } = useGeolocation();
  const { toast } = useToast();
  
  const { data: cities } = useCities();
  const { data: prayerData, isLoading: prayerLoading, error: prayerError, refetch } = usePrayerTimes(
    coordinates?.latitude,
    coordinates?.longitude,
    selectedCity
  );

  const prayers = prayerData ? formatPrayerTimes(prayerData.prayerTimes) : [];
  const currentPrayer = getCurrentPrayer(prayers);
  const nextPrayer = getNextPrayer(prayers);
  const countdown = useCountdown(nextPrayer);

  useEffect(() => {
    // Show location modal on first load if no location is available
    const timer = setTimeout(() => {
      if (!coordinates && !selectedCity && !loading) {
        setShowLocationModal(true);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [coordinates, selectedCity, loading]);

    useEffect(() => {
      if (darkMode) {
        document.documentElement.classList.add("dark");
        window.localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        window.localStorage.setItem("theme", "light");
      }
    }, [darkMode]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Location Error",
        description: error,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  useEffect(() => {
    if (prayerError) {
      toast({
        title: "Prayer Times Error",
        description: "Failed to load prayer times. Please try again.",
        variant: "destructive",
      });
    }
  }, [prayerError, toast]);

  const handleAllowLocation = () => {
    setShowLocationModal(false);
    requestPermission();
  };

  const handleSelectCity = () => {
    setShowLocationModal(false);
    setShowCitySelector(true);
  };

  const handleCitySelect = (city: string) => {
    setSelectedCity(city);
    setShowCitySelector(false);
  };

  const handleRefreshLocation = () => {
    if (coordinates) {
      refetch();
    } else {
      requestPermission();
    }
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

    // Qibla direction calculation
    const getQiblaDirection = (lat: number, lng: number) => {
      // Kaaba coordinates
      const kaabaLat = 21.4225;
      const kaabaLng = 39.8262;
      // Convert degrees to radians
      const deg2rad = (deg: number) => deg * (Math.PI / 180);
      const rad2deg = (rad: number) => rad * (180 / Math.PI);
      const userLatRad = deg2rad(lat);
      const userLngRad = deg2rad(lng);
      const kaabaLatRad = deg2rad(kaabaLat);
      const kaabaLngRad = deg2rad(kaabaLng);
      const dLng = kaabaLngRad - userLngRad;
      const y = Math.sin(dLng);
      const x = Math.cos(userLatRad) * Math.tan(kaabaLatRad) - Math.sin(userLatRad) * Math.cos(dLng);
      let bearing = Math.atan2(y, x);
      bearing = rad2deg(bearing);
      return (bearing + 360) % 360;
    };

    let qiblaDirection: number | null = null;
    if (coordinates) {
      qiblaDirection = getQiblaDirection(coordinates.latitude, coordinates.longitude);
    }

    return (
  <div className="max-w-5xl mx-auto min-h-screen shadow-xl bg-white dark:bg-card transition-colors duration-300 px-4 md:px-16 py-8 flex flex-col gap-10">
        {/* Header */}
    <header className="bg-gradient-to-r from-islamic-green to-deep-blue text-white p-8 md:p-10 rounded-3xl flex flex-col gap-6 shadow-lg">
          <div className="flex items-center justify-between mb-2 md:mb-4">
            <div className="flex items-center space-x-2">
              <MapPin className="w-5 h-5" />
              <span className="font-medium">
                {prayerData?.location.city || "Locating..."}, Tunisia
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleRefreshLocation}
                variant="ghost"
                size="sm"
                className="p-2 rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 transition-all duration-300 text-white hover:text-white"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
              {/* Dark mode toggle button */}
              <Button
                onClick={() => setDarkMode((prev) => !prev)}
                variant="outline"
                size="sm"
                aria-label="Toggle dark mode"
                className="p-2 rounded-full border-white border-opacity-30 bg-white bg-opacity-20 hover:bg-opacity-30 transition-all duration-300 text-white hover:text-white"
              >
                {darkMode ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m8.485-8.485l-.707.707M4.222 4.222l-.707.707M21 12h-1M4 12H3m16.485 4.485l-.707-.707M4.222 19.778l-.707-.707" /></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" /></svg>
                )}
              </Button>
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm opacity-90 mb-1">Today</div>
            <div className="text-lg font-semibold">
              {prayerData?.gregorianDate || new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
            <div className="text-sm opacity-90">
              {prayerData?.prayerTimes.hijriDate || "Loading Hijri date..."}
            </div>
          </div>
        </header>

      {/* City Selector */}
      {showCitySelector && cities && (
        <div className="p-8 bg-gray-50 dark:bg-card transition-colors duration-300 rounded-2xl shadow-md">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-card-foreground mb-6">Select Your City</h3>
          <Select onValueChange={handleCitySelect}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a city in Tunisia" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city.id} value={city.city}>
                  {city.city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Countdown */}
      {nextPrayer && (
        <div className="p-8 rounded-2xl bg-warm-orange/90 shadow-lg mb-4 flex flex-col items-center">
          <CountdownDisplay
            countdown={countdown}
            nextPrayerName={nextPrayer.displayName}
            nextPrayerTime={formatTime(nextPrayer.time)}
          />
        </div>
      )}

      {/* Prayer Times List */}
      <div className="px-2 md:px-6 pb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-card-foreground mb-6">Prayer Times</h2>
        {prayerLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 dark:bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : prayers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prayers.map((prayer) => (
              <PrayerCard
                key={prayer.name}
                prayer={prayer}
                isCurrent={currentPrayer?.name === prayer.name}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-muted-foreground">
            <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Select a location to view prayer times</p>
          </div>
        )}
      </div>

      {/* Qibla Direction Card */}
      <div className="px-2 md:px-6 pb-4">
        <div className="bg-gray-50 dark:bg-card rounded-2xl p-6 transition-colors duration-300 shadow-md flex flex-col items-center">
          <div className="text-xl font-bold mb-2 text-gray-800 dark:text-card-foreground">Qibla Direction</div>
          {qiblaDirection !== null ? (
            <div className="flex flex-col items-center">
              <div className="mb-2 text-base text-gray-600 dark:text-card-foreground">Direction to Mecca from your location:</div>
              <div className="flex items-center gap-2">
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="36" fill="#f3f4f6" stroke="#e5e7eb" strokeWidth="2" />
                  {/* Compass arrow rotates by (Qibla - device heading) */}
                  <g transform={`rotate(${qiblaDirection - deviceHeading},40,40)`}>
                    <polygon points="40,16 48,40 40,32 32,40" fill="#10b981" />
                  </g>
                  <text x="40" y="74" textAnchor="middle" fontSize="14" fill="#374151">N</text>
                </svg>
                <span className="font-semibold text-lg">{qiblaDirection.toFixed(1)}°</span>
              </div>
              <div className="text-sm text-gray-500 dark:text-muted-foreground">(Arrow points to Qibla. Rotate your device for live direction.)</div>
            </div>
          ) : (
            <div className="text-gray-500 dark:text-muted-foreground">Location required for Qibla direction</div>
          )}
        </div>
      </div>

      {/* Additional Info */}
      <div className="px-2 md:px-6 pb-8">
        <div className="bg-gray-50 dark:bg-card rounded-2xl p-6 transition-colors duration-300 shadow-md">
          <div className="flex items-center justify-between text-base text-gray-600 dark:text-card-foreground">
            <span>Calculation Method</span>
            <span className="font-semibold">Muslim World League</span>
          </div>
          <div className="flex items-center justify-between text-base text-gray-600 dark:text-card-foreground mt-2">
            <span>Juristic Method</span>
            <span className="font-semibold">Shafi'i</span>
          </div>
        </div>
      </div>

      {/* Modals */}
      <LocationPermissionModal
        open={showLocationModal}
        onAllowLocation={handleAllowLocation}
        onSelectCity={handleSelectCity}
      />

      <LoadingOverlay visible={loading} />
    </div>
  );
}
