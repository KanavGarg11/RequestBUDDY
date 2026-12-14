// shared button component so padding/colors stay uniform across the app
function Button(props) {
  const variant = props.variant || 'secondary';
  const size = props.size || 'sm';
  const extraClass = props.className || '';

  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 rounded-md select-none cursor-pointer';

  // variant style lookup table (burnt orange primary brand button matching RequestBUDDY logo)
  const variants = {
    primary:
      'bg-orange-600 text-white hover:bg-orange-700 active:bg-orange-800 shadow-sm shadow-orange-500/20',
    secondary:
      'bg-elevated text-ink hover:opacity-90',
    outline:
      'border border-line text-ink bg-surface hover:bg-panel',
    ghost:
      'text-muted hover:bg-elevated/70 hover:text-ink',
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
