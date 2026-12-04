interface StarburstLogoProps {
  className?: string;
}

export function StarburstLogo({ className = 'w-10 h-10' }: StarburstLogoProps) {
  return (
    <svg
      viewBox="0 0 80 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Thick horizontal & vertical cross matching Frame_4__1__a2092efc.png */}
      <line x1="6" y1="24" x2="74" y2="24" stroke="currentColor" strokeWidth="4.2" strokeLinecap="butt" />
      <line x1="40" y1="3" x2="40" y2="45" stroke="currentColor" strokeWidth="4.2" strokeLinecap="butt" />
      {/* Diagonal rays */}
      <line x1="25" y1="9" x2="55" y2="39" stroke="currentColor" strokeWidth="2.8" strokeLinecap="butt" />
      <line x1="55" y1="9" x2="25" y2="39" stroke="currentColor" strokeWidth="2.8" strokeLinecap="butt" />
      {/* Secondary vertical-angled rays */}
      <line x1="33" y1="6" x2="47" y2="42" stroke="currentColor" strokeWidth="1.6" strokeLinecap="butt" opacity="0.9" />
      <line x1="47" y1="6" x2="33" y2="42" stroke="currentColor" strokeWidth="1.6" strokeLinecap="butt" opacity="0.9" />
    </svg>
  );
}
