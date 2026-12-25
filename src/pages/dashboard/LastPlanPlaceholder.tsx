/** Spans the full width by undoing the padding of the dashboard layout. */
export const FRAME = "-mx-10 -mt-10 border-b border-slate-800 lg:h-[26rem]";

/** Holds the space, so the project list does not jump once the plan loads. */
export default function LastPlanPlaceholder() {
  return <div className={FRAME} />;
}
