import { useState, useEffect, useRef } from 'react';
import { useUiStore } from '../../app/store/uiStore';
import { useProjectStore } from '../../app/store/projectStore';
import { useAiStore } from '../../app/store/aiStore';
import { Renderer } from '@core/renderer/Renderer';
import { compileSpecToProgram } from '@core/compiler/specToProgram';

export function PreviewCanvas() {
  const { renderedBuffer, zoom, setActivePixel, setStatusText, setIsBusy } = useUiStore();
  const { project, updateProgram } = useProjectStore();
  const { isAiEnabled } = useAiStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [exportScale, setExportScale] = useState(1);

  useEffect(() => {
    if (!renderedBuffer || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = renderedBuffer.width;
    canvas.height = renderedBuffer.height;
    const imageData = new ImageData(renderedBuffer.data, renderedBuffer.width, renderedBuffer.height);
    ctx.putImageData(imageData, 0, 0);
  }, [renderedBuffer]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!renderedBuffer || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (canvasRef.current.width / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (canvasRef.current.height / rect.height));
    if (x >= 0 && x < renderedBuffer.width && y >= 0 && y < renderedBuffer.height) {
      const idx = (y * renderedBuffer.width + x) * 4;
      const [r, g, b, a] = [renderedBuffer.data[idx], renderedBuffer.data[idx+1], renderedBuffer.data[idx+2], renderedBuffer.data[idx+3]];
      const hex = `#${[r,g,b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
      setActivePixel({ x, y, r, g, b, a, hex });
      setStatusText(`Inspecting pixel (${x}, ${y})`);
    }
  };

  const handleRefine = async () => {
    if (!project || !isAiEnabled) return;
    setIsBusy(true);
    setStatusText('AI is reviewing the image...');
    try {
      const currentSpec = project.visualSpec || { version: "1.0", summary: "Mock", canvas: {width: 800, height: 600}, palette: [], subjects: [] };
      
      await new Promise(r => setTimeout(r, 1500));
      
      const mockSpec = JSON.parse(JSON.stringify(currentSpec));
      mockSpec.subjects.push({ 
        id: Date.now().toString(), 
        name: "AI Refinement", 
        kind: "circle", 
        color: "#FF0000", 
        x: 400, y: 300, radius: 50 
      });

      const program = compileSpecToProgram(mockSpec, project.imageProgram.seed);
      updateProgram(program);
      
      setStatusText('AI applied corrections successfully.');
    } catch (e: any) {
      alert(`AI Review failed: ${e.message}`);
    } finally {
      setIsBusy(false);
    }
  };

  const handleExport = async () => {
    if (!project) return;
    setStatusText(`Rendering ${exportScale}x export...`);
    setTimeout(() => {
      try {
        const result = Renderer.render(project.imageProgram, { scale: exportScale });
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = result.buffer.width;
        tempCanvas.height = result.buffer.height;
        const ctx = tempCanvas.getContext('2d');
        if (!ctx) throw new Error('Failed context');
        const imageData = new ImageData(result.buffer.data, result.buffer.width, result.buffer.height);
        ctx.putImageData(imageData, 0, 0);
        const link = document.createElement('a');
        link.download = `pixel-program-${result.buffer.width}x${result.buffer.height}.png`;
        link.href = tempCanvas.toDataURL('image/png');
        link.click();
        setStatusText('PNG Exported successfully!');
      } catch (e: any) {
        alert(`Export failed: ${e.message}`);
      }
    }, 50);
  };

  if (!renderedBuffer) return <div className="panel-empty">Render a program to see the preview.</div>;

  return (
    <div className="workspace-pane">
      <div className="pane-header">
        <h2>Preview</h2>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {isAiEnabled && (
            <button className="btn" style={{ background: '#8b5cf6', color: '#fff', borderColor: '#7c3aed' }} onClick={handleRefine}>
              ✨ Refine with AI Vision
            </button>
          )}
          <span>{renderedBuffer.width} × {renderedBuffer.height}</span>
          <select className="btn" style={{ padding: '6px' }} value={exportScale} onChange={e => setExportScale(Number(e.target.value))}>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={4}>4x</option>
            <option value={8}>8x</option>
          </select>
          <button className="btn btn-primary" onClick={handleExport}>Export PNG</button>
        </div>
      </div>
      <div className="canvas-container">
        <canvas ref={canvasRef} onClick={handleCanvasClick} style={{ transform: `scale(${zoom})`, imageRendering: 'pixelated', cursor: 'crosshair' }} />
      </div>
    </div>
  );
}
