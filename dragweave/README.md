# DragWeave

A research companion for **Connectivity-Driven Drag Trajectory Optimization via Energy-Based Soft Dynamic Programming**.

Live page: https://ucci22911.github.io/dragweave/

## Run locally

No build step or runtime dependencies are required.

```sh
python3 -m http.server 8080
```

Then open http://localhost:8080/. Opening `index.html` directly also works. Equations, media, fonts (system stack) and result data do not require a third-party CDN. There is no analytics integration, cookie banner or account system.

The manuscript PDF is withheld during review. This public directory contains no paper download link or PDF.

## Contents

- All eleven research figures in JPEG format.
- Final v21, journal-neutral 1440p narrated supplementary video, with burned-in English subtitles and the complete Pitcher repair opening recording.
- Native WRS optimization replay in all nine cases, with all ten archived candidate control polygons per generation, highlighted controls, control-yaw arrows and local object frames at 20% of final waypoints, and short excerpts for repair, refinement and physical failures.
- Six always-visible core mathematical expressions, compiled with pdflatex and converted to outlined SVG, with display line breaks adapted for the web. A bilingual five-stage workflow explains candidate generation, learned node costs, SoftDP/CMA-ES search, hard graph verification and final selection. The feedback note identifies the search loop, and each formula is labelled by its role. The reproducible LaTeX sources are included in assets/equations/latex-source.zip. Table symbols also use compiled LaTeX.
- All 160 numerical values from Table I in JSON/CSV, plus three simultaneously visible objective-comparison tables. Each table has its own motivation, setup, results and analysis.
- Manuscript-grounded reading guides beside the conceptual figures and all six experimental figure studies, with shared setup and direct study navigation.
- Asset hashes and manuscript/video provenance in `assets/data/provenance.json`.

The title uses a silent, low-opacity 2×2 background: Pitcher repair in the first row and Bottle refinement in the second. Each row pairs the archived optimization with its user-matched first robot sequence. The four lightweight clips total about 0.4 MB. A pause button, reduced-motion preference and browser-tab visibility control background motion. All foreground players can run simultaneously with the background, and scrolling or changing method tabs does not stop a playing video. The author line remains anonymous.

The foreground optimization preview and excerpts start paused. Use the controls to play. Chapter buttons seek the full film. Figure buttons open enlarged views. Method tabs support arrow keys, Home and End. Ranking, repair and refinement tables are all visible without JavaScript. Every tied row maximum is marked.

## Languages and reading order

Use the header’s EN / 中文 button to switch the interface, method explanations, experiment guides, tables and accessibility descriptions between English and Simplified Chinese. The browser remembers the last explicit choice locally. Switching does not reload the page or reset video playback or the selected method stage. English is the default when no preference is saved. The reviewed dictionary and dependency-free runtime are included in `i18n.js`.

The centered project title leads directly into the complete film. Motivation, method and matched robot demonstrations precede the quantitative studies. Original LaTeX equations, figure labels, video narration and burned-in subtitles retain their manuscript versions.

## Scientific scope

Simulation statistics reproduce the current manuscript. Repair means graph validity, refinement means reaching zero releases, and ranking means Spearman agreement with the hard connectivity score. Means weight objects equally. The full CSV also includes ESDP/random comparisons and zero-release-witness subsets.

The default optimizer ranks all 110 proposals from 11 populations globally and verifies the Top-10. The accepted trajectory is selected by minimum releases, followed by the hard connectivity score, including the graph-valid initial spline. The native replay is qualitative archived footage, not a fresh optimization or a wall-clock measurement. The full 1440p film is a Lanczos-scaled export of the 1080p master, with the original encoded audio retained.

The film contains 23 matched simulation/robot sequences across nine cases. Its local grasp/IK labels identify displayed alternatives rather than global analytic root numbers. Physical recordings are qualitative demonstrations. Quantitative outcomes are simulation results. The method uses geometry under a quasi-static assumption, without modeling contact forces, friction or object dynamics.

## Open-source scope

Website code is MIT-licensed. The media and research data retain their respective authors' rights. This release does not contain the algorithm implementation, checkpoints, training datasets, private run directories or robot-control configuration. See `LICENSE`.

## Deployment

This directory is published at `/dragweave/` inside the existing `UccI22911/UccI22911.github.io` repository. It does not replace the existing root website. Relative asset paths also allow hosting the directory as a standalone static site.

## Figure layout

The motivation figure is displayed as its two complete panels. The four verification-cost panels are arranged in a two-by-two grid with their common time label and original legend. Original figures remain available in the figure viewer. Dense method and result figures use full-width rows and preserve their aspect ratios.
