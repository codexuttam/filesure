interface FileSureLogoProps {
  className?: string;
}

/**
 * Geometric FileSure brand mark + uppercase wordmark matching the official FileSure UI.
 */
export function FileSureLogo({ className = '' }: FileSureLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Top row */}
        <rect x="0" y="0" width="5.5" height="5.5" rx="0.8" fill="#9E55A9" />
        <rect x="7" y="0" width="2.2" height="5.5" rx="0.5" fill="#B575BF" />
        <rect x="11" y="0" width="9" height="4.2" rx="0.8" fill="#9E55A9" />
        {/* Middle row */}
        <rect x="0" y="7.2" width="5.5" height="5.5" rx="0.8" fill="#B575BF" />
        <rect x="7" y="7.2" width="5.5" height="3.2" rx="0.5" fill="#9E55A9" />
        <rect x="14" y="6.2" width="6" height="4.2" rx="0.8" fill="#B575BF" />
        {/* Bottom row */}
        <rect x="0" y="14.5" width="5.5" height="5.5" rx="0.8" fill="#9E55A9" />
        <rect x="7" y="14.5" width="3.5" height="5.5" rx="0.6" fill="#C997D1" />
        <rect x="12" y="12.5" width="8" height="3" rx="0.6" fill="#9E55A9" />
        <rect x="16" y="16.8" width="4" height="3.2" rx="0.6" fill="#B575BF" />
      </svg>
      <span className="font-[DM_Sans,Inter,sans-serif] text-[18px] font-bold tracking-[0.04em] text-[#9E55A9]">
        FILESURE
      </span>
    </span>
  );
}
