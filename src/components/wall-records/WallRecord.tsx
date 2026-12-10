import { SLEEVE_VARIANTS, type SleeveVariant } from "./record-sleeve-art";
import "./wall-records.css";

export function WallRecord({
  variant,
  className,
}: {
  variant: SleeveVariant;
  className: string;
}) {
  const Art = SLEEVE_VARIANTS[variant];
  return (
    <div className={`wall-record ${className}`.trim()} aria-hidden="true">
      <div className="wall-record-clip" />
      <div className="wall-record-sleeve">
        <Art />
      </div>
    </div>
  );
}