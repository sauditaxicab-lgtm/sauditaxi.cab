import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("abha");

export default function Page() {
    return <CityPage slug="abha" />;
}
