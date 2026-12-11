import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("qassim");

export default function Page() {
    return <CityPage slug="qassim" />;
}
