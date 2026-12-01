import { Heart, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import { cn } from "@/lib/utils";

const ACTION_WIDTH = 96;
/** Drag further than this and the row snaps open. */
const SNAP_AT = 48;
/** Movement under this still counts as a tap. */
const TAP_SLOP = 6;

interface SwipeRowProps {
  children: React.ReactNode;
  loved: boolean;
  onOpen: () => void;
  onLove: () => void;
  onDelete: () => void;
}

/** A card that swipes right to love and left to delete. A tap opens it. */
export function SwipeRow({ children, loved, onOpen, onLove, onDelete }: SwipeRowProps) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; from: number } | null>(null);
  const moved = useRef(false);

  const clamp = (value: number) => Math.max(-ACTION_WIDTH, Math.min(ACTION_WIDTH, value));

  const onPointerDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, from: offset };
    moved.current = false;
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    if (Math.abs(dx) > TAP_SLOP) moved.current = true;
    if (moved.current) setOffset(clamp(start.current.from + dx));
  };
  const onPointerUp = () => {
    start.current = null;
    setDragging(false);
    setOffset((value) => (value > SNAP_AT ? ACTION_WIDTH : value < -SNAP_AT ? -ACTION_WIDTH : 0));
  };

  const onClick = () => {
    if (moved.current) return; // that was a drag, not a tap
    if (offset !== 0) setOffset(0);
    else onOpen();
  };

  const runAndClose = (action: () => void) => () => {
    setOffset(0);
    action();
  };

  return (
    <div className="relative overflow-hidden rounded-xl border bg-card">
      <button
        type="button"
        tabIndex={offset > 0 ? 0 : -1}
        onClick={runAndClose(onLove)}
        className="absolute inset-y-0 left-0 flex w-24 items-center justify-center gap-1 bg-primary text-sm font-semibold text-primary-foreground"
      >
        <Heart className={cn("size-4", loved && "fill-current")} /> {loved ? "Unlove" : "Love"}
      </button>
      <button
        type="button"
        tabIndex={offset < 0 ? 0 : -1}
        onClick={runAndClose(onDelete)}
        className="absolute inset-y-0 right-0 flex w-24 items-center justify-center gap-1 bg-destructive text-sm font-semibold text-white"
      >
        <Trash2 className="size-4" /> Delete
      </button>

      <div
        role="button"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onClick}
        onKeyDown={(e) => e.key === "Enter" && onOpen()}
        style={{ transform: `translateX(${offset}px)`, touchAction: "pan-y" }}
        className={cn("relative cursor-pointer bg-card", !dragging && "transition-transform duration-200")}
      >
        {children}
      </div>
    </div>
  );
}
