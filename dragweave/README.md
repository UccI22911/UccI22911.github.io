# DragWeave

Project page for *Connectivity-Driven Drag Trajectory Optimization via Energy-Based Soft Dynamic Programming*.

https://ucci22911.github.io/dragweave/

Submitted to a robotics journal. Under review. Authors remain anonymous, and the manuscript PDF is not distributed on this website.

## Local preview

This is a static website with no build dependencies or external fonts.

```sh
python3 -m http.server 8080
```

## Content

The page presents the supplementary film, manuscript abstract, original figures, mathematical definitions and results. Table I and the complete Figure 6 are direct high-resolution excerpts of the manuscript PDF, excluding page headers and surrounding material. The remaining figures are original manuscript JPEGs. Their scientific colors, labels and data are preserved.

Illustrations and most result figures use a two-column layout with an adjacent explanation of the comparison and finding. The portrait motivation figure has a smaller display size. The dense table and complete verification figure retain wider layouts, followed by notes explaining their panel groups. On narrow screens, explanatory text precedes each figure. Every figure opens at full resolution.

The title background is a silent, semi-transparent 2x2 grid. Pitcher repair and Bottle refinement each pair optimization with the matching robot execution. Background motion has its own pause control, respects reduced-motion preferences and does not pause foreground videos.

Mathematical definitions form a connected logic diagram, with each formula explaining its role. Solid arrows show candidate/data flow, dashed arrows share the reference prior between scores, and dotted arrows feed the surrogate score back to CMA-ES. The diagram adapts from three columns to one on narrow screens. Small markers travel along each arrow. A separate control pauses the flow, and reduced-motion preferences are respected. The standalone algorithm screenshot is omitted from the page. The mathematical expressions are compiled with LaTeX and included as outlined SVG. Their sources are downloadable. Table I values are also available as CSV and JSON. The optimization replays and robot videos retain their approved footage, narration, subtitles and timing. All nine native video players can play independently and simultaneously. Figures open at their original resolution.

The two paired examples show Pitcher repair and Bottle refinement. In each, the optimization is paired with robot sequence 1. The complete film contains 23 matched simulation/robot sequences across nine cases.

Quantitative outcomes are simulation results. The default search scores 110 proposals and verifies the global Top-10. Selection first minimizes releases, then the hard connectivity score, including the graph-valid initial spline. Full motion planning separately checks dense drag motions and realizes releases. The method uses geometry under a quasi-static assumption.

## Sources and rights

Asset hashes and source information are recorded in `assets/data/provenance.json`. Website code is MIT-licensed. Media and research data retain their authors' rights. Algorithm implementation, checkpoints, datasets and robot-control configuration are not included.

This directory is published at `/dragweave/` in the existing `UccI22911/UccI22911.github.io` repository.
