import Script from "next/script";
import { getSiteSettings } from "@/lib/site-data";

// The Google Analytics ID is set in Admin → Site Settings (or the
// NEXT_PUBLIC_GA_ID environment variable). Blank means analytics is off.
export async function Analytics() {
  const { gaMeasurementId } = await getSiteSettings();
  // Only ever put a well-formed ID into the script.
  if (!/^G-[A-Z0-9]{4,20}$/i.test(gaMeasurementId)) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaMeasurementId}');
        `}
      </Script>
    </>
  );
}
