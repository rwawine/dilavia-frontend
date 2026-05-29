import { Metadata } from "next";
import ShowcaseContent from "./ShowcaseContent";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function UIShowcasePage() {
  return <ShowcaseContent />;
}
