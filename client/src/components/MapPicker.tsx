import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface MapPickerProps {
  latitude?: number;
  longitude?: number;
  onLocationChange: (lat: number, lng: number) => void;
  address?: string;
}

export function MapPicker({ latitude, longitude, onLocationChange, address }: MapPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [searchAddress, setSearchAddress] = useState(address || "");
  const [isSearching, setIsSearching] = useState(false);

  // Default to Ho Chi Minh City
  const defaultLat = latitude || 10.8231;
  const defaultLng = longitude || 106.6297;

  useEffect(() => {
    // Load Leaflet CSS and JS
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    if (!(window as any).L) {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = initMap;
      document.body.appendChild(script);
    } else {
      initMap();
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const initMap = () => {
    if (!mapContainerRef.current || mapRef.current) return;

    const L = (window as any).L;
    if (!L) return;

    // Initialize map
    const map = L.map(mapContainerRef.current).setView([defaultLat, defaultLng], 13);

    // Add OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    // Add marker
    const marker = L.marker([defaultLat, defaultLng], {
      draggable: true,
    }).addTo(map);

    marker.on("dragend", function (e: any) {
      const position = e.target.getLatLng();
      onLocationChange(position.lat, position.lng);
    });

    // Click to move marker
    map.on("click", function (e: any) {
      marker.setLatLng(e.latlng);
      onLocationChange(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;
  };

  const handleSearch = async () => {
    if (!searchAddress.trim()) {
      toast.error("Vui lòng nhập địa chỉ cần tìm");
      return;
    }

    setIsSearching(true);

    try {
      // Use Nominatim API for geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchAddress
        )}&countrycodes=vn&limit=1`
      );

      const data = await response.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);

        if (mapRef.current && markerRef.current) {
          const L = (window as any).L;
          mapRef.current.setView([lat, lng], 15);
          markerRef.current.setLatLng([lat, lng]);
          onLocationChange(lat, lng);
          toast.success("Đã tìm thấy vị trí!");
        }
      } else {
        toast.error("Không tìm thấy địa chỉ. Vui lòng thử lại với địa chỉ khác.");
      }
    } catch (error) {
      toast.error("Có lỗi khi tìm kiếm địa chỉ");
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleGetCurrentLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          if (mapRef.current && markerRef.current) {
            const L = (window as any).L;
            mapRef.current.setView([lat, lng], 15);
            markerRef.current.setLatLng([lat, lng]);
            onLocationChange(lat, lng);
            toast.success("Đã lấy vị trí hiện tại!");
          }
        },
        (error) => {
          toast.error("Không thể lấy vị trí hiện tại. Vui lòng bật GPS.");
          console.error(error);
        }
      );
    } else {
      toast.error("Trình duyệt không hỗ trợ định vị");
    }
  };

  return (
    <Card className="p-4 space-y-4">
      <div>
        <Label>Chọn vị trí trên bản đồ</Label>
        <p className="text-sm text-muted-foreground">
          Click vào bản đồ hoặc kéo marker để chọn vị trí chính xác
        </p>
      </div>

      {/* Search */}
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            placeholder="Nhập địa chỉ để tìm kiếm..."
            value={searchAddress}
            onChange={(e) => setSearchAddress(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button type="button" onClick={handleSearch} disabled={isSearching} variant="outline">
          <Search className="h-4 w-4" />
        </Button>
        <Button type="button" onClick={handleGetCurrentLocation} variant="outline">
          <MapPin className="h-4 w-4" />
        </Button>
      </div>

      {/* Map */}
      <div
        ref={mapContainerRef}
        className="w-full h-[400px] rounded-lg border"
        style={{ zIndex: 0 }}
      />

      {/* Coordinates Display */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <Label>Vĩ độ (Latitude)</Label>
          <Input value={latitude?.toFixed(6) || defaultLat.toFixed(6)} readOnly />
        </div>
        <div>
          <Label>Kinh độ (Longitude)</Label>
          <Input value={longitude?.toFixed(6) || defaultLng.toFixed(6)} readOnly />
        </div>
      </div>
    </Card>
  );
}

