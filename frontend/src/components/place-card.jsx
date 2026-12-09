import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, MapPin } from 'lucide-react';

export function PlaceCard({ place }) {
  return (
    <Link href={`/explore/${place.slug}`} className="place-card">
      <div className="place-image">
        <Image
          src={place.image}
          alt={`Minh họa ${place.name}`}
          fill
          sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 33vw"
        />
        <span className="image-label">Minh họa</span>
        <span className="category-pill">{place.category}</span>
      </div>
      <div className="place-content">
        <p className="location"><MapPin size={14} />{place.city}</p>
        <h3>{place.name}</h3>
        <p className="muted line-clamp-2">{place.description}</p>
        <div className="card-link">Xem chi tiết <ArrowUpRight size={17} /></div>
      </div>
    </Link>
  );
}
