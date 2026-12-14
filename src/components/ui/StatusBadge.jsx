// renders HTTP status pill colored by range (2xx green, 3xx cyan, 4xx amber, 5xx red)
function StatusBadge(props) {
  if (props.status === null || props.status === undefined) {
    return null;
  }

  let color = 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
  if (props.status >= 200 && props.status < 300) {
    color = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-500/20';
  } else if (props.status >= 300 && props.status < 400) {
    color = 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border border-cyan-500/20';
  } else if (props.status >= 400 && props.status < 500) {
    color = 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-500/20';
  } else if (props.status >= 500) {
    color = 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-500/20';
  }

  const extraClass = props.className || '';

  return (
    <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold tracking-wide ${color} ${extraClass}`}>
      {props.status}
    </span>
  );
}

export default StatusBadge;
