import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("jubail");

export default function Page() {
    return <CityPage slug="jubail" />;
}
