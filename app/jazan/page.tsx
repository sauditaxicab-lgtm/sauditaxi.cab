import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("jazan");

export default function Page() {
    return <CityPage slug="jazan" />;
}
