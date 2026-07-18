export default function Mascot({ size = 100, eyeColor = "#2E6FF2", mouthColor = "#FF8A3D" }) {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="52" fill="#fff" opacity="0.95" />
        <circle cx="42" cy="54" r="8" fill={eyeColor} />
        <circle cx="78" cy="54" r="8" fill={eyeColor} />
        <path d="M40 76 Q60 92 80 76" stroke={mouthColor} strokeWidth="6" fill="none" strokeLinecap="round" />
      </svg>
    );
  }