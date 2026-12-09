import Link from 'next/link';
import { CalendarDays, MapPin, ArrowUpRight, Wallet, Users } from 'lucide-react';
import { money, viDate, tripDays } from '@/lib/api';

export function TripCard({ trip }) {
  const spent = trip.spentVnd ?? 0;
  const pct = trip.budgetVnd > 0 ? Math.min(100, Math.round((spent / trip.budgetVnd) * 100)) : 0;
  const dayCount = tripDays(trip.startDate, trip.endDate).length;

  return (
    <Link href={`/trips/${trip.id}`} className="trip-card">
      <div className="trip-top">
        <span className="round-icon"><MapPin /></span>
        <span className="tag">{dayCount} ngày</span>
        <ArrowUpRight size={18} />
      </div>
      <h3>{trip.title}</h3>
      <p className="location"><MapPin size={15} />{trip.destination}</p>
      <p className="info-line small"><CalendarDays size={16} />{viDate(trip.startDate)} → {viDate(trip.endDate)}</p>
      <div className="trip-meta-pills">
        {typeof trip.memberCount === 'number' && (
          <span>
            <Users size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> {trip.memberCount} thành viên
          </span>
        )}
        {typeof trip.activityCount === 'number' && <span>· {trip.activityCount} hoạt động</span>}
      </div>
      <div className="budget-bar">
        <div className={spent > trip.budgetVnd ? 'over' : ''} style={{ width: `${pct}%` }} />
      </div>
      <div className="trip-bottom">
        <Wallet size={17} />
        <span>Đã chi {money(spent)}</span>
        <strong>/ {money(trip.budgetVnd)}</strong>
      </div>
    </Link>
  );
}
