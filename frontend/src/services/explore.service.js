import { api } from '@/lib/api';

// ---- T053/054: Explore Destinations ----

export async function searchDestinations({
  q = '',
  category = '',
  province = '',
  region = '',
  maxBudget = '',
  interest = '',
  sort = 'name',
  page = 0,
  size = 12,
} = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category && category !== 'ALL') params.set('category', category);
  if (province && province !== 'ALL') params.set('province', province);
  if (region && region !== 'ALL') params.set('region', region);
  if (maxBudget) params.set('maxBudget', String(maxBudget));
  if (interest) params.set('interest', interest);
  if (sort) params.set('sort', sort);
  params.set('page', String(page));
  params.set('size', String(size));
  const res = await api(`/destinations?${params.toString()}`);
  return res?.data ?? { items: [], page: 0, size, totalItems: 0, totalPages: 1 };
}

export async function searchGlobalPlaces({ q = '', category = 'ALL', limit = 20 } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category && category !== 'ALL') params.set('category', category);
  params.set('limit', String(limit));
  const res = await api(`/places/search?${params.toString()}`);
  return (
    res?.data ?? {
      query: q,
      providerUsed: 'FALLBACK',
      googlePlacesConfigured: false,
      providerNotice: '',
      googleMapsSearchUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || 'Việt Nam')}`,
      databaseCount: 0,
      externalCount: 0,
      databaseResults: [],
      externalResults: [],
    }
  );
}

export async function getDestinationDetail(idOrSlug) {
  const res = await api(`/destinations/${encodeURIComponent(idOrSlug)}`);
  return res?.data ?? res;
}

export async function getDestinationCategories() {
  const res = await api('/destination-categories');
  return res?.data ?? [];
}

export async function getProvinces() {
  const res = await api('/provinces');
  return res?.data ?? [];
}

export async function getRegions() {
  const res = await api('/regions');
  return res?.data ?? [];
}

// ---- T056: Favorites ----

export async function listFavoriteSlugs() {
  const res = await api('/favorites');
  return Array.isArray(res) ? res : [];
}

export async function listFavoriteDetails() {
  const res = await api('/favorites/details');
  return res?.data ?? [];
}

export async function addFavorite(idOrSlug) {
  const res = await api(`/favorites/${encodeURIComponent(idOrSlug)}`, { method: 'POST' });
  return res?.data ?? res;
}

export async function removeFavorite(idOrSlug) {
  return api(`/favorites/${encodeURIComponent(idOrSlug)}`, { method: 'DELETE' });
}

// ---- T057: Safe External Accommodation Search Links (Allowlisted domains only) ----

export function buildExternalAccommodationLinks({ destination, checkIn, checkOut, guests = 2, rooms = 1 }) {
  const dest = encodeURIComponent((destination || 'Việt Nam').trim());
  const adults = Math.max(1, Number(guests) || 2);
  const roomCount = Math.max(1, Number(rooms) || 1);
  const ci = checkIn || '';
  const co = checkOut || '';

  const bookingParams = new URLSearchParams({
    ss: (destination || 'Việt Nam').trim(),
    group_adults: String(adults),
    no_rooms: String(roomCount),
  });
  if (ci) bookingParams.set('checkin', ci);
  if (co) bookingParams.set('checkout', co);

  return [
    {
      id: 'booking',
      name: 'Booking.com',
      domain: 'www.booking.com',
      description: 'Tìm kiếm khách sạn, homestay và resort trên Booking.com (giá và phòng trống do Booking.com cung cấp).',
      url: `https://www.booking.com/searchresults.vi.html?${bookingParams.toString()}`,
    },
    {
      id: 'agoda',
      name: 'Agoda',
      domain: 'www.agoda.com',
      description: 'Mở trang tìm kiếm chỗ ở tại điểm đến trên Agoda để kiểm tra phòng trống và mức giá thời gian thực.',
      url: `https://www.agoda.com/vi-vn/search?textToSearch=${dest}&adults=${adults}&rooms=${roomCount}${ci ? `&checkIn=${encodeURIComponent(ci)}` : ''}${co ? `&checkOut=${encodeURIComponent(co)}` : ''}`,
    },
    {
      id: 'traveloka',
      name: 'Traveloka',
      domain: 'www.traveloka.com',
      description: 'Mở trang tìm kiếm khách sạn và lưu trú trên Traveloka tại Việt Nam.',
      url: `https://www.traveloka.com/vi-vn/hotel/search?spec=${encodeURIComponent(`${ci || ''}.${co || ''}.${roomCount}.${adults}.${(destination || 'Việt Nam').trim()}`)}`,
    },
    {
      id: 'expedia',
      name: 'Expedia',
      domain: 'www.expedia.com',
      description: 'Tìm kiếm khách sạn, resort và đánh giá thực tế trên Expedia (giá và phòng trống do Expedia cung cấp).',
      url: `https://www.expedia.com/Hotel-Search?destination=${dest}&adults=${adults}&rooms=${roomCount}${ci ? `&startDate=${encodeURIComponent(ci)}` : ''}${co ? `&endDate=${encodeURIComponent(co)}` : ''}`,
    },
  ];
}

// ---- T058: Trip Accommodations CRUD ----

export async function listTripAccommodations(tripId) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/accommodations`);
  return res?.data ?? [];
}

export async function createTripAccommodation(tripId, payload) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/accommodations`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function updateTripAccommodation(tripId, accommodationId, payload) {
  const res = await api(
    `/trips/${encodeURIComponent(tripId)}/accommodations/${encodeURIComponent(accommodationId)}`,
    { method: 'PATCH', body: JSON.stringify(payload) }
  );
  return res?.data ?? res;
}

export async function deleteTripAccommodation(tripId, accommodationId) {
  return api(
    `/trips/${encodeURIComponent(tripId)}/accommodations/${encodeURIComponent(accommodationId)}`,
    { method: 'DELETE' }
  );
}
