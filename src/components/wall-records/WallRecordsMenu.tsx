import { WallRecord } from "./WallRecord";

export function WallRecordsMenu() {
  return (
    <div className="wall-records-layer" aria-hidden="true">
      <div className="wall-records">
        <WallRecord variant="midnightGroove" className="wall-record--menu-left-high" />
        <WallRecord variant="velvetStatic" className="wall-record--menu-left-low" />
        <WallRecord variant="copperHaze" className="wall-record--menu-right" />
      </div>
    </div>
  );
}