import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSyncStore } from "../../sync/useSyncStore";
import { splitPlate } from "../utils";

interface PlatePreviewProps {
  plateNumber?: string;
  plateImage?: "plate0.png" | "plate1.png";
  className?: string;
  /** Makes the plate a button that copies the plate number to the clipboard. */
  copyable?: boolean;
}

export function PlatePreview({
  plateNumber = "",
  plateImage = "plate0.png",
  className,
  copyable = false,
}: PlatePreviewProps) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const { left, right } = splitPlate(plateNumber);
  const pushToast = useSyncStore((state) => state.pushToast);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  async function copyPlate() {
    const text = plateNumber.trim();
    if (!text) return;
    try {
      await writeClipboard(text);
      setCopied(true);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 1600);
      pushToast({ tone: "success", message: `Copied license plate ${text}` });
    } catch {
      pushToast({ tone: "error", message: "Couldn’t copy. Your browser blocked clipboard access." });
    }
  }

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const resizeObserver = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width || 500;
      setScale(width / 500);
    });

    resizeObserver.observe(shell);
    return () => resizeObserver.disconnect();
  }, []);

  const plate = (
    <div
      className={["plate-shell", className].filter(Boolean).join(" ")}
      ref={shellRef}
      style={{ height: `${235 * scale}px` }}
    >
      <div className="plate-canvas" style={{ transform: `scale(${scale})` }}>
        <div
          className="plate-surface"
          style={{ backgroundImage: `url(assets/${plateImage})` }}
        >
          <div className="plate-number-container">
            <div className="plate-number">
              {left.split("").map((char, index) => (
                <span className="plate-char" key={index}>
                  {char}
                </span>
              ))}
            </div>
            <div className="plate-icon-gap" />
            <div className="plate-number">
              {right.split("").map((char, index) => (
                <span className="plate-char" key={index}>
                  {char}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!copyable || !plateNumber.trim()) return plate;

  return (
    <button
      aria-label={`Copy license plate ${plateNumber.trim()}`}
      className={`plate-copy${copied ? " is-copied" : ""}`}
      onClick={() => void copyPlate()}
      title="Press to copy"
      type="button"
    >
      {plate}
      <span aria-hidden className="plate-copy-badge">
        {copied ? <Check size={14} strokeWidth={2.25} /> : <Copy size={14} strokeWidth={1.75} />}
        {copied ? "Copied!" : "Copy"}
      </span>
    </button>
  );
}

async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the legacy path (e.g. clipboard permission denied).
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("copy failed");
}
