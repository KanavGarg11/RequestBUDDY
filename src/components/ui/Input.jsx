// basic styled input field; supports optional leading icon spacing and red error state
function Input(props) {
  const size = props.size || 'md';
  const sizeClasses = size === 'sm' ? 'h-7' : 'h-8';
  // leave room on the left when a search icon sits inside the input box
  const paddingClasses = props.hasLeadingIcon ? 'pl-8 pr-2.5 py-1' : 'px-2.5 py-1';
  const borderClasses = props.error
    ? 'border-rose-500 focus-visible:ring-rose-500 focus-visible:border-rose-500'
    : 'border-slate-300 dark:border-slate-700 focus-visible:ring-indigo-500 focus-visible:border-indigo-500';
  const extraClass = props.className || '';

  return (
    <input
      // pass inputRef directly as a normal prop so shortcuts can focus it without forwardRef
      ref={props.inputRef}
      id={props.id}
      type={props.type || 'text'}
      value={props.value}
      onChange={props.onChange}
      placeholder={props.placeholder}
      className={`flex w-full rounded-md border text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 transition-colors font-mono bg-white dark:bg-slate-900/80 ${sizeClasses} ${paddingClasses} ${borderClasses} ${extraClass}`}
    />
  );
}

export default Input;
