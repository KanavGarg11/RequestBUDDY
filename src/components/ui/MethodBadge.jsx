// color mapping for each HTTP method pill
const METHOD_STYLES = {
  GET: 'text-emerald-700 bg-emerald-100/80 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-300/40 dark:border-emerald-800/50',
  POST: 'text-amber-700 bg-amber-100/80 dark:bg-amber-950/60 dark:text-amber-400 border-amber-300/40 dark:border-amber-800/50',
  PUT: 'text-blue-700 bg-blue-100/80 dark:bg-blue-950/60 dark:text-blue-400 border-blue-300/40 dark:border-blue-800/50',
  PATCH: 'text-violet-700 bg-violet-100/80 dark:bg-violet-950/60 dark:text-violet-400 border-violet-300/40 dark:border-violet-800/50',
  DELETE: 'text-rose-700 bg-rose-100/80 dark:bg-rose-950/60 dark:text-rose-400 border-rose-300/40 dark:border-rose-800/50',
};

const METHOD_SIZES = {
  xs: 'px-1 py-0.5 text-[10px] tracking-wider',
  sm: 'px-1.5 py-0.5 text-xs tracking-wider',
  md: 'px-2 py-1 text-xs tracking-wider',
};

// renders color-coded badge like GET / POST / DELETE
function MethodBadge(props) {
  const size = props.size || 'sm';
  const colorClass = METHOD_STYLES[props.method] || METHOD_STYLES.GET;
  const sizeClass = METHOD_SIZES[size] || METHOD_SIZES.sm;
  const extraClass = props.className || '';

  return (
    <span
      className={`font-mono border rounded uppercase inline-flex items-center justify-center font-bold ${colorClass} ${sizeClass} ${extraClass}`}
    >
      {props.method}
    </span>
  );
}

export default MethodBadge;
