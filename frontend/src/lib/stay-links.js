export function bookingUrl(s) {
  const q = new URLSearchParams({
    ss: s.destination.trim(),
    checkin: s.checkIn,
    checkout: s.checkOut,
    group_adults: String(s.adults),
    no_rooms: String(s.rooms),
    group_children: '0',
    selected_currency: 'VND',
  });
  return `https://www.booking.com/searchresults.html?${q}`;
}

export function validSearch(s) {
  return (
    !!s.destination.trim() &&
    /^\d{4}-\d{2}-\d{2}$/.test(s.checkIn) &&
    /^\d{4}-\d{2}-\d{2}$/.test(s.checkOut) &&
    s.checkOut > s.checkIn &&
    Number.isInteger(s.adults) &&
    s.adults >= 1 &&
    s.adults <= 30 &&
    Number.isInteger(s.rooms) &&
    s.rooms >= 1 &&
    s.rooms <= 15 &&
    s.rooms <= s.adults
  );
}
