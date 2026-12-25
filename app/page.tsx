import { Landing } from "@/components/landing";
import { wrappedYear } from "@/lib/year";

export const dynamic = "force-dynamic";

export default function Home() {
  return <Landing year={wrappedYear()} />;
}
