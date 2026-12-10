/* eslint-disable */
// Originkit — props baked into the default export.
const useIsStaticRenderer = () => false
import { useRef, useState, type CSSProperties } from "react"

interface ImageValue {
    src: string
    srcSet?: string
    alt?: string
}

interface LinkPreviewProps {
    title: string
    link?: string
    imageMode: "original" | "custom"
    customImage: ImageValue
    previewWidth: number
    previewHeight: number
    radius: number
    shadow: boolean
    shadowColor: string
    textColor: string
    underlineColor: string
    font: any
    style?: CSSProperties
}

// Resolve the website's own representative image (og:image) for the link.
// Used in "Original" mode. Falls back to a screenshot if the site has no image.
function originalImage(link?: string): string | undefined {
    if (!link) return undefined
    // An internal path is previewed from the public site: the preview service can't reach a local server.
    if (link.startsWith("/")) link = `https://openstock-ods.vercel.app${link}`
    return `https://api.microlink.io/?url=${encodeURIComponent(
        link
    )}&embed=image.url`
}

/**
 * Link Preview
 *
 * An underlined inline link that reveals a floating preview image of the
 * destination on hover. The preview leans toward the cursor. The image can be
 * the link's own live screenshot (Original) or a custom uploaded image.
 *
 * @framerIntrinsicWidth 160
 * @framerIntrinsicHeight 32
 *
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
function __OriginkitBase_LinkPreview(props: LinkPreviewProps) {
    props = { ...COMPONENT_DEFAULTS, ...props }
    const {
        title = "Lander Studio",
        link = "https://lander.studio/",
        imageMode = "original",
        customImage,
        previewWidth = 520,
        previewHeight = 300,
        radius = 0,
        shadow = true,
        shadowColor = "rgba(0,0,0,0.30)",
        textColor = "#FFFFFF",
        underlineColor = "#FFFFFF",
        font,
        style,
    } = props

    const isStatic = useIsStaticRenderer()
    const [hovered, setHovered] = useState(false)
    const containerRef = useRef<HTMLSpanElement>(null)

    // The source used framer-motion springs; CSS transitions stand in, so the port adds no dependency.
    const [ratio, setRatio] = useState(0.5)

    const onMove = (e: React.MouseEvent) => {
        const el = containerRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const ratio = (e.clientX - rect.left) / Math.max(1, rect.width)
        setRatio(Math.max(0, Math.min(1, ratio)))
    }

    const imgSrc =
        imageMode === "custom" ? customImage?.src : originalImage(link)
    const imgSrcSet = imageMode === "custom" ? customImage?.srcSet : undefined

    return (
        <span
            ref={containerRef}
            style={{
                position: "relative",
                display: "inline-block",
                width: "auto",
                ...font,
            }}
            onMouseEnter={isStatic ? undefined : () => setHovered(true)}
            onMouseLeave={isStatic ? undefined : () => setHovered(false)}
            onMouseMove={isStatic ? undefined : onMove}
        >
            <a
                href={link}
                target={link?.startsWith("/") ? undefined : "_blank"}
                rel={link?.startsWith("/") ? undefined : "noreferrer"}
                style={{
                    color: textColor,
                    textDecoration: "underline",
                    textDecorationColor: underlineColor,
                    textUnderlineOffset: "0.18em",
                    textDecorationThickness: "1.5px",
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                    ...font,
                }}
            >
                {title}
            </a>

            {hovered && (
                <div
                    className="ok-pop"
                    style={{
                        position: "absolute",
                        left: "50%",
                        bottom: "calc(100% + 14px)",
                        marginLeft: -previewWidth / 2,
                        width: previewWidth,
                        height: previewHeight,
                        borderRadius: radius,
                        overflow: "hidden",
                        background: "#fff",
                        boxShadow: shadow
                            ? `0 18px 40px ${shadowColor}, 0 2px 8px ${shadowColor}`
                            : "none",
                        border: "1px solid rgba(0,0,0,0.06)",
                        pointerEvents: "none",
                        zIndex: 10,
                        // leans toward the pointer; ok-pop (fusion.css) brings it in, and is off under reduced motion
                        translate: `${ratio * 100 - 50}px 0`,
                        transition: "translate 0.35s cubic-bezier(0.34, 1.3, 0.64, 1)",
                        transformOrigin: "bottom center",
                    }}
                >
                    <img
                        src={imgSrc}
                        srcSet={imgSrcSet}
                        alt=""
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                        }}
                        draggable={false}
                    />
                </div>
            )}
        </span>
    )
}

const COMPONENT_DEFAULTS = {
    title: "framer.com",
    link: "https://framer.com",
    imageMode: "original",
    previewWidth: 280,
    previewHeight: 174,
    radius: 14,
    shadow: true,
    shadowColor: "rgba(0,0,0,0.30)",
    textColor: "#111111",
    underlineColor: "rgba(17,17,17,0.35)",
    font: {
        fontFamily: "Inter",
        variant: "Bold",
        fontSize: "44px",
        letterSpacing: "-0.02em",
        lineHeight: "1.2em",
    } as any,
}

const __originkitPresetProps = {
  "font": {
    "variant": "Bold",
    "fontSize": "44px",
    "textAlign": "left",
    "fontFamily": "Inter",
    "fontWeight": 700,
    "lineHeight": "1.2em",
    "letterSpacing": "-0.02em"
  },
  "link": "https://lander.studio/",
  "title": "Lander Studio",
  "radius": 0,
  "shadow": true,
  "imageMode": "original",
  "textColor": "#ffffff",
  "customImage": {
    "alt": "",
    "src": ""
  },
  "shadowColor": "rgba(0,0,0,0.30)",
  "previewWidth": 344,
  "previewHeight": 172,
  "underlineColor": "#ffffff"
};

export default function LinkPreview(props: Record<string, unknown>) {
  return <__OriginkitBase_LinkPreview {...(__originkitPresetProps as unknown as LinkPreviewProps)} {...props} />;
}
