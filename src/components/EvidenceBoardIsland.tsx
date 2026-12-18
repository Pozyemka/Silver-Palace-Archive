import React, { useState, useRef, useEffect } from 'react';
import { RotateCcw, BookOpen, Compass, Link2 } from 'lucide-react';
import type { EvidenceBoardFile } from '../schemas/contentSchemas';
import { SpoilerRedactedBlock } from './SpoilerRedactedBlock';
import { trackActivity } from '../lib/activityTracker';

interface Props {
  board: EvidenceBoardFile;
}

function buildInitialCoords(nodes: EvidenceBoardFile['nodes']) {
  const usesPixelCoords = nodes.some((n) => n.x > 100 || n.y > 100);
  return Object.fromEntries(
    nodes.map((n) => {
      if (!usesPixelCoords) {
        return [
          n.id,
          {
            x: Math.max(13, Math.min(87, n.x)),
            y: Math.max(14, Math.min(86, n.y)),
          },
        ];
      }
      const xPct = Math.max(13, Math.min(87, ((n.x + 112) / 1060) * 100));
      const yPct = Math.max(14, Math.min(86, ((n.y + 78) / 660) * 100));
      return [n.id, { x: xPct, y: yPct }];
    })
  );
}

export function EvidenceBoardIsland({ board }: Props) {
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(() =>
    buildInitialCoords(board.nodes)
  );
  const [selectedId, setSelectedId] = useState<string>(board.nodes[0]?.id || '');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [inView, setInView] = useState(true);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setPositions(buildInitialCoords(board.nodes));
    setSelectedId(board.nodes[0]?.id || '');
  }, [board.caseId]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handlePointerDown = (e: React.PointerEvent, nodeId: string) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const pos = positions[nodeId];
    dragOffset.current = {
      x: ((e.clientX - rect.left) / rect.width) * 100 - pos.x,
      y: ((e.clientY - rect.top) / rect.height) * 100 - pos.y,
    };
    setDraggingId(nodeId);
    setSelectedId(nodeId);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingId) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const nx = Math.max(9, Math.min(91, ((e.clientX - rect.left) / rect.width) * 100 - dragOffset.current.x));
    const ny = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100 - dragOffset.current.y));
    setPositions((prev) => ({ ...prev, [draggingId]: { x: nx, y: ny } }));
  };

  const handlePointerUp = () => setDraggingId(null);

  const handleReset = () => {
    setPositions(buildInitialCoords(board.nodes));
  };

  const selectedNode = board.nodes.find((n) => n.id === selectedId) || board.nodes[0];
  const activeEdges = board.edges.filter((e) => e.from === selectedId || e.to === selectedId);
  const connectedNodeIds = new Set<string>([
    selectedId,
    ...activeEdges.flatMap((e) => [e.from, e.to]),
  ]);

  return (
    <section className="board-section" id="evidence-board" aria-label={board.title}>
      <div className="board-header">
        <div>
          <span className="board-kicker">
            EVIDENCE BOARD // CASE {board.caseId.toUpperCase()} · v{board.releaseVersion}
          </span>
          <h2 className="board-title">{board.title}</h2>
          <p className="board-sub">{board.subtitle}</p>
        </div>

        <button type="button" className="brass-pill-btn desktop-board-only" onClick={handleReset}>
          <RotateCcw size={13} />
          <span>Xếp Lại Bảng</span>
        </button>
      </div>

      {/* DESKTOP INTERACTIVE DRAGGABLE CRIMSON-THREAD BOARD (>= 900px) */}
      <div
        ref={stageRef}
        className={`board-stage desktop-board-only ${inView ? 'in-view' : ''}`}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <svg className="board-threads-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {board.edges.map((edge, idx) => {
            const a = positions[edge.from];
            const b = positions[edge.to];
            if (!a || !b) return null;
            const active = selectedId === edge.from || selectedId === edge.to;
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2 + 4.2;
            return (
              <g key={edge.id}>
                <path
                  d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                  className={`board-thread thread-draw ${active ? 'active' : 'dimmed'}`}
                  style={{ animationDelay: `${idx * 0.08}s` }}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                />
              </g>
            );
          })}
        </svg>

        {board.nodes.map((node) => {
          const pos = positions[node.id] || { x: 50, y: 50 };
          const active = selectedId === node.id;
          const isRelated = connectedNodeIds.has(node.id);
          return (
            <div
              key={node.id}
              className={`board-card accent-${node.accent} ${active ? 'active' : isRelated ? 'related' : 'dimmed'}`}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              onPointerDown={(e) => handlePointerDown(e, node.id)}
              onClick={() => {
                setSelectedId(node.id);
                trackActivity('board_inspect', node.id);
              }}
            >
              <span className="board-pin" aria-hidden="true" />
              <SpoilerRedactedBlock releaseVersion={node.releaseVersion} label={node.title}>
                <div className="board-card-head">
                  <span className="board-card-code">{node.code}</span>
                  <span className="board-card-tag">{node.tag}</span>
                </div>
                <h3 className="board-card-title">{node.title}</h3>
                <p className="board-card-sub">{node.subtitle}</p>
                <p className="board-card-excerpt">{node.excerpt}</p>
                <div className="board-card-links">
                  {node.chapterSlug && (
                    <a
                      href={`/story/${board.releaseVersion}/${node.chapterSlug}`}
                      className="board-mini-link"
                      style={{ textDecoration: 'none' }}
                    >
                      <BookOpen size={11} />
                      <span>Đọc chương</span>
                    </a>
                  )}
                  <a href="/codex" className="board-mini-link" style={{ textDecoration: 'none' }}>
                    <Compass size={11} />
                    <span>Bách Khoa</span>
                  </a>
                </div>
              </SpoilerRedactedBlock>
            </div>
          );
        })}
      </div>

      {/* SELECTED EVIDENCE INSPECTOR BAR (Desktop) */}
      {selectedNode && (
        <div className="board-inspector-bar desktop-board-only" aria-live="polite">
          <div className="board-inspector-lead">
            <span className="board-inspector-code">{selectedNode.code} · {selectedNode.tag}</span>
            <h3 className="board-inspector-title">{selectedNode.title}</h3>
            <p className="board-inspector-sub">{selectedNode.subtitle}</p>
          </div>
          <div className="board-inspector-links">
            <span className="board-inspector-kicker">
              MỐI NỐI CHỈ ĐỎ ({activeEdges.length}) · KÉO THẢ THẺ BẤT KỲ ĐỂ SẮP XẾP
            </span>
            <div className="board-inspector-pills">
              {activeEdges.map((edge) => {
                const otherId = edge.from === selectedNode.id ? edge.to : edge.from;
                const otherNode = board.nodes.find((n) => n.id === otherId);
                return (
                  <button
                    key={edge.id}
                    type="button"
                    className="board-edge-jump"
                    onClick={() => setSelectedId(otherId)}
                  >
                    <Link2 size={11} />
                    <strong>{otherNode?.title || otherId}:</strong>
                    <span>{edge.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ADAPTIVE MOBILE VERTICAL CONNECTED CARDS LIST (< 900px) */}
      <div className="mobile-board-list" aria-label="Danh sách thẻ chứng cứ cho di động">
        {board.nodes.map((node, idx) => {
          const relatedEdges = board.edges.filter((e) => e.from === node.id || e.to === node.id);
          return (
            <React.Fragment key={node.id}>
              <article className={`mobile-board-card accent-${node.accent}`}>
                <SpoilerRedactedBlock releaseVersion={node.releaseVersion} label={node.title}>
                  <div className="board-card-head">
                    <span className="board-card-code">{node.code}</span>
                    <span className="board-card-tag">{node.tag}</span>
                  </div>
                  <h3 className="board-card-title">{node.title}</h3>
                  <p className="board-card-sub">{node.subtitle}</p>
                  <p className="board-card-excerpt">{node.excerpt}</p>
                  {relatedEdges.length > 0 && (
                    <div className="mobile-board-links-meta">
                      {relatedEdges.map((edge) => (
                        <span key={edge.id} className="mobile-edge-pill">
                          <Link2 size={10} /> {edge.label}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="board-card-links">
                    {node.chapterSlug && (
                      <a href={`/story/${board.releaseVersion}/${node.chapterSlug}`} className="board-mini-link" style={{ textDecoration: 'none' }}>
                        <BookOpen size={11} />
                        <span>Đọc chương</span>
                      </a>
                    )}
                    <a href="/codex" className="board-mini-link" style={{ textDecoration: 'none' }}>
                      <Compass size={11} />
                      <span>Tra cứu Bách Khoa</span>
                    </a>
                  </div>
                </SpoilerRedactedBlock>
              </article>
              {idx < board.nodes.length - 1 && <div className="mobile-board-thread" aria-hidden="true" />}
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
}
