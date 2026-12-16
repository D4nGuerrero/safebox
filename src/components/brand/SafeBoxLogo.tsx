import logoSvg from '../../assets/safebox-logo.svg?raw';
import iconSvg from '../../assets/safebox-icon.svg?raw';

// The SafeBox logo (icon + "SafeBox" wordmark) traced from the original artwork.
// Fills use currentColor, so it renders in the ink color: white-ish in dark mode,
// near-black in light mode. Source files: src/assets/safebox-logo.svg, safebox-icon.svg.
function prepare(svg: string) {
  return svg
    .replace(/\srole="img"/, ' aria-hidden="true" focusable="false"')
    .replace(/\saria-label="SafeBox"/, '');
}

const LOGO = prepare(logoSvg);
const ICON = prepare(iconSvg);

export function SafeBoxLogo({ variant = 'logo' }: { variant?: 'logo' | 'icon' }) {
  return (
    <span
      className={`safebox-logo safebox-logo-${variant}`}
      // Static, build-time SVG assets from this repo (not user content).
      dangerouslySetInnerHTML={{ __html: variant === 'logo' ? LOGO : ICON }}
    />
  );
}
