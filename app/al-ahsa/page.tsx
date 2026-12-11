import { CityPage, cityMetadata } from "@/components/city/CityPage";

export const metadata = cityMetadata("al-ahsa");

export default function Page() {
    return <CityPage slug="al-ahsa" />;
}
