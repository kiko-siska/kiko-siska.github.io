"use client";
import clsx from "clsx";
import { s } from "./cls";

/**
 * Ticker pipeline drawn as a console-manual block diagram.
 * Adapted from Magic UI "animated-beam": instead of a looping gradient beam measured
 * with getBoundingClientRect, each wire is a fixed patch line whose signal fill is
 * scrubbed by scroll (see useConsoleMotion), and stages light up as the signal reaches them.
 */
export function SignalFlow({ stages, title }: { stages: { tag: string; name: string }[]; title: string }) {
  return (
    <figure className={s.flow} data-flow>
      <figcaption className={s.srOnly}>{title}</figcaption>
      <ol className={s.flowRow}>
        {stages.map((st, i) => (
          <li key={st.tag} className={clsx(s.node, i === stages.length - 1 && s.nodeAir)} data-node>
            <span className={s.nodeTop}>
              <span className={s.nodeTag}>{st.tag}</span>
              <span aria-hidden="true" className={s.nodeLed} />
            </span>
            <span className={s.nodeName}>{st.name}</span>
            {i < stages.length - 1 ? (
              <span aria-hidden="true" className={s.wire}>
                <span className={s.wireSig} data-wire />
                <span className={s.wireArrow} />
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </figure>
  );
}
