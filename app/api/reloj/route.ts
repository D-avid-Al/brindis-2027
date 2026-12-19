import {clockResponse} from "../../../lib/time";

export const dynamic = "force-dynamic";

export function GET() { return clockResponse(Date.now()); }
