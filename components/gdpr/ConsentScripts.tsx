/**
 * @file ConsentScripts.tsx
 * @description Loads GA4 / Hotjar / Meta Pixel / optional Yandex Metrica after consent via `next/script` (`afterInteractive`).
 *
 * WHY: Marketing tags must not run before analytics/marketing consent is granted.
 * HOW: `useConsent()` gates `<Script>`; `useEffect` removes injected nodes when toggled off.
 * ALTERNATIVES: GTM container (rejected: env-driven IDs are enough for this portfolio).
 *
 * @dependencies next/script, react, @/lib/context/consent.context
 * @sideEffects DOM `<script>` insert/remove; third-party network requests when allowed
 */

"use client";

import Script from "next/script";
import { useEffect } from "react";

import { useConsent } from "@/lib/context/consent.context";

function removeEl(id: string) {
  document.getElementById(id)?.remove();
}

function isPlaceholderEnv(value: string): boolean {
  return !value || /X{3,}/i.test(value);
}

export default function ConsentScripts() {
  const { consent, hydrated } = useConsent();
  const analyticsOn = hydrated && Boolean(consent?.analytics);
  const marketingOn = hydrated && Boolean(consent?.marketing);

  const gaId = process.env.NEXT_PUBLIC_GA_ID ?? "";
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";
  const hotjarId = process.env.NEXT_PUBLIC_HOTJAR_ID ?? "";
  const yandexId = process.env.NEXT_PUBLIC_YANDEX_METRICA_ID ?? "";

  const gaOk = !isPlaceholderEnv(gaId);
  const pixelOk = !isPlaceholderEnv(pixelId);
  const hotjarOk = !isPlaceholderEnv(hotjarId) && /^\d+$/.test(hotjarId.trim());
  const yandexOk = !isPlaceholderEnv(yandexId) && /^\d+$/.test(yandexId.trim());

  useEffect(() => {
    if (analyticsOn) return;
    removeEl("consent-ga-lib");
    removeEl("consent-ga-inline");
    removeEl("consent-hotjar");
    removeEl("consent-ym");
  }, [analyticsOn]);

  useEffect(() => {
    if (marketingOn) return;
    removeEl("consent-meta-base");
  }, [marketingOn]);

  return (
    <>
      {analyticsOn && gaOk ? (
        <>
          <Script
            id="consent-ga-lib"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
            strategy="afterInteractive"
          />
          <Script id="consent-ga-inline" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(gaId)},{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}

      {analyticsOn && hotjarOk ? (
        <Script id="consent-hotjar" strategy="afterInteractive">
          {`(function(h,o,t,j,a,r){
h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
h._hjSettings={hjid:${Number(hotjarId)},hjsv:6};
a=o.getElementsByTagName('head')[0];
r=o.createElement('script');r.async=1;r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
a.appendChild(r);
})(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');`}
        </Script>
      ) : null}

      {analyticsOn && yandexOk ? (
        <Script id="consent-ym" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();
for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
ym(${Number(yandexId)}, "init", { clickmap:true, trackLinks:true, accurateTrackBounce:true });`}
        </Script>
      ) : null}

      {marketingOn && pixelOk ? (
        <Script id="consent-meta-base" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init',${JSON.stringify(pixelId)});
fbq('track','PageView');`}
        </Script>
      ) : null}
    </>
  );
}
