import { InnerPage } from "@/modules/shopos-squares/inner-page";
import { Lost } from "@/modules/shopos-squares/lost";
import { missingPage } from "@/modules/shopos-squares/pages";

export default function NotFound() {
  return (
    <>
      <Lost />
      <InnerPage sheet={missingPage} />
    </>
  );
}
