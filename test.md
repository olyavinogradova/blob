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
  toolbar, erase part of the stroke, and tap Undo. Sample canvas pixels at
  the release point of a quick stroke. Verify rapid Undo taps restore strokes
  in order and a pending Undo cannot overwrite a new stroke or blob. Check
  that keyboard input cannot select a swatch in eraser mode.
- [ ] **Screenshot and onboarding.** Open and close the screenshot preview.
  Verify the PNG contains the artwork and excludes the controls. Resize to a
  short landscape viewport while the preview is open. Verify Close stays
  visible, Tab keeps focus in the preview, and Escape closes it and restores
  focus to Screenshot. In a fresh browser profile, verify the onboarding bubble
  disappears on the first stroke and stays dismissed after reload.
- [ ] **Offline and updates.** Wait for the service worker to take control, then
  reload offline and draw. If the cache version changes, verify an existing
  browser profile gets the new build after reopening online and can then load
  that build offline.
- [ ] **Word prompts.** Toggle `ве-ло-си-пед` at 320 px, iPhone 15 width and
  touch landscape. Compare canvas bounds, bitmap pixels and Undo history.
  The word stays above the canvas and out of the PNG. New Blob hides the
  word. Toggling temporarily hides onboarding without dismissing it.
- [ ] **Shapes and local statistics.** Sample all twelve tuned profiles and
  check the five-shape history. Verify a skipped round and a drawing round
  appear in the export, while prompted rounds are excluded. Check that idle
  time is excluded and export makes no network request.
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
- [ ] **Toggle the word.** In Safari and the Home Screen app, draw a mark,
  then tap **А** twice. The blob and mark should stay the same size and in
  the same place. Repeat in landscape.
- [ ] **Check iOS integration when affected.** For install or offline changes,
  test Add to Home Screen and one offline launch. For screenshot-saving changes,
  confirm the native share sheet or the long-press save path works.

Record the build, browser or iOS version, and pass or fail for each check.
Keep the two screenshots from the toolbar comparison. Mark the toolbar fix
verified once the Home Screen layout and touch checks pass on the iPhone 15.
