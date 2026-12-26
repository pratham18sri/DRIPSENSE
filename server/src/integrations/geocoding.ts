export interface GeocodeAddressResult {
  success: boolean;
  provider: 'nominatim' | 'google' | 'none';
  address?: {
    road?: string;
    suburb?: string;
    area?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    displayName: string;
  };
  needsBuildingInfo: boolean;
  message?: string;
}

export class GeocodingAdapter {
  private static userAgent = 'FORME-Clothing-Store/1.0 (contact@forme-atelier.com)';

  static async reverseGeocode(lat: number, lng: number): Promise<GeocodeAddressResult> {
    const googleKey = process.env.GOOGLE_MAPS_API_KEY;

    // 1. Google Maps Provider (if API key configured)
    if (googleKey) {
      try {
        const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${googleKey}`;
        const res = await fetch(url);
        const data: any = await res.json();
        if (data.status === 'OK' && data.results?.[0]) {
          const result = data.results[0];
          let city = '';
          let state = '';
          let postalCode = '';
          let country = 'India';
          let road = '';

          for (const comp of result.address_components) {
            if (comp.types.includes('locality')) city = comp.long_name;
            if (comp.types.includes('administrative_area_level_1')) state = comp.long_name;
            if (comp.types.includes('postal_code')) postalCode = comp.long_name;
            if (comp.types.includes('country')) country = comp.long_name;
            if (comp.types.includes('route')) road = comp.long_name;
          }

          return {
            success: true,
            provider: 'google',
            address: {
              road,
              city: city || 'Mumbai',
              state: state || 'Maharashtra',
              postalCode,
              country,
              displayName: result.formatted_address,
            },
            needsBuildingInfo: true,
          };
        }
      } catch (err: any) {
        console.warn('[Geocoding] Google geocoding error:', err.message);
      }
    }

    // 2. OpenStreetMap Nominatim Provider (standard open geocoding)
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': this.userAgent,
          Accept: 'application/json',
        },
      });

      if (res.ok) {
        const data: any = await res.json();
        const addr = data.address || {};
        const road = addr.road || addr.pedestrian || addr.suburb || addr.neighbourhood || '';
        const city = addr.city || addr.town || addr.village || addr.city_district || addr.county || '';
        const state = addr.state || '';
        const postalCode = addr.postcode || '';
        const country = addr.country || 'India';

        return {
          success: true,
          provider: 'nominatim',
          address: {
            road,
            suburb: addr.suburb,
            area: addr.neighbourhood || addr.suburb,
            city,
            state,
            postalCode,
            country,
            displayName: data.display_name || `${road}, ${city}, ${state} ${postalCode}`,
          },
          needsBuildingInfo: true,
        };
      }
    } catch (err: any) {
      console.warn('[Geocoding] Nominatim request failed:', err.message);
    }

    // 3. Graceful fallback when external network/keys unavailable
    return {
      success: false,
      provider: 'none',
      message: 'Reverse-geocoding service unavailable. Please enter your address details manually.',
      needsBuildingInfo: true,
    };
  }
}
