import {getJson} from "serpapi";

export type FLightQuery = {
    from: string;
    to: string;
    date: string;
    returnDate?: string;
    adults?: number;
}

export const searchFlights = async (q: FLightQuery) => {
    const params: any = {
        engine: "google_flights",
        hl: "en",
        departure_id: q.from,
        arrival_id: q.to,
        outbound_date: q.date,
        currency: "EUR",
        api_key: process.env.SERPAPI_API_KEY
    }
    if (q.returnDate) params.return_date = q.returnDate;
    if (q.adults) params.adults = q.adults;

    const json = await getJson(params);

    return (json.best_flights || json.other_flights || [])
        .slice(0, 10)
        .map((flight: any) => ({
            price: flight.price || flight.price_row,
            total_duration: flight.total_duration,
            layovers: flight.layovers?.map((l: any) => l.name) ?? [],
            airlines: [...new Set(flight.flights?.map((x: any) => x.airline))],
            booking_link: flight.booking_link
        }));
}