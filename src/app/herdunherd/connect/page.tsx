import type { Metadata } from "next";
import { ConnectForm } from "../_components/connect-form";
import { newbizEmail } from "../_components/paths";
import { Chips, Lines } from "../_components/reveal";

export const metadata: Metadata = {
  title: "Connect",
  description: "Start a project with herdunherd, or just say hi.",
};

export default function ConnectPage() {
  return (
    <section className="connect" aria-labelledby="hu-connect">
      <div className="connect-copy">
        <Chips
          as="h1"
          id="hu-connect"
          size="lg"
          label="Got a herd to break? Let's talk."
          words={["Got", "a", "Herd", "to", "Break?", { t: "Let's", tone: "pink" }, { t: "Talk.", tone: "pink" }]}
        />
        <Lines className="serif-m">
          Tell us the brand and what your feed looks like today. We reply within a working day with a first read on your herd.
        </Lines>
        <p className="direct">
          <span className="tag">Or write to us</span>
          <a href={`mailto:${newbizEmail}`}>{newbizEmail}</a>
        </p>
      </div>
      <ConnectForm />
    </section>
  );
}
