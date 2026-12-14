import { useState } from 'react';
import {
  Sun,
  Moon,
  Monitor,
  HelpCircle,
  ShieldAlert,
  Settings,
  Menu,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

// top header bar: logo, current request name, theme switcher, settings, and shortcuts help
function Topbar(props) {
  const activeRequestName = props.activeRequestName || 'Untitled Request';
  const isModified = props.isModified || false;

  const { theme, setTheme } = useTheme();
  const [showHelpModal, setShowHelpModal] = useState(false);

  // cycle dark -> light -> system -> dark on each click
  const toggleTheme = () => {
    if (theme === 'dark') setTheme('light');
    else if (theme === 'light') setTheme('system');
    else setTheme('dark');
  };

  return (
    <header className="h-12 border-b border-line bg-surface/90 backdrop-blur-md px-4 flex items-center justify-between z-20 shrink-0">
      <div className="flex items-center gap-3">
        {/* hamburger menu button only shows on mobile (< 768px) to open sidebar drawer */}
        <Button
          variant="ghost"
          size="icon"
          onClick={props.onToggleSidebar}
          className="md:hidden"
          title="Toggle workspace sidebar"
          aria-label="Toggle workspace sidebar"
        >
          <Menu className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-2">
          <img
            src="/logo.png"
            alt="RequestBUDDY logo"
            className="w-7 h-7 rounded-lg object-cover shadow-sm"
          />
          <span className="font-semibold text-sm tracking-tight text-ink hidden sm:inline">
            Request<span className="text-orange-500">BUDDY</span>
          </span>
        </div>

        <div className="h-4 w-px bg-line hidden sm:block" />

        {/* active request title + orange dot when there are unsaved edits */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted hidden md:inline">Request:</span>
          <span className="font-medium text-ink max-w-[200px] sm:max-w-xs truncate">
            {activeRequestName}
          </span>
          {isModified && (
            <span
              className="w-2 h-2 rounded-full bg-orange-500"
              title="Unsaved changes"
            />
          )}
        </div>
      </div>

      {/* small badge reminding users requests run straight from browser */}
      <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-panel text-[11px] text-muted border border-line">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span>Browser Runtime (CORS Enforced)</span>
      </div>

      {/* right side toolbar buttons */}
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setShowHelpModal(true)}
          title="Keyboard shortcuts & CORS guidelines"
        >
          <HelpCircle className="w-4 h-4" />
          <span className="hidden sm:inline text-xs ml-1">Help</span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={props.onOpenSettings}
          title="Workspace settings"
          aria-label="Open workspace settings"
        >
          <Settings className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          title={`Theme: ${theme}`}
          aria-label={`Switch theme (current: ${theme})`}
        >
          {theme === 'dark' && <Moon className="w-4 h-4" />}
          {theme === 'light' && <Sun className="w-4 h-4" />}
          {theme === 'system' && <Monitor className="w-4 h-4" />}
        </Button>
      </div>

      {/* shortcuts & CORS info popup */}
      <Modal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        title="RequestBUDDY Guide & Shortcuts"
        description="Keyboard shortcuts and browser networking principles"
      >
        <div className="space-y-4 text-xs text-muted">
          <div>
            <h4 className="font-semibold text-ink mb-2">
              Keyboard Shortcuts
            </h4>
            <div className="space-y-1.5 bg-panel p-2.5 rounded-lg border border-line">
              <div className="flex justify-between items-center">
                <span>Send active request</span>
                <kbd className="px-1.5 py-0.5 bg-surface border border-line rounded text-[10px] font-mono text-ink shadow-xs">
                  Ctrl / ⌘ + Enter
                </kbd>
              </div>
              <div className="flex justify-between items-center">
                <span>Save to collection</span>
                <kbd className="px-1.5 py-0.5 bg-surface border border-line rounded text-[10px] font-mono text-ink shadow-xs">
                  Ctrl / ⌘ + S
                </kbd>
              </div>
              <div className="flex justify-between items-center">
                <span>Toggle sidebar</span>
                <kbd className="px-1.5 py-0.5 bg-surface border border-line rounded text-[10px] font-mono text-ink shadow-xs">
                  Ctrl / ⌘ + B
                </kbd>
              </div>
              <div className="flex justify-between items-center">
                <span>Search collections / history</span>
                <kbd className="px-1.5 py-0.5 bg-surface border border-line rounded text-[10px] font-mono text-ink shadow-xs">
                  Ctrl / ⌘ + K
                </kbd>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-line">
            <div className="flex items-start gap-2 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-lg border border-amber-200 dark:border-amber-900/50">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold mb-1">Browser CORS Constraints</p>
                <p className="text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-300/80">
                  Because RequestBUDDY executes requests directly from your browser, target APIs
                  must allow Cross-Origin Resource Sharing (CORS). Standard public testing APIs
                  like JSONPlaceholder or your local servers with CORS enabled work seamlessly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </header>
  );
}

export default Topbar;
