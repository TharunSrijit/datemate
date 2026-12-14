export default function Logo({ size = 28, className = '', style = {} }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0, ...style }}
    >
      <rect width="32" height="32" rx="8" fill="var(--vermilion)" />
      {/* Modern geometric interlocking heart shape */}
      <path
        d="M16 22.5C16 22.5 8.5 17.2 8.5 12.6C8.5 10 10.6 8 13.2 8C14.7 8 15.5 8.7 16 9.2C16.5 8.7 17.3 8 18.8 8C21.4 8 23.5 10 23.5 12.6C23.5 17.2 16 22.5 16 22.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
