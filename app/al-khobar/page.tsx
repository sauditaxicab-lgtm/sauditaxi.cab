import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("al-khobar");

export default function Page() {
    return <CityPage slug="al-khobar" />;
}
