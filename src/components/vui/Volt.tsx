/**
 * Volt — linh vật tia sét có mắt. Vẽ bằng SVG để ăn theo mọi cỡ và không cần ảnh.
 * Tâm trạng đổi mắt, miệng và nhịp chuyển động (CSS ở styles/vui.css).
 */
import "../../styles/vui.css";

export type TamTrang = "ngu" | "vui" | "haoHung";

const THAN = "40,4 8,42 27,42 20,68 56,26 36,26 48,4";

export default function Volt({ tamTrang, size = 96 }: { tamTrang: TamTrang; size?: number }) {
  return (
    <svg
      className={`vui-volt vui-volt-${tamTrang}`}
      width={size}
      height={size * 1.1}
      viewBox="0 0 64 72"
      role="img"
      aria-label="Volt"
    >
      <g className="vui-volt-than">
        <polygon points={THAN} fill="#ffd60a" stroke="#c9a000" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="40,4 48,4 36,26 30,26" fill="#fff3a8" opacity="0.55" />
        {tamTrang === "ngu" ? (
          <>
            {/* Mắt nhắm: hai vòng cung */}
            <path d="M21 34 q5 4 10 0" fill="none" stroke="#3a2f00" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M34 34 q5 4 10 0" fill="none" stroke="#3a2f00" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="32" cy="40" rx="2.4" ry="1.6" fill="#3a2f00" />
          </>
        ) : tamTrang === "vui" ? (
          <>
            <circle cx="26" cy="33" r="3.6" fill="#3a2f00" />
            <circle cx="40" cy="33" r="3.6" fill="#3a2f00" />
            <circle cx="27.2" cy="31.8" r="1.2" fill="#fff" />
            <circle cx="41.2" cy="31.8" r="1.2" fill="#fff" />
            <path d="M27 39 q6 5 12 0" fill="none" stroke="#3a2f00" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* Hào hứng: mắt to lấp lánh, miệng há */}
            <circle cx="26" cy="33" r="4.6" fill="#3a2f00" />
            <circle cx="40" cy="33" r="4.6" fill="#3a2f00" />
            <circle cx="27.6" cy="31.4" r="1.6" fill="#fff" />
            <circle cx="41.6" cy="31.4" r="1.6" fill="#fff" />
            <path d="M26 38.5 q7 8 14 0 z" fill="#3a2f00" />
            <path d="M30 41 q3 2 6 0" fill="none" stroke="#ff6363" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
        <ellipse cx="21" cy="38" rx="2.6" ry="1.7" fill="#ff8a8a" opacity="0.55" />
        <ellipse cx="45" cy="38" rx="2.6" ry="1.7" fill="#ff8a8a" opacity="0.55" />
      </g>
      {tamTrang === "ngu" && (
        <g className="vui-volt-z" fill="#8e8e93" fontWeight="700" fontFamily="sans-serif">
          <text x="50" y="14" fontSize="9">z</text>
          <text x="56" y="8" fontSize="7">z</text>
        </g>
      )}
      {tamTrang === "haoHung" && (
        <g className="vui-volt-sao" fill="#fff3a8">
          <path d="M8 14 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6z" />
          <path d="M58 40 l1.2 2.6 2.6 1.2 -2.6 1.2 -1.2 2.6 -1.2 -2.6 -2.6 -1.2 2.6 -1.2z" />
        </g>
      )}
    </svg>
  );
}
