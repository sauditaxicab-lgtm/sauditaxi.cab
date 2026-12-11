import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("najran");

export default function Page() {
    return <CityPage slug="najran" />;
}
