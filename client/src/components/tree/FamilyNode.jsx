import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  ShieldCheck,
  Clock,
  User,
  Heart,
  Plus,
  Compass,
} from 'lucide-react';

export const FamilyNode = memo(({ data, selected }) => {
  const {
    id,
    fullName,
    gender,
    dateOfBirth,
    livingStatus,
    profilePhoto,
    verificationStatus,
    generation,
  } = data;

  const isVerified = verificationStatus === 'VERIFIED';
  const isPending = verificationStatus === 'PENDING';
  const isDeceased = livingStatus === 'DECEASED';

  return (
    <div
      className={`relative w-64 rounded-2xl bg-white p-4 shadow-md transition-all duration-200 border-2 ${
        selected
          ? 'border-forest-900 ring-4 ring-forest-900/10 shadow-xl scale-105'
          : isVerified
          ? 'border-emerald-600/80 hover:border-emerald-700'
          : isPending
          ? 'border-amber-400 hover:border-amber-500'
          : 'border-cream-300 hover:border-forest-500'
      }`}
    >
      {/* Top Handle for Incoming Edges (e.g. from parents) */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-forest-800 !border-2 !border-white"
      />

      {/* Node Header Badges */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cream-100 text-forest-800">
          Gen {generation >= 0 ? `+${generation}` : generation}
        </span>

        {isVerified ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Verified
          </span>
        ) : isPending ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" />
            Pending Link
          </span>
        ) : (
          <span className="text-[10px] font-medium text-forest-500 bg-cream-50 px-1.5 py-0.5 rounded-full">
            {isDeceased ? '🕊️ In Memory' : 'Living'}
          </span>
        )}
      </div>

      {/* Member Avatar & Details */}
      <div className="flex items-center space-x-3">
        <div className="relative shrink-0">
          {profilePhoto ? (
            <img
              src={profilePhoto}
              alt={fullName}
              className={`w-12 h-12 rounded-full object-cover border-2 ${
                isVerified ? 'border-emerald-500' : 'border-cream-300'
              }`}
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-forest-100 text-forest-900 border-2 border-cream-300 flex items-center justify-center font-bold text-base">
              {fullName?.charAt(0) || <User className="w-6 h-6" />}
            </div>
          )}
          {isVerified && (
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-3 h-3" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="font-serif font-bold text-sm text-forest-950 truncate leading-snug">
            {fullName}
          </h4>
          <p className="text-[11px] text-forest-600 truncate">
            {dateOfBirth ? dateOfBirth : isDeceased ? 'Ancestor' : 'Family Member'}
          </p>
        </div>
      </div>

      {/* Quick Action Hint */}
      <div className="mt-3 pt-2.5 border-t border-cream-200 flex items-center justify-between text-[11px] text-forest-700">
        <span className="hover:text-forest-950 font-medium">Click to inspect</span>
        <span className="text-forest-400 text-[10px]">Tap node</span>
      </div>

      {/* Bottom Handle for Outgoing Edges (e.g. to children/descendants) */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-forest-800 !border-2 !border-white"
      />
    </div>
  );
});
