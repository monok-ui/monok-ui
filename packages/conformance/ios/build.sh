#!/bin/bash
# Builds a release app from packed packages, installs it on a simulator and builds the test.
# Runs on a Mac with Xcode and CocoaPods.
# Usage: ios/build.sh <work folder> <simulator id> [folder with packed packages]
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$1" && work=$(cd "$1" && pwd -P)
device=$2
root=$(cd "$here/../../.." && pwd)
mkdir -p "$work/app" "$work/test"
cp -R "$here/../native-app/." "$work/app/"
rm -rf "$work/app/tgz"
if [ $# -ge 3 ]; then
  packages=$(cd "$3" && pwd)
  cp -R "$packages" "$work/app/tgz"
else
  mkdir -p "$work/app/tgz"
  for pkg in @monok-ui/sculpted-solid @monok-ui/adapters @monok-ui/core @monok-ui/dom @monok-ui/tokens; do
    (cd "$root" && pnpm --filter "$pkg" pack --pack-destination "$work/app/tgz")
  done
fi
cd "$work/app"
npm install --no-audit --no-fund --legacy-peer-deps ./tgz/*.tgz
if [ ! -d ios ]; then
  CI=1 npx expo prebuild -p ios --no-install
  # React Native 0.79 ships fmt 11.0.2, which Xcode 26 cannot compile as C++20.
  ruby -i -pe 'puts "    installer.pods_project.targets.select { |t| t.name == %q(fmt) }.each { |t| t.build_configurations.each { |c| c.build_settings[%q(CLANG_CXX_LANGUAGE_STANDARD)] = %q(c++17) } }" if $_ =~ /This is necessary for Xcode 14/' ios/Podfile
fi
(cd ios && pod install)

# The app and the test do not depend on each other.
# Xcode shortens /private/tmp to /tmp, a link the bundler cannot follow, so it gets the real path here.
settings=(-destination "id=$device" "ARCHS=$(uname -m)" CODE_SIGNING_ALLOWED=NO COMPILER_INDEX_STORE_ENABLE=NO -quiet)
NODE_ENV=production xcodebuild -workspace ios/Monokacceptance.xcworkspace -scheme Monokacceptance \
  -configuration Release -derivedDataPath "$work/build" "${settings[@]}" "ENTRY_FILE=$work/app/index.js" build &
app=$!
cp "$here/Acceptance.swift" "$here/project.rb" "$work/test/"
ruby "$here/project.rb" "$work/test"
xcodebuild -project "$work/test/Acceptance.xcodeproj" -scheme Acceptance \
  -derivedDataPath "$work/testbuild" "${settings[@]}" build-for-testing
wait $app

xcrun simctl bootstatus "$device" -b
xcrun simctl install "$device" "$work/build/Build/Products/Release-iphonesimulator/Monokacceptance.app"
