export default function ProjectVisual({ id }) {
  if (id === 'sentinel') return (
    <div className="visual visual-sentinel" aria-hidden="true">
      <div className="sentinel-grid" /><div className="radar-sweep" />
      <div className="radar-ring radar-one" /><div className="radar-ring radar-two" /><div className="radar-ring radar-three" />
      <div className="radar-core"><span className="sentinel-orb" /><i /></div>
    </div>
  );
  if (id === 'minic') return (
    <div className="visual visual-minic" aria-hidden="true">
      <div className="minic-grid" /><div className="minic-assembly"><i /><i /><i /><i /></div>
    </div>
  );
  if (id === 'brief') return (
    <div className="visual visual-brief" aria-hidden="true">
      <div className="brief-document brief-document-back" />
      <div className="brief-document brief-document-front"><div className="brief-document-top"><i /><i /><i /></div><div className="brief-document-title"><span /><span /></div><div className="brief-document-highlight" /><div className="brief-document-lines"><span /><span /><span /></div><div className="brief-document-checks"><i /><i /><i /></div></div>
    </div>
  );
  if (id === 'neural') {
    const layers = [[95, 165, 235, 305], [75, 145, 215, 285, 355], [120, 210, 300], [170, 250]];
    const x = [80, 225, 380, 520];
    return (
      <div className="visual visual-neural" aria-hidden="true">
        <div className="neural-grid" />
        <svg className="neural-network" viewBox="0 0 600 430" fill="none" preserveAspectRatio="xMidYMid meet">
          {layers.slice(0, -1).flatMap((layer, layerIndex) => layer.flatMap((y1, sourceIndex) => layers[layerIndex + 1].map((y2, targetIndex) => <path key={`${layerIndex}-${sourceIndex}-${targetIndex}`} d={`M${x[layerIndex]} ${y1} L${x[layerIndex + 1]} ${y2}`} />)))}
          {layers.flatMap((layer, layerIndex) => layer.map((cy, index) => <g key={`${layerIndex}-${index}`}><circle className="neural-node-glow" cx={x[layerIndex]} cy={cy} r={layerIndex === 2 ? 15 : 11} /><circle className="neural-node" cx={x[layerIndex]} cy={cy} r={layerIndex === 2 ? 8 : 6} /></g>))}
        </svg>
        <div className="neural-signal neural-signal-one" /><div className="neural-signal neural-signal-two" />
      </div>
    );
  }
  return null;
}
