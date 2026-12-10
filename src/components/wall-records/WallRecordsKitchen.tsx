import { NoSlicesNeonSign } from "./NoSlicesNeonSign";
import { WallRecord } from "./WallRecord";

export function WallRecordsKitchen() {
  return (
    <div className="wall-records-layer" aria-hidden="true">
      <div className="wall-records">
        <WallRecord variant="basementWax" className="wall-record--kitchen-left" />
        <WallRecord variant="sunroomPsych" className="wall-record--kitchen-right-high" />
        <WallRecord variant="lowlightSession" className="wall-record--kitchen-right-low" />
      </div>
      <div className="wall-record wall-no-slices-sign wall-record--kitchen-neon">
        <div className="wall-no-slices-wire" />
        <NoSlicesNeonSign />
      </div>
    </div>
  );
}