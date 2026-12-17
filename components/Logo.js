/**
 * Logo de A Electronic: la "A" con tres pistas de circuito.
 * Usa currentColor, así toma el color del texto donde se coloque.
 */
export default function Logo({ className, title }) {
  return (
    <svg className={className} viewBox="10 11 115 91" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path fill="currentColor" fillRule="evenodd" d="M48 15H67L101 99H78L70.3 80H45.7L38 99H14ZM57.5 38L46.2 66H68.8Z" />
      <g fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M80 50.5L100.8 33.6" />
        <path d="M85.5 64.5L96.5 54.2Q101.5 49.2 106 49.2H110.6" />
        <path d="M91.5 77L96.8 72.6Q99.5 70.5 103 70.5H108.4" />
        <circle cx="104.6" cy="30.4" r="5" />
        <circle cx="115.8" cy="49.2" r="5" />
        <circle cx="113.6" cy="70.5" r="5" />
      </g>
    </svg>
  );
}
