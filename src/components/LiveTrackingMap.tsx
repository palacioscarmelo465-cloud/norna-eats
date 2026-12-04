import {Navigation} from 'lucide-react';
import {haversineDistanceMiles} from '../data/restaurants';
import {CourierProfile, LatLngLiteral, OrderStatus} from '../types/delivery';

interface LiveTrackingMapProps {
  orderId: string;
  restaurantName: string;
  restaurantCoords: LatLngLiteral;
  dropoffAddress: string;
  dropoffCoords: LatLngLiteral;
  courier: CourierProfile;
  courierPosition: LatLngLiteral;
  routePath: LatLngLiteral[];
  onRoutePathResolved: (path: LatLngLiteral[]) => void;
  status: OrderStatus;
  distanceMiles: number;
  etaMinutes: number;
  isNearby: boolean;
  quotaExceeded: boolean;
}

function MapOverlayHud({
  isNearby,
  status,
  distanceMiles,
  etaMinutes,
  courierName,
}: {
  isNearby: boolean;
  status: OrderStatus;
  distanceMiles: number;
  etaMinutes: number;
  courierName: string;
}) {
  const feetAway = Math.round(distanceMiles * 5280);
  const distanceLabel =
    distanceMiles < 0.2
      ? `${Math.max(50, feetAway)} ft away`
      : `${distanceMiles.toFixed(2)} mi away`;

  return (
    <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm bg-white/95 backdrop-blur-sm border border-zinc-200 rounded-xl p-3.5 shadow-md">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              isNearby || status === 'delivered'
                ? 'bg-red-600 text-white'
                : 'bg-red-50 text-red-600'
            }`}
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-zinc-900 truncate">
              {status === 'delivered'
                ? 'Delivered at your door'
                : isNearby
                  ? `${courierName} is near you`
                  : `${courierName} is on the way`}
            </p>
            <p className="text-[11px] text-zinc-500 tabular-nums mt-0.5">
              {status === 'delivered'
                ? 'Order complete'
                : `${distanceLabel} · ETA ${Math.max(1, Math.round(etaMinutes))} min`}
            </p>
          </div>
        </div>

        {status !== 'delivered' && (
          <div className="text-right shrink-0">
            <span className="block text-sm font-mono font-semibold text-red-600 tabular-nums">
              {Math.max(1, Math.round(etaMinutes))}m
            </span>
            <span className="block text-[10px] text-zinc-400 uppercase tracking-wide">
              ETA
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function FallbackRouteCanvas(props: LiveTrackingMapProps) {
  const pts = props.routePath.length >= 2 ? props.routePath : [props.restaurantCoords, props.dropoffCoords];
  const lats = pts.map((p) => p.lat);
  const lngs = pts.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(0.004, maxLat - minLat);
  const lngSpan = Math.max(0.004, maxLng - minLng);

  const project = (pt: LatLngLiteral) => {
    const x = 14 + ((pt.lng - minLng) / lngSpan) * 72;
    const y = 82 - ((pt.lat - minLat) / latSpan) * 64;
    return {x, y};
  };

  const projectedPts = pts.map(project);
  const svgPoints = projectedPts.map((p) => `${p.x},${p.y}`).join(' ');
  const startPt = project(props.restaurantCoords);
  const endPt = project(props.dropoffCoords);
  const courierPt = project(props.courierPosition);
  const dist = haversineDistanceMiles(props.courierPosition, props.dropoffCoords);

  return (
    <div className="relative w-full h-[460px] lg:h-[540px] bg-zinc-100 rounded-2xl overflow-hidden border border-zinc-200">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="w-full h-full bg-[#F4F4F5]"
        aria-label="Live delivery route map"
      >
        <defs>
          <pattern
            id="street-grid"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 10 0 L 0 0 0 10"
              fill="none"
              stroke="#E4E4E7"
              strokeWidth="0.35"
            />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#street-grid)" />
        {props.isNearby && (
          <circle
            cx={endPt.x}
            cy={endPt.y}
            r="10"
            fill="rgba(220, 38, 38, 0.1)"
            stroke="rgba(220, 38, 38, 0.45)"
            strokeWidth="0.4"
          />
        )}
        <polyline
          points={svgPoints}
          fill="none"
          stroke="#DC2626"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={startPt.x}
          cy={startPt.y}
          r="2.1"
          fill="#FFFFFF"
          stroke="#DC2626"
          strokeWidth="0.7"
        />
        <circle
          cx={endPt.x}
          cy={endPt.y}
          r="2.1"
          fill="#18181B"
          stroke="#FFFFFF"
          strokeWidth="0.6"
        />
        {props.status !== 'delivered' && (
          <circle
            cx={courierPt.x}
            cy={courierPt.y}
            r="2.6"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="0.8"
          />
        )}
      </svg>

      <MapOverlayHud
        isNearby={props.isNearby}
        status={props.status}
        distanceMiles={dist}
        etaMinutes={props.etaMinutes}
        courierName={props.courier.name}
      />
    </div>
  );
}

export function LiveTrackingMap(props: LiveTrackingMapProps) {
  return <FallbackRouteCanvas {...props} />;
}
