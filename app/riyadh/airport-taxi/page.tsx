import { AirportPage, airportMetadata } from "@/components/city/AirportPage";

export const metadata = airportMetadata("riyadh");

export default function Page() {
    return <AirportPage citySlug="riyadh" />;
}
