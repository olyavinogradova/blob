# Blob test plan

## 1. Automated browser checks

Serve Blob locally under `/blob/` and run Playwright in Chromium. Use
393 × 852 CSS px for iPhone 15, 390 × 844 for the existing project test size,
and one landscape viewport.

- [ ] **Layout and rotation.** A blob and seven swatches appear. On a touch
  viewport the canvas meets the toolbar at the bottom in portrait and on the
  right in landscape, with the action buttons on the left. Compare canvas
  pixels, colors and tool settings through a portrait → landscape → portrait
  rotation. Draw and use Undo in landscape and confirm both still work.
- [ ] **Drawing controls.** Change color and brush size, draw just above the
  toolbar, erase part of the stroke, and tap Undo. Sample canvas pixels to check
  that each action works. Start a new blob and verify Undo cannot restore the
  previous drawing.
- [ ] **Screenshot and onboarding.** Open and close the screenshot preview.
  Verify the PNG contains the artwork and excludes the controls. In a fresh
  browser profile, the onboarding bubble appears, disappears on the first
  stroke, and stays dismissed after reload.
- [ ] **Offline and updates.** Wait for the service worker to take control, then
  reload offline and draw. If the cache version changes, verify an existing
  browser profile gets the new build after reopening online and can then load
  that build offline.
- [ ] **Toolbar changes.** Compare the baseline and candidate in a normal tab.
  The toolbar gap and height should match. Model the shorter viewport seen in
  the Home Screen app. Check that the candidate reduces the extra gap, keeps the
  brush button reachable, and preserves the canvas edge. Record this as a
  simulated result.

## 2. Real iPhone 15 checks

- [ ] **Compare the toolbar.** Record the iOS version and test build. Open the
  same build in Safari and from the existing Home Screen icon after reopening
  online. Take one portrait screenshot in each mode. In Safari the toolbar
  should look as before. In the installed app it should sit closer to the
  bottom, with clear space above the home indicator.
- [ ] **Check touch and relaunch.** Tap Brush, Eraser, and a swatch, drag the size
  slider, and draw just above the toolbar. Rotate to landscape and back, then
  close and reopen Blob. Before closing, check that rotation preserves the
  scene and keeps all controls reachable and clear of the system gesture area.
- [ ] **Check iOS integration when affected.** For install or offline changes,
  test Add to Home Screen and one offline launch. For screenshot-saving changes,
  confirm the native share sheet or the long-press save path works.

Record the build, browser or iOS version, and pass or fail for each check.
Keep the two screenshots from the toolbar comparison. Mark the toolbar fix
verified once the Home Screen layout and touch checks pass on the iPhone 15.
