import { useState, useEffect, useRef } from "react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import ToolFormCard from "../components/ToolFormCard";
import { Button } from "../components/ui/button";
import { loadGoogleMaps, geocodeAddress, getCurrentPosition, reverseGeocode } from "../lib/googleMaps";
import PlaceAutocompleteInput from "../components/PlaceAutocompleteInput";
import { MapPin, Loader2, Copy, Check, Locate } from "lucide-react";

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

export default function CoordinatesFinderPage() {
  const [search, setSearch] = useState("");
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const handleSearch = async () => {
    if (!search.trim()) return;
    setError("");
    setLoading(true);
    try {
      const res = await geocodeAddress(search.trim());
      setCoords({ lat: res.lat, lng: res.lng, formatted: res.formatted });
    } catch (e) {
      setError(e.message || "Address not found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!API_KEY || !mapRef.current) return;
    let cancelled = false;
    const center = coords ? { lat: coords.lat, lng: coords.lng } : { lat: 20, lng: 0 };
    const zoom = coords ? 15 : 2;
    loadGoogleMaps().then((maps) => {
      if (!maps || cancelled) return;
      const map = new maps.Map(mapRef.current, { center, zoom });
      let marker = null;
      if (coords) {
        marker = new maps.Marker({
          position: center,
          map,
          title: coords.formatted,
        });
        markerRef.current = marker;
      } else {
        getCurrentPosition().then((pos) => {
          if (cancelled || !pos) return;
          map.setCenter(pos);
          map.setZoom(12);
          new maps.Marker({ position: pos, map, title: "You are here" });
        });
      }
      map.addListener("click", (e) => {
        const lat = e.latLng.lat();
        const lng = e.latLng.lng();
        setCoords({ lat, lng, formatted: `${lat.toFixed(6)}, ${lng.toFixed(6)}` });
      });
      return () => {
        if (marker) marker.setMap(null);
        markerRef.current = null;
      };
    });
    return () => {
      cancelled = true;
    };
  }, [coords]);

  const useMyLocation = () => {
    getCurrentPosition().then((pos) => {
      if (!pos) return;
      reverseGeocode(pos.lat, pos.lng)
        .then((r) => {
          setSearch(r.formatted);
          setCoords({ lat: pos.lat, lng: pos.lng, formatted: r.formatted });
        })
        .catch(() => setCoords({ lat: pos.lat, lng: pos.lng, formatted: `${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}` }));
    });
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolPageShell containerClassName="max-w-4xl">
        <ToolPageHeader
          title="Coordinates Finder"
          description="Search an address to get its coordinates, or click on the map to get the lat/lng of any point."
        />

        <ToolFormCard
          title="Search address"
          description="Get coordinates for an address or place name"
          icon={MapPin}
          className="mb-6"
        >
            <div className="flex gap-2">
              <PlaceAutocompleteInput
                value={search}
                onChange={setSearch}
                onPlaceSelect={({ formatted, lat, lng }) => {
                  setSearch(formatted);
                  setCoords({ lat, lng, formatted });
                }}
                placeholder="Address or place"
                className="flex-1 input-theme"
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <Button onClick={handleSearch} disabled={loading} className="gap-2">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
                Find
              </Button>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            {coords && (
              <div className="space-y-2 p-3 bg-muted/50 border border-border rounded-lg">
                <p className="text-sm font-medium">Latitude: {coords.lat.toFixed(6)}</p>
                <p className="text-sm font-medium">Longitude: {coords.lng.toFixed(6)}</p>
                <p className="text-xs text-muted-foreground break-all">{coords.formatted}</p>
                <Button variant="outline" size="sm" onClick={() => copyText(`${coords.lat}, ${coords.lng}`)} className="gap-2">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy lat, lng"}
                </Button>
              </div>
            )}
        </ToolFormCard>

        <ToolFormCard
          title="Map"
          description={"Click the map to get coordinates, or search an address above."}
          contentClassName="space-y-0 p-0"
        >
          <div className="flex flex-wrap gap-2 px-5 pt-4 pb-3">
            <Button type="button" variant="outline" size="sm" onClick={useMyLocation} className="gap-1.5">
              <Locate className="h-4 w-4" />
              Use my location
            </Button>
          </div>
          <div ref={mapRef} className="w-full h-[400px] rounded-b-xl" />
        </ToolFormCard>
    </ToolPageShell>
  );
}
