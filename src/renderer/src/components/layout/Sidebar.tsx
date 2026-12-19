import { useUiStore, AppView } from '../../app/store/uiStore';

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'description', label: 'Description' },
  { id: 'spec', label: 'Specification' },
  { id: 'program', label: 'Image Program' },
  { id: 'preview', label: 'Preview' },
  { id: 'history', label: 'History' },
  { id: 'ai', label: 'AI' },
  { id: 'settings', label: 'Settings' },
];

export function Sidebar() {
  const { activeView, setActiveView } = useUiStore();

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">PPS</div>
        <div className="brand-text">
          <strong>Pixel Program</strong>
          <span>Studio</span>
        </div>
      </div>
      <nav className="nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeView === item.id ? 'active' : ''}`}
            onClick={() => setActiveView(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}