# TheMotorsportEditor

Independent BMW M configurator. No local setup or account tokens needed.

## Publish
1. Open Settings → Pages → Source and choose **GitHub Actions**.
2. Open Actions → Publish Motorsport Studio → Run workflow (main).
3. When successful, open the GitHub Pages deployment link.

The runner downloads Three.js 0.169.0 and the actual GLB assets and a studio HDRI. It checks GLB format/meshes and the published M4 checksum, then hosts the assets with the website. It stops on invalid or missing downloads. The browser has remote fallbacks but the recommended deployment uses local assets.

Paint, rim colour, tint and lights depend on detected materials. Tyre selection is a build-sheet option. Tuning stats/dyno and audio are illustrative simulations. No swappable body kits or authentic recordings. See LICENSES.md. Independent, unofficial project.

The live 3D rendering and deployment have not yet been verified. GitHub Actions logs provide diagnostics.

## Studio refresh
Six model choices. Tyre tread/compound and caliper finishes are material-level visual simulations, not actual geometry swaps. Controls without a matching material are disabled; use the manual material picker if the model has suitable separately named materials. The interface uses an available system sans-serif rather than BMW's proprietary font. Extra cars use CC BY 4.0 derivatives; see LICENSES.md. Engine and tuning remain estimates/synthesis.

The material picker can also select a surface directly in the 3D viewport. Shared or combined materials may affect multiple parts. The M4's known tyre/body/rim material IDs are explicitly mapped.

Edition IV: full-width model selector, architectural studio, Source Sans 3, family-specific combustion pulse synthesis with tuning/valve/exhaust changes and factory comparison. Real S14 recording offered separately if download succeeds. Other recordings linked for reference only. Simulation is not an authentic dyno recording.

Edition V: dark graphite design, clearer model selector, live estimated base price and modification budget. Asking-price references from December 2026 are rounded and not a live valuation; option costs are illustrative. See the price dialog for sources. All six cars and Edition IV audio retained.

Edition VI: robust indexed-mesh bounds and outlier triangle filtering, wrapper-based centering, viewport-aware camera fitting and reset on model switch; saved input validation, factory reset of material mappings, original tyre textures, and browser smoke checks before deployment.

Edition VII: compact dark cockpit, Barlow typography, live estimate at top and bottom, no outbound navigation in the configurator, local attribution, showroom photo export and indexed geometry normalization. Prices and sounds are simulations; unsupported material operations are not offered as active controls.

Edition VIII: original favicon, virtual country-inspired plates with live 3D bumper placement, text sanitization and saved build support. Full-height desktop workspace, grouped tuning controls and mobile workspace tabs. Actual plate placement is approximate, based on model geometry, not an OEM mounting measurement.

Edition IX: compact fixed-height layout, single live budget, factory-look preview without modifying the saved build, clean showroom mode, camera selection feedback, shift-light indicator, photo feedback and keyboard shortcuts (Space rev, L light studio, P photo). Internal option scrolling is retained as a fallback for unusually small viewports and text zoom.
