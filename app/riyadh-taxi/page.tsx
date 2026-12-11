import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("riyadh-taxi");

export default function Page() {
    return <CityPage slug="riyadh-taxi" />;
}
