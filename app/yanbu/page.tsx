import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("yanbu");

export default function Page() {
    return <CityPage slug="yanbu" />;
}
