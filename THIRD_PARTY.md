# Third-party components

- [Excalidraw 0.17.6](https://github.com/excalidraw/excalidraw/tree/v0.17.6) (MIT, LICENSE-Excalidraw.txt). candidate.js is the original [UMD distribution](https://unpkg.com/@excalidraw/excalidraw@0.17.6/dist/). The vendor chunk and fonts come from the same distribution. See NOTICE.txt, NOTICE-vendor.txt and LICENSE-DOMPurify.txt.
- [React and ReactDOM 18.3.1](https://github.com/facebook/react/tree/v18.3.1) (MIT, LICENSE-react.txt), production UMD files.
- Unmodified fonts under SIL OFL 1.1: [Virgil](https://github.com/excalidraw/virgil) (LICENSE-Virgil.md), [Cascadia](https://github.com/microsoft/cascadia-code) (LICENSE-Cascadia.txt), [Assistant](https://github.com/google/fonts/tree/main/ofl/assistant) (LICENSE-Assistant.txt). The Virgil binary matches the upstream OFL release despite legacy internal metadata. fonts.js contains the same font bytes as data URLs for offline rendering. The fonts do not ship inside exported PNG files.
