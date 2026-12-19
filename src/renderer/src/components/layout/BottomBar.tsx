import { useUiStore } from '../../app/store/uiStore';

export function BottomBar() {
  const { statusText, isBusy } = useUiStore();

  return (
    <footer className="bottom-bar">
      <div className="status-indicator">
        {isBusy ? <span className="spinner" /> : <span className="status-dot" />}
        {statusText}
      </div>
    </footer>
  );
}