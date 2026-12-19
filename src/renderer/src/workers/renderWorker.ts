import { Renderer } from '@core/renderer/Renderer';

self.onmessage = (e) => {
  const { program, requestId } = e.data;
  try {
    const result = Renderer.render(program);
    // Transfer the buffer back to the main thread
    self.postMessage({ 
      requestId, 
      success: true, 
      buffer: result.buffer,
      durationMs: result.durationMs 
    }, [result.buffer.data.buffer]);
  } catch (err: any) {
    self.postMessage({ requestId, success: false, error: err.message });
  }
};
