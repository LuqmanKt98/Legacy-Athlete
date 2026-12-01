import React from 'react';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { GYM_LOCATION } from '../constants';

interface GymLocationProps {
  /** Adds the entrance and parking notes under the address. */
  details?: boolean;
  className?: string;
}

/**
 * Compact gym address with a directions link, placed beside each sign-up so
 * families know where training happens before they commit (Mark, 2026-12-01).
 */
const GymLocation: React.FC<GymLocationProps> = ({ details = false, className = '' }) => (
  <div className={`flex items-start gap-3 text-left ${className}`}>
    <span className="w-8 h-8 rounded-full border border-stone-800 bg-stone-900/60 flex items-center justify-center flex-shrink-0">
      <MapPin className="w-4 h-4 text-orange-500" />
    </span>
    <div className="min-w-0">
      <p className="text-sm text-white leading-snug">
        {GYM_LOCATION.street}, {GYM_LOCATION.city}
        <span className="text-stone-500"> · {GYM_LOCATION.neighborhood}</span>
      </p>
      {details && (
        <p className="text-xs text-stone-500 leading-relaxed mt-1">
          {GYM_LOCATION.entrance} {GYM_LOCATION.parking}
        </p>
      )}
      <a
        href={GYM_LOCATION.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-orange-500 hover:text-orange-400 transition-colors"
      >
        Get directions <ArrowUpRight className="w-3 h-3" />
      </a>
    </div>
  </div>
);

export default GymLocation;
