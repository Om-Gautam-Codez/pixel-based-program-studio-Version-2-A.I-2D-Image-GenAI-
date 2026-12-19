import { useUiStore } from '../../app/store/uiStore';

export function PixelInspector() {
  const { activePixel } = useUiStore();

  if (!activePixel) {
    return (
      <div className="panel-empty">
        Click a pixel on the Preview canvas to inspect it.
      </div>
    );
  }

  return (
    <div className="inspector-content">
      <div className="inspector-group">
        <label>Position</label>
        <div className="inspector-row">
          <span>X:</span> <strong>{activePixel.x}</strong>
          <span>Y:</span> <strong>{activePixel.y}</strong>
        </div>
      </div>
      
      <div className="inspector-group">
        <label>RGBA</label>
        <div className="inspector-row">
          <span>R:</span> <strong>{activePixel.r}</strong>
          <span>G:</span> <strong>{activePixel.g}</strong>
        </div>
        <div className="inspector-row">
          <span>B:</span> <strong>{activePixel.b}</strong>
          <span>A:</span> <strong>{activePixel.a}</strong>
        </div>
      </div>

      <div className="inspector-group">
        <label>Hex Color</label>
        <div className="color-swatch" style={{ backgroundColor: activePixel.hex }}>
          {activePixel.hex}
        </div>
      </div>
    </div>
  );
}
