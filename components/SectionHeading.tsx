import { Spark } from "./Pip";
export function SectionHeading({
  eyebrow,
  children,
  id,
}: {
  eyebrow: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="section-heading">
      <p className="eyebrow"><Spark />{eyebrow}</p>
      <h2 id={id}>{children}</h2>
    </div>
  );
}

export function Steps() {
  return <svg className="steps" viewBox="0 0 24 20" aria-hidden="true">
    {[0,1,2].map(i => <path key={i} d={`M${i*7} 19v-5h7v5z`} transform={`translate(0 ${-5*i})`} fill="currentColor"/>)}
  </svg>
}
