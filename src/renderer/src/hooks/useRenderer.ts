import { useEffect, useRef } from 'react';
import { useProjectStore } from '../app/store/projectStore';
import { useUiStore } from '../app/store/uiStore';

export function useRenderer() {
  const { project } = useProjectStore();
  const { setRenderedBuffer, setIsBusy, setStatusText } = useUiStore();
  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    // Initialize worker
    workerRef.current = new Worker(new URL('../workers/renderWorker.ts', import.meta.url), {
      type: 'module'
    });

    workerRef.current.onmessage = (e) => {
      const { requestId, success, buffer, error, durationMs } = e.data;
      // Ignore outdated renders
      if (requestId !== requestIdRef.current) return;

      setIsBusy(false);
      if (success && buffer) {
        setRenderedBuffer(buffer);
        setStatusText(`Rendered in ${durationMs.toFixed(1)}ms (Worker)`);
      } else {
        setStatusText(`Render error: ${error}`);
        setRenderedBuffer(null);
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, [setRenderedBuffer, setIsBusy, setStatusText]);

  useEffect(() => {
    if (!project || !workerRef.current) {
      setRenderedBuffer(null);
      return;
    }

    setIsBusy(true);
    setStatusText('Rendering...');
    
    // Increment request ID to cancel older renders if user types fast
    requestIdRef.current += 1;
    const currentId = requestIdRef.current;

    workerRef.current.postMessage({
      program: project.imageProgram,
      requestId: currentId
    });

  }, [project?.imageProgram, setRenderedBuffer, setIsBusy, setStatusText]);
}
