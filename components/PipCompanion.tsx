import Image from "next/image";
import { asset } from "@/lib/assets";
import type { Stop } from "./Wayfinder";

// The gloves pivot at the shoulders. The visor and eyes share the head's
// local coordinate system, independent of the feet and their contact shadow.
function Glove() {
  return (
    <svg viewBox="0 0 42 60" fill="url(#pip-pearl)">
      <path
        d="M22 57Q26 46 21 32"
        stroke="url(#pip-lime)"
        strokeWidth="13"
        strokeLinecap="round"
        fill="none"
      />
      <g className="buddy-wrist">
        <path
          d="M12 32C7 29 4 25 2 20C0 15 5 13 9 18L11 20L5 9C3 4 9 2 12 6L17 14L15 6C14 -1 22 -1 23 5L25 14L27 8C29 3 35 5 34 11L33 18C38 11 43 15 40 21L34 30Q24 38 12 32Z"
          stroke="#675f77"
          strokeWidth="1.1"
        />
        <path
          d="M11 20Q21 17 21 26M33 18Q27 21 30 26"
          stroke="#a79cad"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
        <rect
          x="11"
          y="30"
          width="23"
          height="8"
          rx="4"
          fill="url(#pip-silver)"
          stroke="#554963"
        />
      </g>
    </svg>
  );
}

function Shoe() {
  return (
    <svg viewBox="0 0 42 32">
      <path d="M21 0L34 1L32 16H17Z" fill="url(#pip-lime)" />
      <path
        d="M3 21C4 13 12 14 15 11L19 5Q24 3 30 9Q38 6 39 13L40 23L37 26H5Z"
        fill="url(#pip-pearl)"
        stroke="#53495e"
        strokeWidth="1.4"
      />
      <path
        d="M2 21H40V26Q37 31 16 30Q2 30 2 26Z"
        fill="url(#pip-silver)"
        stroke="#53495e"
      />
      <path
        d="M16 11L22 14M13 14L18 17"
        stroke="#736982"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M24 19Q28 11 35 14L34 18L30 20Z"
        fill="#c6ff00"
        stroke="#685978"
      />
    </svg>
  );
}

const poses: Record<Stop, string> = {
  inizio: "hello",
  scelta: "hello",
  lavori: "stride",
  servizi: "point",
  approccio: "stride",
  prezzi: "think",
  faq: "think",
  preventivo: "hello",
};

export function PipCompanion({ section }: { section: Stop }) {
  return (
    <span className="buddy" data-pose={poses[section]} aria-hidden="true">
      <svg width="0" height="0" className="buddy-paint">
        <defs>
          <radialGradient id="pip-pearl" cx="38%" cy="28%" r="74%">
            <stop stopColor="white" />
            <stop offset=".58" stopColor="#f4efed" />
            <stop offset="1" stopColor="#aaa1ba" />
          </radialGradient>
          <linearGradient id="pip-silver" x2="0" y2="1">
            <stop stopColor="#70677c" />
            <stop offset=".25" stopColor="white" />
            <stop offset=".5" stopColor="#dedce7" />
            <stop offset=".7" stopColor="#645971" />
            <stop offset="1" stopColor="#362e44" />
          </linearGradient>
          <linearGradient id="pip-lime">
            <stop stopColor="#e6ff0b" />
            <stop offset="1" stopColor="#8ca100" />
          </linearGradient>
        </defs>
      </svg>
      <span className="buddy-body">
        <span className="buddy-arm near">
          <Glove />
        </span>
        <span className="buddy-arm far">
          <Glove />
        </span>
        <span className="buddy-boot near">
          <Shoe />
        </span>
        <span className="buddy-boot far">
          <Shoe />
        </span>
        <span className="buddy-head">
          <Image
            alt=""
            src={asset("/passo/face.webp")}
            width={480}
            height={480}
            sizes="70px"
            loading="eager"
            fetchPriority="low"
          />
          <svg viewBox="0 0 480 480" className="buddy-visor">
            <path
              fill="#0c0b09"
              d="M149 188 Q238 145 330 188 L338 252 Q327 298 290 290 Q241 237 190 290 Q139 283 149 188Z"
            />
            <g className="buddy-gaze" fill="#e1fe06">
              <ellipse cx="191" cy="228" rx="17" ry="38" />
              <ellipse cx="289" cy="228" rx="17" ry="38" />
            </g>
          </svg>
        </span>
      </span>
      <span className="buddy-hint">Guida</span>
    </span>
  );
}
