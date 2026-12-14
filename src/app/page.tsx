import { defaultSiteConfig } from "@/lib/config";
import { HomeOverviewView } from "@/components/HomeOverviewView";

export default function HomePage() {
  return <HomeOverviewView config={defaultSiteConfig} />;
}
