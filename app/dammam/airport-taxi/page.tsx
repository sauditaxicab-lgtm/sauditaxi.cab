import { AirportPage, airportMetadata } from "@/components/city/AirportPage";

export const metadata = airportMetadata("dammam");

export default function Page() {
    return <AirportPage citySlug="dammam" />;
}
