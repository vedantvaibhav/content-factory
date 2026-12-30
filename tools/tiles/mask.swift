import Vision; import CoreImage; import Foundation; import AppKit
let ctx = CIContext()
for f in CommandLine.arguments.dropFirst() {
  let u = URL(fileURLWithPath: f); let h = VNImageRequestHandler(url: u)
  let r = VNGenerateForegroundInstanceMaskRequest()
  do { try h.perform([r]); guard let o = r.results?.first else { print("none", f); continue }
    let b = try o.generateScaledMaskForImage(forInstances: o.allInstances, from: h)
    let ci = CIImage(cvPixelBuffer: b)
    let out = URL(fileURLWithPath: "masks/" + u.lastPathComponent)
    try ctx.writePNGRepresentation(of: ci, to: out, format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
  } catch { print("err", f, error) } }
