# LiftLog V4

## Replace the current version on GitHub Pages

1. In LiftLog, open **Settings → Export full backup**.
2. Unzip the V4 download on a laptop.
3. Open the `liftlog` repository.
4. Select **Add file → Upload files**.
5. Upload every file from inside the folder and commit to `main`.
6. Wait for **Actions** and **Settings → Pages** to finish deploying.
7. Refresh the published site in Safari.

V4 keeps the same local-storage key as V2 and V3, so replacing the site files should preserve data on the same iPhone and browser. A backup is still recommended.

If the old app remains visible, close the Home Screen app, open the GitHub Pages site directly in Safari, refresh it, and then reopen the app. The service worker cache is versioned as `liftlog-v4.0.0` and should replace the older cache after the new site loads.
