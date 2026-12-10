export type CountryFlagCode =
  | "IN"
  | "US"
  | "UK"
  | "CA"
  | "AU"
  | "AE"
  | "SG"
  | "NZ"
  | "DE"
  | "KE";

export function CountryFlag({
  code,
  className = "h-3.5 w-5 shrink-0 rounded-[2px] border border-black/10",
}: {
  code: CountryFlagCode;
  className?: string;
}) {
  if (code === "IN") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
        <rect width="24" height="5.33" fill="#FF9933" />
        <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
        <rect y="10.67" width="24" height="5.33" fill="#138808" />
        <circle
          cx="12"
          cy="8"
          r="1.9"
          fill="none"
          stroke="#000080"
          strokeWidth="0.7"
        />
        <circle cx="12" cy="8" r="0.5" fill="#000080" />
      </svg>
    );
  }

  if (code === "US") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
        <rect width="24" height="16" fill="#FFFFFF" />
        <rect y="0" width="24" height="2.3" fill="#B22234" />
        <rect y="4.6" width="24" height="2.3" fill="#B22234" />
        <rect y="9.2" width="24" height="2.3" fill="#B22234" />
        <rect y="13.7" width="24" height="2.3" fill="#B22234" />
        <rect width="11" height="8.5" fill="#3C3B6E" />
        <circle cx="3" cy="2.5" r="0.6" fill="#FFFFFF" />
        <circle cx="5.5" cy="2.5" r="0.6" fill="#FFFFFF" />
        <circle cx="8" cy="2.5" r="0.6" fill="#FFFFFF" />
        <circle cx="4.2" cy="4.3" r="0.6" fill="#FFFFFF" />
        <circle cx="6.8" cy="4.3" r="0.6" fill="#FFFFFF" />
        <circle cx="3" cy="6.1" r="0.6" fill="#FFFFFF" />
        <circle cx="5.5" cy="6.1" r="0.6" fill="#FFFFFF" />
        <circle cx="8" cy="6.1" r="0.6" fill="#FFFFFF" />
      </svg>
    );
  }

  if (code === "UK") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
        <rect width="24" height="16" fill="#012169" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="2.8" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
        <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.4" />
        <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.4" />
      </svg>
    );
  }

  if (code === "CA") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
        <rect width="6" height="16" fill="#D80621" />
        <rect x="6" width="12" height="16" fill="#FFFFFF" />
        <rect x="18" width="6" height="16" fill="#D80621" />
        <path
          d="M12 3.2L13.1 6.1L15.6 5.4L14.4 7.7L16.3 8.8L13.8 9.6L14.1 11.4L12.3 10.6V13.2H11.7V10.6L9.9 11.4L10.2 9.6L7.7 8.8L9.6 7.7L8.4 5.4L10.9 6.1L12 3.2Z"
          fill="#D80621"
        />
      </svg>
    );
  }

  if (code === "AU") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
        <rect width="24" height="16" fill="#00008B" />
        <path d="M0 0L11 7.5M11 0L0 7.5" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M0 0L11 7.5M11 0L0 7.5" stroke="#FF0000" strokeWidth="0.7" />
        <path d="M5.5 0V7.5M0 3.75H11" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M5.5 0V7.5M0 3.75H11" stroke="#FF0000" strokeWidth="1.2" />
        <circle cx="17.5" cy="3.5" r="0.9" fill="#FFFFFF" />
        <circle cx="20.5" cy="6.5" r="0.8" fill="#FFFFFF" />
        <circle cx="15" cy="7.5" r="0.8" fill="#FFFFFF" />
        <circle cx="18" cy="12" r="0.9" fill="#FFFFFF" />
        <circle cx="5.5" cy="11.5" r="1.2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (code === "AE") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
        <rect x="6" y="0" width="18" height="5.33" fill="#00732F" />
        <rect x="6" y="5.33" width="18" height="5.34" fill="#FFFFFF" />
        <rect x="6" y="10.67" width="18" height="5.33" fill="#000000" />
        <rect x="0" y="0" width="6" height="16" fill="#FF0000" />
      </svg>
    );
  }

  if (code === "SG") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
        <rect width="24" height="8" fill="#EF3340" />
        <rect y="8" width="24" height="8" fill="#FFFFFF" />
        <circle cx="5.6" cy="4" r="2.5" fill="#FFFFFF" />
        <circle cx="6.6" cy="4" r="2.2" fill="#EF3340" />
        <circle cx="8.6" cy="2.7" r="0.45" fill="#FFFFFF" />
        <circle cx="9.8" cy="3.8" r="0.45" fill="#FFFFFF" />
        <circle cx="9.2" cy="5.2" r="0.45" fill="#FFFFFF" />
        <circle cx="7.6" cy="5.2" r="0.45" fill="#FFFFFF" />
        <circle cx="7.2" cy="3.8" r="0.45" fill="#FFFFFF" />
      </svg>
    );
  }

  if (code === "NZ") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
        <rect width="24" height="16" fill="#00247D" />
        <path d="M0 0L11 7.5M11 0L0 7.5" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M0 0L11 7.5M11 0L0 7.5" stroke="#CC142B" strokeWidth="0.7" />
        <path d="M5.5 0V7.5M0 3.75H11" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M5.5 0V7.5M0 3.75H11" stroke="#CC142B" strokeWidth="1.2" />
        <circle cx="17.5" cy="3.2" r="0.9" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.35" />
        <circle cx="20.4" cy="6.6" r="0.9" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.35" />
        <circle cx="15.2" cy="7.2" r="0.9" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.35" />
        <circle cx="17.5" cy="12" r="1.0" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.35" />
      </svg>
    );
  }

  if (code === "DE") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
        <rect width="24" height="5.33" fill="#000000" />
        <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
        <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
      </svg>
    );
  }

  // KE (Kenya)
  return (
    <svg aria-hidden="true" viewBox="0 0 24 16" className={className}>
      <rect width="24" height="4.8" fill="#000000" />
      <rect y="4.8" width="24" height="0.8" fill="#FFFFFF" />
      <rect y="5.6" width="24" height="4.8" fill="#BB0000" />
      <rect y="10.4" width="24" height="0.8" fill="#FFFFFF" />
      <rect y="11.2" width="24" height="4.8" fill="#006600" />
      <ellipse cx="12" cy="8" rx="1.8" ry="3.2" fill="#BB0000" stroke="#FFFFFF" strokeWidth="0.6" />
    </svg>
  );
}
