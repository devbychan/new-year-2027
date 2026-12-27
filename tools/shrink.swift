// swift shrink.swift <longest side> <quality> in out [in out ...]
// Turns each picture upright, makes it smaller, converts it to sRGB and writes a JPEG with nothing else in it: no place, no date.
import Foundation
import ImageIO
let a = CommandLine.arguments, side = Int(a[1])!, quality = Double(a[2])!
for i in stride(from: 3, to: a.count, by: 2) {
  guard let s = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[i]) as CFURL, nil),
    let t = CGImageSourceCreateThumbnailAtIndex(s, 0, [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceCreateThumbnailWithTransform: true, kCGImageSourceThumbnailMaxPixelSize: side] as CFDictionary),
    let c = CGContext(data: nil, width: t.width, height: t.height, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)
  else { fputs("cannot read \(a[i])\n", stderr); exit(1) }
  c.interpolationQuality = .high
  c.draw(t, in: CGRect(x: 0, y: 0, width: t.width, height: t.height))
  let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[i + 1]) as CFURL, "public.jpeg" as CFString, 1, nil)!
  CGImageDestinationAddImage(d, c.makeImage()!, [kCGImageDestinationLossyCompressionQuality: quality] as CFDictionary)
  if !CGImageDestinationFinalize(d) { exit(1) }
  print(t.width, t.height)
}
