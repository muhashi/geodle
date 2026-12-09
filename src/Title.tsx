import { Title } from '@mantine/core';

function SantaHat() {
  return (
    <svg
      className="santa-hat"
      viewBox="-3 -4 78 62"
      aria-hidden="true"
      focusable="false"
    >
      {/* Expanded dark copy behind the hat, leaving an even outline */}
      <g
        fill="#ced4da"
        stroke="#ced4da"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M7 52C10 33 22 12 38 5c10-4 20-2 23 7-5-4-12-2-15 5 8 3 12 11 11 22L7 52Z" />
        <rect
          x="2"
          y="40"
          width="60"
          height="12"
          rx="6"
          transform="rotate(-6 32 46)"
        />
        <circle cx="61" cy="10" r="9" />
      </g>
      {/* Hat body */}
      <path
        d="M7 52C10 33 22 12 38 5c10-4 20-2 23 7-5-4-12-2-15 5 8 3 12 11 11 22L7 52Z"
        fill="#c93a2e"
      />
      {/* Fold highlight */}
      <path
        d="M17 46C20 31 29 17 41 11"
        fill="none"
        stroke="#e8705f"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.5"
      />
      {/* Fluffy brim */}
      <rect
        x="2"
        y="40"
        width="60"
        height="12"
        rx="6"
        fill="#fdfdfd"
        transform="rotate(-6 32 46)"
      />
      {/* Pom-pom */}
      <circle cx="61" cy="10" r="9" fill="#fdfdfd" />
    </svg>
  );
}

function GameTitle() {
  return (
    <Title order={1} className="title-text hover-stretch christmas-title">
      <SantaHat />
      <span>G</span>
      <span>e</span>
      <span>o</span>
      <span>d</span>
      <span>l</span>
      <span>e</span>
    </Title>
  );
}

export default GameTitle;
