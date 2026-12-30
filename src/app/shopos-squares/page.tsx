import { Home } from "@/modules/shopos-squares/home";

/** Before anything is drawn: whoever has seen the opening in this tab finds the page as it leaves it (use-return.ts). */
const SKIP = `try{if(sessionStorage.getItem("squares-seen"))Object.assign(document.querySelector("[data-menu]").dataset,{opened:"yes",returned:"yes"})}catch(e){}`;

export default function Page() {
  return (
    <>
      <Home />
      <script dangerouslySetInnerHTML={{ __html: SKIP }} />
    </>
  );
}
