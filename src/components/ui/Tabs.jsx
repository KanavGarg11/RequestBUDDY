// reusable underline tab strip used by both RequestComposer and ResponseViewer
function Tabs(props) {
  const extraClass = props.className || '';

  return (
    <div className={`flex items-center space-x-1 border-b border-line ${extraClass}`}>
      {props.tabs.map((tab) => {
        const isActive = props.activeTab === tab.id;
        const tabClass = isActive
          ? 'border-orange-500 text-orange-600 dark:text-orange-400 font-semibold'
          : 'border-transparent text-muted hover:text-ink hover:border-line';
        const badgeClass = isActive
          ? 'bg-orange-500/15 text-orange-700 dark:text-orange-300'
          : 'bg-elevated text-muted';

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => props.onChange(tab.id)}
            className={`px-3 py-1.5 text-xs font-medium border-b-2 -mb-px transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-t cursor-pointer ${tabClass}`}
          >
            {tab.label}
            {/* only show count pill if count is a positive number */}
            {typeof tab.count === 'number' && tab.count > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${badgeClass}`}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
