import { ImageResponse } from "next/og";
import { readFile } from "fs/promises";
import { join } from "path";

export const runtime = "nodejs";
export const alt = "Move Together — Voyagez ensemble, dépensez moins.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadFont(family: string, weight: number) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&display=swap`,
    { headers: { "User-Agent": "Mozilla/5.0" } }
  ).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format/)?.[1];
  if (!url) throw new Error(`Font ${family} ${weight} not found`);
  return fetch(url).then((r) => r.arrayBuffer());
}

export default async function OGImage() {
  const photo = await readFile(join(process.cwd(), "public/people.jpg"));
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  const [interTight700, interTight800, interTight500, inter400, inter500, jbMono500] =
    await Promise.all([
      loadFont("Inter+Tight", 700),
      loadFont("Inter+Tight", 800),
      loadFont("Inter+Tight", 500),
      loadFont("Inter", 400),
      loadFont("Inter", 500),
      loadFont("JetBrains+Mono", 500),
    ]);

  return new ImageResponse(
    (
      /* .og */
      <div style={{
        width: 1200, height: 630,
        position: "relative", overflow: "hidden",
        background: "#0F172A",
        display: "flex",
      }}>

        {/* .photo-layer */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            width={1200}
            height={630}
            style={{
              width: 1200,
              height: 630,
              objectFit: "cover",
              objectPosition: "65% 35%",
            }}
          />
        </div>

        {/* .overlay — deux gradients séparés (Satori ne gère pas multi-bg) */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          display: "flex",
          background: "linear-gradient(90deg, rgba(15,23,42,0.85) 0%, rgba(15,23,42,0.55) 35%, rgba(15,23,42,0.20) 65%, rgba(15,23,42,0.10) 100%)",
        }} />
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          display: "flex",
          background: "linear-gradient(180deg, rgba(15,23,42,0.30) 0%, rgba(15,23,42,0.10) 30%, rgba(15,23,42,0.45) 75%, rgba(15,23,42,0.80) 100%)",
        }} />

        {/* .content — padding 56px 64px, flex column, space-between */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          padding: "56px 64px",
          display: "flex", flexDirection: "column", justifyContent: "space-between",
        }}>

          {/* TOP BAR : logo + badge Canada */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ color: "#F8FAFC", fontFamily: "Inter Tight", fontWeight: 800, fontSize: 30, letterSpacing: -1.2, lineHeight: 1 }}>MT</span>
                <div style={{ width: 42, height: 3, background: "#2563EB", borderRadius: 2, marginTop: 4, display: "flex" }} />
              </div>
              <span style={{ color: "rgba(248,250,252,0.85)", fontFamily: "Inter Tight", fontWeight: 500, fontSize: 22, letterSpacing: -0.2 }}>Move Together</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", borderRadius: 999, background: "rgba(248,250,252,0.06)", border: "1px solid rgba(248,250,252,0.12)" }}>
              <span style={{ fontSize: 14 }}>🍁</span>
              <span style={{ color: "rgba(248,250,252,0.85)", fontFamily: "Inter", fontWeight: 500, fontSize: 12, letterSpacing: 1.7 }}>CANADA</span>
            </div>
          </div>

          {/* CENTRE : tag + titre + sous-titre */}
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 780 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <div style={{ width: 6, height: 6, borderRadius: 3, background: "#2563EB", display: "flex" }} />
              <span style={{ color: "rgba(248,250,252,0.70)", fontFamily: "JetBrains Mono", fontWeight: 500, fontSize: 13, letterSpacing: 2.8 }}>COVOITURAGE CANADIEN</span>
            </div>
            <span style={{ color: "#F8FAFC", fontFamily: "Inter Tight", fontWeight: 700, fontSize: 74, lineHeight: 1.0, letterSpacing: -2.5 }}>Voyagez ensemble.</span>
            <span style={{ color: "#93C5FD", fontFamily: "Inter Tight", fontWeight: 700, fontSize: 74, lineHeight: 1.0, letterSpacing: -2.5 }}>Dépensez moins.</span>
            <span style={{ color: "#FFFFFF", fontFamily: "Inter", fontWeight: 500, fontSize: 20, lineHeight: 1.45, marginTop: 18, maxWidth: 560, display: "flex" }}>
              Trouvez un trajet, partagez les frais. Une communauté de conducteurs près de chez vous.
            </span>
          </div>

          {/* BOTTOM : badge + domaine */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px 10px 14px", borderRadius: 999, background: "rgba(15,23,42,0.55)", border: "1px solid rgba(248,250,252,0.14)" }}>
              <div style={{ width: 22, height: 22, borderRadius: 11, background: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: "Inter Tight", fontWeight: 800, fontSize: 14 }}>✓</div>
              <span style={{ color: "#FFFFFF", fontFamily: "Inter", fontWeight: 500, fontSize: 16 }}>Conducteurs vérifiés</span>
            </div>
            <span style={{ color: "rgba(248,250,252,0.55)", fontFamily: "JetBrains Mono", fontWeight: 500, fontSize: 15 }}>movetogether.ca</span>
          </div>

        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter Tight", data: interTight500, weight: 500, style: "normal" },
        { name: "Inter Tight", data: interTight700, weight: 700, style: "normal" },
        { name: "Inter Tight", data: interTight800, weight: 800, style: "normal" },
        { name: "Inter", data: inter400, weight: 400, style: "normal" },
        { name: "Inter", data: inter500, weight: 500, style: "normal" },
        { name: "JetBrains Mono", data: jbMono500, weight: 500, style: "normal" },
      ],
    }
  );
}
