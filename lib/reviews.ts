import "server-only";

export interface Review {
  author: string;
  rating: number;
  text: string;
  relativeTime?: string;
  photo?: string;
  pending?: boolean;
}

/**
 * Reseñas reales de Google (Places API, New). Requiere GOOGLE_PLACES_API_KEY y GOOGLE_PLACE_ID.
 * Solo se muestran reseñas de 5 estrellas. Sin credenciales (o sin reseñas) se usan las cargadas en el panel;
 * si tampoco hay, la sección no se muestra. NO se inventan reseñas.
 */
export async function getGoogleReviews(): Promise<{ reviews: Review[]; rating: number | null; total: number | null; live: boolean }> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const place = process.env.GOOGLE_PLACE_ID;
  if (key && place) {
    try {
      const res = await fetch(`https://places.googleapis.com/v1/places/${place}?languageCode=es`, {
        headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,reviews" },
        next: { revalidate: 60 * 60 * 24 },
      });
      if (res.ok) {
        const j = (await res.json()) as {
          rating?: number;
          userRatingCount?: number;
          reviews?: { rating: number; text?: { text: string }; relativePublishTimeDescription?: string; authorAttribution?: { displayName: string; photoUri?: string } }[];
        };
        const reviews = (j.reviews || [])
          .filter((r) => r.rating === 5 && r.text?.text)
          .map((r) => ({ author: r.authorAttribution?.displayName || "Cliente", rating: r.rating, text: r.text!.text, relativeTime: r.relativePublishTimeDescription, photo: r.authorAttribution?.photoUri }));
        if (reviews.length) return { reviews, rating: j.rating ?? null, total: j.userRatingCount ?? null, live: true };
      }
    } catch {
      /* fallback a placeholders */
    }
  }
  return {
    reviews: [],
    rating: null,
    total: null,
    live: false,
  };
}
