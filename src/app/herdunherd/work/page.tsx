import type { Metadata } from "next";
import { WorkIndex } from "../_components/work-index";

export const metadata: Metadata = {
  title: "Work",
  description: "Social and film from herdunherd: every project, and what the herd was doing instead.",
};

export default function WorkPage() {
  return <WorkIndex />;
}
