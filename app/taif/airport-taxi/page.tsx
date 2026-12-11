import { AirportPage, airportMetadata } from "@/components/city/AirportPage";

export const metadata = airportMetadata("taif");

export default function Page() {
    return <AirportPage citySlug="taif" />;
}
