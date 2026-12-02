import { BaseBoxShapeUtil, HTMLContainer, Rectangle2d, T, type RecordProps, type TLShape } from "tldraw";
import CanvasCard from "./CanvasCard";

// Tell tldraw about our own shape type, "capture", and what it stores
declare module "tldraw" {
  export interface TLGlobalShapePropsMap {
    capture: { w: number; h: number; captureId: string };
  }
}

export type CaptureShape = TLShape<"capture">;

/** A capture from the library, drawn as a card on the board. tldraw handles moving, resizing and arrows. */
export class CaptureShapeUtil extends BaseBoxShapeUtil<CaptureShape> {
  static override type = "capture" as const;
  static override props: RecordProps<CaptureShape> = { w: T.number, h: T.number, captureId: T.string };

  getDefaultProps(): CaptureShape["props"] {
    return { w: 240, h: 280, captureId: "" };
  }

  component(shape: CaptureShape) {
    return (
      <HTMLContainer>
        <CanvasCard captureId={shape.props.captureId} />
      </HTMLContainer>
    );
  }

  getIndicatorPath(shape: CaptureShape) {
    const path = new Path2D();
    path.roundRect(0, 0, shape.props.w, shape.props.h, 14);
    return path;
  }

  // A solid card: clicking anywhere inside it counts as clicking the card, not the empty canvas behind it
  getGeometry(shape: CaptureShape) {
    return new Rectangle2d({ width: shape.props.w, height: shape.props.h, isFilled: true });
  }

  // Claim double-clicks (the board page opens the detail panel for them).
  // Without this, tldraw would start a new text box on top of the card.
  override onDoubleClick(shape: CaptureShape) {
    return { id: shape.id, type: shape.type };
  }
}