const scenes = [
  <>
    <path
      d="M12 12h48q8 0 8 8v22q0 8-8 8H39L21 64l2-14H12q-8 0-8-8V20q0-8 8-8Z"
      fill="#bfacff"
    />
    <path
      d="M44 38h32q7 0 7 7v15q0 6-7 6h-3l1 11-16-11H44q-7 0-7-6V45q0-7 7-7Z"
      fill="#dcff50"
    />
    <path d="M51 53l5 5 11-12" strokeWidth="4" />
    {[21, 35, 49].map((x) => (
      <circle key={x} cx={x} cy="29" r="2.3" fill="currentColor" />
    ))}
  </>,
  <>
    <rect x="7" y="12" width="65" height="53" rx="8" fill="#fffdf5" />
    <path d="M7 28h65M16 20h1m8 0h1m8 0h1" />
    <rect x="15" y="35" width="22" height="21" rx="4" fill="#c4aaff" />
    <path d="m43 35 37 14-14 5 12 13-9 9-13-13-5 13Z" fill="#d4fc39" />
    <path d="M68 4v3m10 4 5-4m-5 13 6 1" />
  </>,
  <>
    <path
      d="M46 39q6-17 20-16 15 1 17 17t-16 26q-11 5-21-5L27 80l-16-1V67h8v-9h8Z"
      fill="#ffb5d7"
    />
    <circle cx="69" cy="39" r="5" fill="#fbfaf4" />
    <path d="M43 52 24 71" />
    <path d="M22 4q0 20 18 20-18 0-18 19 0-19-18-19Q22 24 22 4Z" fill="white" />
    <path d="M51 7v10M46 12h10" />
  </>,
];
export function MethodArt({ index }: { index: number }) {
  return (
    <svg
      className="method-art"
      aria-hidden="true"
      viewBox="0 0 88 86"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      {scenes[index]}
    </svg>
  );
}
