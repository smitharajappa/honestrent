import Image from "next/image";
import { photoOf, takenLabel } from "@/lib/buildingPhotos";
import { MapThumb } from "../map/MapThumb";
import { cn } from "../ui/cn";

type Props = {
  building: {
    name: string;
    city: string;
    sample?: boolean;
    latitude: number | null;
    longitude: number | null;
  };
  /** How wide it is shown, so phones download a small copy. */
  sizes: string;
  /** True for the big picture at the top of a page: loads first. */
  priority?: boolean;
  /** Where the source line sits, when something else covers the bottom edge. */
  captionClassName?: string;
};

/**
 * The building from above: a dated government aerial photo, with the building in the middle.
 * A building without a photo (or a made-up one) shows the map picture instead.
 */
export function BuildingImage({ building, sizes, priority, captionClassName }: Props) {
  const photo = building.sample ? null : photoOf(building.name, building.city);
  if (!photo) {
    return (
      <MapThumb
        name={building.name}
        latitude={building.latitude}
        longitude={building.longitude}
        captionClassName={captionClassName}
      />
    );
  }
  const taken = takenLabel(photo);
  return (
    <div className="relative h-full w-full overflow-hidden bg-surface-muted">
      <Image
        src={`/images/buildings/${photo.file}`}
        alt={`${building.name} seen from above, ${taken}${photo.note ? `, ${photo.note}` : ""}`}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-brand shadow-raised"
      />
      <span
        className={cn(
          "absolute right-1 rounded-sm bg-surface/90 px-1 text-[11px] text-text-muted",
          captionClassName ?? "bottom-1",
        )}
      >
        Aerial photo, {taken} · USDA
        {photo.note && (
          <span className="block font-semibold">
            {photo.note[0].toUpperCase() + photo.note.slice(1)}
          </span>
        )}
      </span>
    </div>
  );
}
