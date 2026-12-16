/*
 * The stage behind the globe: pure black, and a dot grid that fades out at
 * the edges. --att-p (0..1, the story's progress) drifts the dots a little as
 * you scroll, so the space moves with the camera.
 */

export function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-black" />
      <div
        className="absolute -inset-[20%]"
        style={{
          backgroundImage: "radial-gradient(rgba(243,238,230,0.16) 1px, transparent 1.6px)",
          backgroundSize: "22px 22px",
          backgroundPosition: "center calc(var(--att-p, 0) * -180px)",
          maskImage: "radial-gradient(ellipse 75% 70% at 50% 45%, #000 25%, transparent 100%)",
        }}
      />
    </div>
  );
}
