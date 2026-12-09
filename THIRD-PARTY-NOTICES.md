# Third-party notices

Astrale UI incorporates and adapts source generated from
[shadcn/ui](https://github.com/shadcn-ui/ui), which is distributed under the MIT License.

The registry additionally vendors, with import-only adaptation, source from
[rutopio/shadcn-heatmap](https://github.com/rutopio/shadcn-heatmap) at revision
`6cdef1109364760536410d5325ac0d1af451196e`, which is distributed under the MIT License. The exact
upstream bytes and their license are preserved under
`tooling/upstream/providers/heatmap/`.

The observability log viewer block adapts source from
[Reckless98/logpilot](https://github.com/Reckless98/logpilot) at revision
`a0ac783c7dc6c579714f960731a2392043185dc6`, which is distributed under the MIT License, and
reproduces the follow-tail, clipboard, and stream error behavior of
[rivet-dev/actors](https://github.com/rivet-dev/actors) at revision
`b5cac54a50103c0739b618f519ce32778119c3b4`, which is distributed under the Apache License 2.0. The
exact upstream bytes and their licenses are preserved under
`tooling/upstream/providers/logpilot/` and `tooling/upstream/providers/rivet/`.

The scheduling schedule editor block adapts source from
[wardian-app/Wardian](https://github.com/wardian-app/Wardian) at revision
`0ae5b57a2229f7c98711d646b837be744748c6cc`, which is distributed under the MIT License, and
reproduces the timezone picker, recurrence validation, and keyboard semantics of
[ascentspark/react-calendar](https://github.com/ascentspark/react-calendar) at revision
`39041349e5ab0ac54202ffd17193b6860696a8b1`, which is distributed under the MIT License. The exact
upstream bytes and their licenses are preserved under
`tooling/upstream/providers/wardian/` and `tooling/upstream/providers/ascentspark/`.

The `astrale` preset ships the variable latin and latin-ext subsets of
[Geist](https://github.com/vercel/geist-font), Copyright 2024 The Geist Project Authors,
distributed under the SIL Open Font License 1.1. The files are taken unmodified from
`@fontsource-variable/geist@5.3.0`, and the license is preserved next to them under
`packages/ui/src/theme/fonts/Geist-OFL.txt` (`dist/fonts/` once published).
`packages/ui/src/fonts/geist-inline.ts` carries the same latin file, base64-encoded and unmodified.

The Spatial theme's typeface,
[Hanken Grotesk](https://github.com/marcologous/hanken-grotesk), Copyright 2021 The Hanken Grotesk
Project Authors, is distributed under the SIL Open Font License 1.1. Its variable latin and latin-ext
subsets are taken unmodified from `@fontsource-variable/hanken-grotesk@5.3.0` into
`packages/ui/src/theme/fonts/`, with the license preserved next to them as `HankenGrotesk-OFL.txt`.
`packages/ui/src/fonts/hanken-grotesk-inline.ts` carries the latin file, base64-encoded and
unmodified; the published package ships that module and the license (`dist/fonts/`), not the font
files.

The runtime package composes focused React libraries including Base UI, cmdk, Input OTP, and
react-resizable-panels. Their licenses and notices remain available in their distributed
packages. This file records copied or adapted source; ordinary dependency licenses are additionally
checked from the exact release lockfile during qualification.
