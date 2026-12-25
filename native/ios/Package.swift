// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "MonokNativeCore",
    platforms: [
        .iOS(.v15),
        .macOS(.v12)
    ],
    products: [
        .library(
            name: "MonokNativeCore",
            targets: ["MonokNativeCore"]
        )
    ],
    targets: [
        .target(
            name: "MonokNativeCore",
            path: "Sources/MonokNativeCore"
        ),
        .testTarget(
            name: "MonokNativeCoreTests",
            dependencies: ["MonokNativeCore"],
            path: "Tests/MonokNativeCoreTests"
        )
    ]
)
