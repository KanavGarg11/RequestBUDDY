// shared button component so padding/colors stay uniform across the app
function Button(props) {
  const variant = props.variant || 'secondary';
  const size = props.size || 'sm';
  const extraClass = props.className || '';

  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-md select-none cursor-pointer';

  // variant style lookup table
  const variants = {
    primary:
      'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800 shadow-sm shadow-indigo-500/20',
    secondary:
      'bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 active:bg-slate-300 dark:active:bg-slate-600',
    outline:
      'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
    ghost:
      'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100',
    danger:
      'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm shadow-rose-500/20',
  };

  // size presets (icon / icon-sm are square for toolbar icon buttons)
  const sizes = {
    xs: 'h-7 px-2 text-xs gap-1',
    sm: 'h-8 px-3 text-xs gap-1.5',
    md: 'h-9 px-4 text-sm gap-2',
    lg: 'h-10 px-5 text-base gap-2',
    icon: 'h-7 w-7 p-0',
    'icon-sm': 'h-6 w-6 p-0',
  };

  return (
    <button
      // default to type="button" so buttons inside <form> dont accidentally submit it
      type={props.type || 'button'}
      onClick={props.onClick}
      title={props.title}
      aria-label={props['aria-label']}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${extraClass}`}
    >
      {props.children}
    </button>
  );
}

export default Button;
