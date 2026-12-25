# keep-old-assets

An edge cache can serve a page for hours after a new deploy. The page asks for the hashed script and style
files of its own deploy; a plain Pages deploy has removed them, so its scripts never start. This step puts the
files of earlier deploys back into the new build.

```yaml
      - uses: standardbeagle/standardbeagle.github.io/.github/actions/keep-old-assets@<commit>
        with:
          site-dir: site/build        # what upload-pages-artifact uploads
          site-url: https://dev.standardbeagle.com/agnt/
          assets-dir: assets          # Docusaurus: assets, Astro: _astro
```

- Every deploy publishes `kept-assets.json`: each file, its size and SHA-256, and when it was replaced.
- The next deploy reads that list from the live site, downloads the replaced files, checks them and adds them.
- A file stays 14 days after the deploy that stopped using it (`days`).
- All kept files together stay under 20 MB (`max-mb`); over that, the files replaced longest ago go first.
- If the site does not answer, the step fails and the live site stays as it is. Run the workflow again.
- The first deploy with this step only starts the list.

Tests: `node --test .github/actions/keep-old-assets/keep.test.mjs`
