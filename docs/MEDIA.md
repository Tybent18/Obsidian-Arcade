# Media

Source MP4s live in `demos/`, GIFs in `demos/previews/`. The README displays GIFs and links to the original recordings; the gallery plays MP4s.

Run **Build collection media** manually after replacing recordings. It renders the trailer and previews in one commit, using the registries to enumerate titles. The original interface GIF is preserved. The workflow validates generated media and never rewrites the README. If a concurrent push causes a non-fast-forward failure, rerun from the latest main branch.
