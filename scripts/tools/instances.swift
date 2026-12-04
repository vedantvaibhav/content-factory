import Vision
import CoreImage
import AppKit
// usage: instances in.png outprefix  -> writes outprefix-<n>.png, one grayscale matte per foreground instance
let a = CommandLine.arguments
let h = VNImageRequestHandler(url: URL(fileURLWithPath: a[1]))
let r = VNGenerateForegroundInstanceMaskRequest()
try h.perform([r])
guard let o = r.results?.first else { print("0"); exit(0) }
let ctx = CIContext()
let cs = CGColorSpaceCreateDeviceGray()
for i in o.allInstances {
  let buf = try o.generateScaledMaskForImage(forInstances: IndexSet(integer: i), from: h)
  try ctx.writePNGRepresentation(of: CIImage(cvPixelBuffer: buf), to: URL(fileURLWithPath: "\(a[2])-\(i).png"), format: .L8, colorSpace: cs)
}
print(o.allInstances.count)
