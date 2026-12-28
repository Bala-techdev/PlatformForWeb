# Homepage resilience

Mobile and desktop PageSpeed filmstrips showed content followed by the global error screen. The original exception was unavailable. Blocking the optional FormziloAssistant chunk in Chromium reproduced that transition on the production build of 5befcaf.

The assistant now has an independent error boundary. If it fails, only the assistant is unavailable until reload. Full-page recovery supplies a main landmark and restores the URL language when the metadata provider unmounts. Embedded tool errors retain their existing container.

Run src/tests/homepage-resilience.test.jsx and the hydration tests after building. In Chromium check /, /ta/ and /hi/ at mobile and desktop widths, then repeat with the assistant chunk blocked. Confirm the heading, main landmark and language survive. After deployment rerun PageSpeed and inspect the final filmstrip. A different exception may require a separate fix.
