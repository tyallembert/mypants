import { cn } from "@/lib/utils";

interface PantsIconProps {
  className?: string;
  size?: number;
  pantsColor?: string;
}

// Helper to adjust color brightness
function adjustColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`;
}

export function PantsIcon({ className, size = 24, pantsColor }: PantsIconProps) {
  // Default blue colors if no color provided
  const baseColor = pantsColor || "#759CF1";
  const darkColor = pantsColor ? adjustColor(pantsColor, -20) : "#2563EB";
  const darkerColor = pantsColor ? adjustColor(pantsColor, -30) : "#5580DE";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 221 310"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      className={cn(className)}
    >
      <path d="M83.6644 305.5C86.6644 301 82.1644 271.5 82.1644 271.5L42.6644 269.5L24.6644 275C6.26441 275 -0.835602 296.5 2.16441 305.5C5.16442 307 80.6644 310 83.6644 305.5Z" fill="#D9D9D9"/>
      <path d="M24.6644 275C6.26441 275 -0.835602 296.5 2.16441 305.5C5.16442 307 80.6644 310 83.6644 305.5C86.6644 301 82.1644 271.5 82.1644 271.5L42.6644 269.5L24.6644 275ZM24.6644 275C38.6644 275 45.1644 285 45.1644 285" stroke="black" strokeWidth="3" strokeLinecap="round"/>
      <path d="M137.196 306C134.196 301.5 138.696 272 138.696 272L178.196 270L196.196 275.5C214.596 275.5 221.696 297 218.696 306C215.696 307.5 140.196 310.5 137.196 306Z" fill="#D9D9D9"/>
      <path d="M196.196 275.5C214.596 275.5 221.696 297 218.696 306C215.696 307.5 140.196 310.5 137.196 306C134.196 301.5 138.696 272 138.696 272L178.196 270L196.196 275.5ZM196.196 275.5C182.196 275.5 175.696 285.5 175.696 285.5" stroke="black" strokeWidth="3" strokeLinecap="round"/>
      <path d="M129.164 254.5C129.164 261 131.164 273.5 141.664 273.5H190.664C202.164 273.5 207.164 261.5 207.164 254.5H129.164Z" fill={darkColor}/>
      <path fillRule="evenodd" clipRule="evenodd" d="M12.6644 27.5C12.1121 27.5 11.6644 27.9477 11.6644 28.5V63V254.5H88.6644L91.1644 114C91.1644 114 97.6644 117.5 108.664 117.5C119.664 117.5 125.664 114 125.664 114L129.164 254.5H207.164V61.5V28.5C207.164 27.9477 206.717 27.5 206.164 27.5H176.164H41.1644H12.6644Z" fill={baseColor}/>
      <path d="M11.6644 254.5C11.6644 263 16.1644 273.5 26.6644 273.5H75.6644C87.1644 273.5 88.6644 261.5 88.6644 254.5H11.6644Z" fill={darkColor}/>
      <path d="M11.6644 254.5C11.6644 263 16.1644 273.5 26.6644 273.5M11.6644 254.5H88.6644M11.6644 254.5V63M26.6644 273.5C38.1753 273.5 68.1644 273.5 75.6644 273.5M26.6644 273.5H75.6644M75.6644 273.5C87.1644 273.5 88.6644 261.5 88.6644 254.5M88.6644 254.5L91.1644 114M91.1644 114C91.1644 114 97.6644 117.5 108.664 117.5C119.664 117.5 125.664 114 125.664 114M91.1644 114L82.6644 107M125.664 114L129.164 254.5M125.664 114L135.164 107M129.164 254.5C129.164 261 131.164 273.5 141.664 273.5M129.164 254.5H207.164M141.664 273.5C153.164 273.5 181.664 273.5 190.664 273.5M141.664 273.5H190.664M190.664 273.5C202.164 273.5 207.164 261.5 207.164 254.5M207.164 254.5V61.5M11.6644 63V28.5C11.6644 27.9477 12.1121 27.5 12.6644 27.5H41.1644M11.6644 63C16.9977 62.5 27.9549 57.7444 34.1644 50.5C40.1644 43.5 41.1644 33 41.1644 27.5M41.1644 27.5H176.164M207.164 61.5V28.5C207.164 27.9477 206.717 27.5 206.164 27.5H176.164M207.164 61.5C201.164 62.5 188.593 57.25 182.379 50C176.164 42.75 176.164 31.5 176.164 27.5" stroke="black" strokeWidth="3" strokeLinecap="round"/>
      <path d="M87.1644 64C87.1644 69 95.146 80.5 109.164 80.5C124.664 80.5 131.664 69 131.664 64" stroke="black" strokeWidth="4" strokeLinecap="round"/>
      <path d="M20.6644 1.5C8.16164 1.5 9.16442 19.5 11.6644 27.5H207.164C209.164 18.5 210.164 1.5 199.164 1.5H20.6644Z" fill={darkerColor} stroke="black" strokeWidth="3"/>
      <circle cx="62.1644" cy="64" r="13" fill="black"/>
      <circle cx="61.6644" cy="58.5" r="5.5" fill="white"/>
      <circle cx="155.164" cy="64" r="13" fill="black"/>
      <circle cx="154.664" cy="58.5" r="5.5" fill="white"/>
      <path d="M55.1644 30.5V2H71.1644V30.5C70.6644 33 68.7644 38 63.1644 38C57.5644 38 55.3311 33 55.1644 30.5Z" fill={darkColor} stroke="black" strokeWidth="3"/>
      <path d="M147.164 30.5V2H163.164V30.5C162.664 33 160.764 38 155.164 38C149.564 38 147.331 33 147.164 30.5Z" fill={darkColor} stroke="black" strokeWidth="3"/>
      <circle cx="109.164" cy="16" r="4.5" fill={baseColor} stroke="black"/>
    </svg>
  );
}
