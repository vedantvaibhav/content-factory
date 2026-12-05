import Vision
import Foundation
// usage: eyes in.png -> prints JSON {"l":[x,y],"r":[x,y],"face":[x,y,w,h]} in 0..1, origin top-left
let url = URL(fileURLWithPath: CommandLine.arguments[1])
let h = VNImageRequestHandler(url: url)
let r = VNDetectFaceLandmarksRequest()
try h.perform([r])
guard let f = r.results?.max(by: { $0.boundingBox.width < $1.boundingBox.width }), let lm = f.landmarks else { print("{}"); exit(0) }
let bb = f.boundingBox
func centre(_ reg: VNFaceLandmarkRegion2D?) -> [Double]? {
  guard let p = reg?.normalizedPoints, !p.isEmpty else { return nil }
  let x = p.map { Double($0.x) }.reduce(0, +) / Double(p.count)
  let y = p.map { Double($0.y) }.reduce(0, +) / Double(p.count)
  return [Double(bb.minX) + x * Double(bb.width), 1 - (Double(bb.minY) + y * Double(bb.height))]
}
let l = centre(lm.leftPupil) ?? centre(lm.leftEye)
let rr = centre(lm.rightPupil) ?? centre(lm.rightEye)
let out: [String: Any] = ["l": l ?? [], "r": rr ?? [], "face": [bb.minX, 1 - bb.maxY, bb.width, bb.height]]
print(String(data: try JSONSerialization.data(withJSONObject: out), encoding: .utf8)!)
