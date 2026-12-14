// reusable underline tab strip used by both RequestComposer and ResponseViewer
function Tabs(props) {
  const extraClass = props.className || '';

  return (
    <div className={`flex items-center space-x-1 border-b border-slate-200 dark:border-slate-800 ${extraClass}`}>
      {props.tabs.map((tab) => {
        const isActive = props.activeTab === tab.id;
        const tabClass = isActive
          ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 font-semibold'
          : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700';
        const badgeClass = isActive
          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400';

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => props.onChange(tab.id)}
            className={`px-3 py-1.5 text-xs font-medium border-b-2 -mb-px transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-t cursor-pointer ${tabClass}`}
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
