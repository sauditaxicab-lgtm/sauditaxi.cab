import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("dammam");

export default function Page() {
    return <CityPage slug="dammam" />;
}
