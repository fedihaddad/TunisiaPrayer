import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

interface LocationPermissionModalProps {
  open: boolean;
  onAllowLocation: () => void;
  onSelectCity: () => void;
}

export function LocationPermissionModal({
  open,
  onAllowLocation,
  onSelectCity,
}: LocationPermissionModalProps) {
  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-islamic-green bg-opacity-10 rounded-full flex items-center justify-center mb-4">
            <MapPin className="w-8 h-8 text-islamic-green" />
          </div>
          <DialogTitle className="text-lg font-semibold text-gray-800">
            Location Access
          </DialogTitle>
          <DialogDescription className="text-gray-600 text-sm">
            We need your location to provide accurate prayer times for your area in Tunisia.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 mt-6">
          <Button
            onClick={onAllowLocation}
            className="w-full bg-islamic-green text-white hover:bg-green-700 transition-colors duration-300"
          >
            Allow Location
          </Button>
          <Button
            onClick={onSelectCity}
            variant="outline"
            className="w-full border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors duration-300"
          >
            Select City Manually
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
