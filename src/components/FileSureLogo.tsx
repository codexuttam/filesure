interface FileSureLogoProps {
  className?: string;
  heightClass?: string;
}

/**
 * Official FileSure logo image from brand assets.
 */
export function FileSureLogo({ className = '', heightClass = 'h-6' }: FileSureLogoProps) {
  return (
    <img
      src="/filesure-logo.png"
      alt="FileSure"
      className={`w-auto select-none object-contain ${heightClass} ${className}`}
      draggable={false}
    />
  );
}
