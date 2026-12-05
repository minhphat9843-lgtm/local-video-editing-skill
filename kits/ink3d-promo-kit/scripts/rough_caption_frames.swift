import AppKit

let folder = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let json = try Data(contentsOf: folder.appendingPathComponent("captions.json"))
let captions = try JSONDecoder().decode([String].self, from: json)
let size = NSSize(width: 960, height: 540)
let frame = NSRect(origin: .zero, size: size)
let picture: NSImage?
if CommandLine.arguments.count > 2 {
    guard let image = NSImage(contentsOfFile: CommandLine.arguments[2]),
          image.size.width > 0, image.size.height > 0 else {
        fputs("读不出素材原图，请使用可打开的 PNG 或 JPG。\n", stderr)
        exit(1)
    }
    picture = image
} else {
    picture = nil
}

let style = NSMutableParagraphStyle()
style.alignment = .center
style.lineBreakMode = .byCharWrapping
let attributes: [NSAttributedString.Key: Any] = [
    .font: NSFont.systemFont(ofSize: 32, weight: .medium),
    .foregroundColor: NSColor.white,
    .paragraphStyle: style,
]
let options: NSString.DrawingOptions = [.usesLineFragmentOrigin, .usesFontLeading]

for (index, text) in captions.enumerated() {
    guard let bitmap = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: Int(size.width), pixelsHigh: Int(size.height),
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
        bytesPerRow: 0, bitsPerPixel: 0
    ), let context = NSGraphicsContext(bitmapImageRep: bitmap) else {
        throw CocoaError(.fileWriteUnknown)
    }
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = context
    NSColor(white: 0.14, alpha: 1).setFill()
    frame.fill()
    if let picture {
        let scale = min(size.width / picture.size.width, size.height / picture.size.height)
        let width = picture.size.width * scale
        let height = picture.size.height * scale
        context.imageInterpolation = .high
        picture.draw(in: NSRect(x: (size.width - width) / 2, y: (size.height - height) / 2,
                                width: width, height: height))
    }
    if !text.isEmpty {
        let caption = NSAttributedString(string: text, attributes: attributes)
        let width = size.width - 104
        let bounds = caption.boundingRect(with: NSSize(width: width, height: size.height), options: options)
        let height = ceil(bounds.height) + 2
        NSColor(white: 0, alpha: 0.72).setFill()
        NSRect(x: 36, y: 22, width: size.width - 72, height: height + 20).fill()
        caption.draw(with: NSRect(x: 52, y: 32, width: width, height: height), options: options)
    }
    NSGraphicsContext.restoreGraphicsState()
    guard let png = bitmap.representation(using: .png, properties: [:]) else {
        throw CocoaError(.fileWriteUnknown)
    }
    try png.write(to: folder.appendingPathComponent("\(index).png"))
}
