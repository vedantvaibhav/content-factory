import { permanentRedirect } from "next/navigation";

/** Old address, kept so existing links still land somewhere useful. */
export default function Page() {
  permanentRedirect("/herdunherd/services");
}
