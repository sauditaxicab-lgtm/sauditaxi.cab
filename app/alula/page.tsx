import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("alula");

export default function Page() {
    return <CityPage slug="alula" />;
}
