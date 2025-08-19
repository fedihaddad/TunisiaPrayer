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
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string>("");
  const [showCitySelector, setShowCitySelector] = useState(false);
  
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

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen shadow-lg">
      {/* Header */}
      <header className="bg-gradient-to-r from-islamic-green to-deep-blue text-white p-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <MapPin className="w-5 h-5" />
            <span className="font-medium">
              {prayerData?.location.city || "Locating..."}, Tunisia
            </span>
          </div>
          <Button
            onClick={handleRefreshLocation}
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-white bg-opacity-20 hover:bg-opacity-30 transition-all duration-300 text-white hover:text-white"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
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
        <div className="p-6 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Select Your City</h3>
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
        <div className="p-6">
          <CountdownDisplay
            countdown={countdown}
            nextPrayerName={nextPrayer.displayName}
            nextPrayerTime={formatTime(nextPrayer.time)}
          />
        </div>
      )}

      {/* Prayer Times List */}
      <div className="px-6 pb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Prayer Times</h2>
        
        {prayerLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : prayers.length > 0 ? (
          <div className="space-y-3">
            {prayers.map((prayer) => (
              <PrayerCard
                key={prayer.name}
                prayer={prayer}
                isCurrent={currentPrayer?.name === prayer.name}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Select a location to view prayer times</p>
          </div>
        )}
      </div>

      {/* Additional Info */}
      <div className="px-6 pb-8">
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Calculation Method</span>
            <span className="font-medium">Muslim World League</span>
          </div>
          <div className="flex items-center justify-between text-sm text-gray-600 mt-2">
            <span>Juristic Method</span>
            <span className="font-medium">Shafi'i</span>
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
