import Vision
import CoreImage
import AppKit
// usage: mask in.png out.png  -> writes a grayscale foreground matte at full resolution
let a = CommandLine.arguments
let url = URL(fileURLWithPath: a[1])
let h = VNImageRequestHandler(url: url)
let r = VNGenerateForegroundInstanceMaskRequest()
try h.perform([r])
guard let o = r.results?.first else { print("no subject"); exit(1) }
print("instances", o.allInstances.count)
let buf = try o.generateScaledMaskForImage(forInstances: o.allInstances, from: h)
let ci = CIImage(cvPixelBuffer: buf)
let ctx = CIContext()
let cs = CGColorSpaceCreateDeviceGray()
try ctx.writePNGRepresentation(of: ci, to: URL(fileURLWithPath: a[2]), format: .L8, colorSpace: cs)
