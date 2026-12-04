#!/bin/bash
#
# Builds a signed, notarized DontSleep-Installer.dmg for a GitHub release.
#
#   scripts/release.sh
#
# Needs:
#   - the "Developer ID Application" certificate in the login keychain
#   - notarytool credentials saved once with:
#       xcrun notarytool store-credentials dontsleep-notary
#     (use another profile name by setting NOTARY_PROFILE)
#   - create-dmg (brew install create-dmg)
#
# The result goes to build/release/<version>/. The website's /download link points to
# the asset named DontSleep-Installer.dmg on the latest GitHub release, so keep that name.

set -euo pipefail

cd "$(dirname "$0")/.."

TEAM_ID="S52N4Z289B"
IDENTITY="Developer ID Application"
NOTARY_PROFILE="${NOTARY_PROFILE:-dontsleep-notary}"

VERSION=$(xcodebuild -project DontSleep.xcodeproj -scheme DontSleep -configuration Release -showBuildSettings 2>/dev/null \
  | awk '/ MARKETING_VERSION = / { print $3; exit }')
OUT="build/release/$VERSION"
ARCHIVE="$OUT/DontSleep.xcarchive"
APP="$OUT/export/DontSleep.app"
DMG="$OUT/DontSleep-Installer.dmg"

command -v create-dmg >/dev/null || { echo "create-dmg is missing: brew install create-dmg"; exit 1; }
xcrun notarytool history --keychain-profile "$NOTARY_PROFILE" >/dev/null 2>&1 || {
  echo "No notarytool credentials named \"$NOTARY_PROFILE\". Save them with:"
  echo "  xcrun notarytool store-credentials $NOTARY_PROFILE"
  exit 1
}

echo "Building DontSleep $VERSION into $OUT"
rm -rf "$OUT"
mkdir -p "$OUT"

xcodebuild archive -quiet \
  -project DontSleep.xcodeproj \
  -scheme DontSleep \
  -configuration Release \
  -archivePath "$ARCHIVE" \
  CODE_SIGN_STYLE=Manual \
  CODE_SIGN_IDENTITY="$IDENTITY" \
  DEVELOPMENT_TEAM="$TEAM_ID"

cat > "$OUT/ExportOptions.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>method</key><string>developer-id</string>
  <key>signingStyle</key><string>manual</string>
  <key>signingCertificate</key><string>$IDENTITY</string>
  <key>teamID</key><string>$TEAM_ID</string>
</dict>
</plist>
PLIST

xcodebuild -exportArchive \
  -archivePath "$ARCHIVE" \
  -exportOptionsPlist "$OUT/ExportOptions.plist" \
  -exportPath "$OUT/export"

notarize() {
  xcrun notarytool submit "$1" --keychain-profile "$NOTARY_PROFILE" --wait
}

echo "Notarizing the app"
ditto -c -k --keepParent "$APP" "$OUT/DontSleep.zip"
notarize "$OUT/DontSleep.zip"
xcrun stapler staple "$APP"
rm "$OUT/DontSleep.zip"

echo "Creating the disk image"
create-dmg \
  --volname "DontSleep" \
  --volicon "$APP/Contents/Resources/AppIcon.icns" \
  --window-size 540 360 \
  --icon-size 112 \
  --icon "DontSleep.app" 140 170 \
  --hide-extension "DontSleep.app" \
  --app-drop-link 400 170 \
  --no-internet-enable \
  "$DMG" "$APP"

codesign --sign "$IDENTITY" --timestamp "$DMG"

echo "Notarizing the disk image"
notarize "$DMG"
xcrun stapler staple "$DMG"

echo "Checking what Gatekeeper will see"
spctl --assess --type execute --verbose "$APP"
spctl --assess --type open --context context:primary-signature --verbose "$DMG"
xcrun stapler validate "$DMG"

echo
echo "Done: $DMG"
echo "Publish it with:"
echo "  gh release create $VERSION \"$DMG\" --title \"DontSleep $VERSION\" --notes-file <notes.md>"
