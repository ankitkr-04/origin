import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

export const OG_SIZE = { width: 1200, height: 630 };

/** Same values as the @theme tokens in globals.css, which images cannot read. */
const COLOR = {
  void: "#04070d",
  polar: "#eaf3ff",
  mist: "#94a6c2",
  flame: "#ffb454",
  ember: "#ff6b3d",
};
const SEAM =
  "linear-gradient(90deg, #7dd3fc, #8b9cf9, #c084fc, #ff5f8f, #ff6b3d)";

type OgImageProps = {
  eyebrow: string;
  title: string;
  /** The one hot phrase, shown under the title. */
  molten?: string;
  text: string;
};

// Read once when the module loads: a read during rendering would make every
// image a per-request route.
const [frozen, hot, body, mono] = await Promise.all([
  readFile(join(process.cwd(), "src/assets/og/archivo-frozen.ttf")),
  readFile(join(process.cwd(), "src/assets/og/archivo-molten.ttf")),
  readFile(join(process.cwd(), "src/assets/og/geist.ttf")),
  readFile(join(process.cwd(), "src/assets/og/geist-mono.ttf")),
]);

/** Share image in the Thermal style: cold card, one molten phrase, the seam. */
export function renderOgImage({ eyebrow, title, molten, text }: OgImageProps) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px 64px",
        color: COLOR.polar,
        backgroundColor: COLOR.void,
        backgroundImage:
          "radial-gradient(circle at 85% 30%, rgba(255,107,61,0.26), rgba(4,7,13,0) 55%)",
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "Geist Mono",
          fontSize: 24,
          letterSpacing: 5,
          textTransform: "uppercase",
        }}
      >
        <span style={{ color: COLOR.flame }}>{eyebrow}</span>
        <span style={{ color: COLOR.mist }}>
          {new URL(siteConfig.url).host}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontFamily: "Archivo Frozen",
            fontSize: title.length > 18 ? 76 : 100,
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>
        {molten ? (
          <div
            style={{
              marginTop: 14,
              paddingRight: 12,
              fontFamily: "Archivo Molten",
              fontSize: 72,
              lineHeight: 1.15,
              color: "transparent",
              backgroundImage: `linear-gradient(90deg, ${COLOR.flame}, ${COLOR.ember} 60%, #ff5f8f)`,
              backgroundClip: "text",
              alignSelf: "flex-start",
            }}
          >
            {molten}
          </div>
        ) : null}
        <div
          style={{
            marginTop: 28,
            maxWidth: 960,
            fontSize: 34,
            lineHeight: 1.4,
            color: COLOR.mist,
          }}
        >
          {text}
        </div>
      </div>

      <div style={{ height: 6, borderRadius: 3, backgroundImage: SEAM }} />
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: "Archivo Frozen", data: frozen },
        { name: "Archivo Molten", data: hot },
        { name: "Geist", data: body },
        { name: "Geist Mono", data: mono },
      ],
    },
  );
}
