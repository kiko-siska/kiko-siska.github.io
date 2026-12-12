// The public homepage is the v5 "Channel Guide". The other versions stay reachable but unlisted
// (see /versions/, all marked noindex).
import type { Metadata } from "next";
import { en } from "@/content/en";
import V5Layout from "./v5/layout";
import ChannelGuide from "./v5/page";

export const metadata: Metadata = {
  title: en.meta.title,
  description: en.meta.description,
};

export default function Home() {
  return (
    <V5Layout>
      <ChannelGuide />
    </V5Layout>
  );
}
