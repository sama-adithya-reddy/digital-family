import React, { useState } from 'react';
import { api } from '../../services/api';
import { Modal } from '../common/Modal';
import { VerificationBadge } from '../common/Badge';
import {
  User,
  ShieldCheck,
  Calendar,
  Heart,
  Plus,
  Compass,
  Trash2,
  Edit2,
  Check,
  Sparkles,
} from 'lucide-react';

export const MemberProfileModal = ({
  isOpen,
  onClose,
  treeId,
  member,
  allMembers = [],
  rootMemberId,
  onAddRelativeFromMember,
  onMemberUpdated,
  onMemberDeleted,
}) => {
  const [relationshipResult, setRelationshipResult] = useState(null);
  const [calculatingRel, setCalculatingRel] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editDob, setEditDob] = useState('');
  const [editLiving, setEditLiving] = useState('LIVING');
  const [saving, setSaving] = useState(false);

  if (!member) return null;

  const handleStartEdit = () => {
    setEditName(member.fullName);
    setEditBio(member.biography || '');
    setEditDob(member.dateOfBirth || '');
    setEditLiving(member.livingStatus || 'LIVING');
    setIsEditing(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateFamilyMember(treeId, member.id, {
        fullName: editName.trim(),
        biography: editBio.trim(),
        dateOfBirth: editDob.trim(),
        livingStatus: editLiving,
      });
      if (res.success) {
        setIsEditing(false);
        onMemberUpdated();
      }
    } catch (err) {
      alert(err.message || 'Failed to update member.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to remove ${member.fullName} from this family tree?`)) {
      return;
    }
    try {
      await api.deleteFamilyMember(treeId, member.id);
      onMemberDeleted();
      onClose();
    } catch (err) {
      alert(err.message || 'Failed to delete member.');
    }
  };

  // Run Graph BFS Traversal to compute relationship to root member
  const handleCalculateRelationship = async () => {
    if (!rootMemberId || rootMemberId === member.id) {
      setRelationshipResult({
        summary: 'Root Member (Self)',
        explanation: 'This is the starting node of the family tree.',
      });
      return;
    }

    setCalculatingRel(true);
    try {
      const res = await api.calculateRelationship(treeId, rootMemberId, member.id);
      if (res.success) {
        setRelationshipResult(res.data);
      }
    } catch (err) {
      alert(err.message || 'Failed to calculate relationship.');
    } finally {
      setCalculatingRel(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Family Member Profile" maxWidth="max-w-lg">
      <div className="space-y-6">
        {/* Header Avatar & Summary */}
        <div className="flex items-center space-x-4">
          <div className="relative shrink-0">
            {member.profilePhoto ? (
              <img
                src={member.profilePhoto}
                alt={member.fullName}
                className="w-16 h-16 rounded-full object-cover border-2 border-forest-800 shadow-sm"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-forest-100 text-forest-900 border-2 border-forest-800 flex items-center justify-center font-bold text-xl shadow-sm">
                {member.fullName?.charAt(0) || <User className="w-8 h-8" />}
              </div>
            )}
            {member.verificationStatus === 'VERIFIED' && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-serif font-bold text-xl text-forest-950 truncate">
                {member.fullName}
              </h3>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <VerificationBadge status={member.verificationStatus} />
              <span className="text-xs text-forest-600">
                Generation {member.generation >= 0 ? `+${member.generation}` : member.generation}
              </span>
            </div>
          </div>
        </div>

        {/* EDIT MODE */}
        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="space-y-4 pt-2 border-t border-cream-200">
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-800 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-800 mb-1">
                Living Status
              </label>
              <select
                value={editLiving}
                onChange={(e) => setEditLiving(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              >
                <option value="LIVING">Living</option>
                <option value="DECEASED">Deceased (Ancestor)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-800 mb-1">
                Date / Year of Birth
              </label>
              <input
                type="text"
                value={editDob}
                onChange={(e) => setEditDob(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-800 mb-1">
                Biography / Notes
              </label>
              <textarea
                rows={3}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-hidden resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-lg border border-cream-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-1.5 rounded-lg bg-forest-900 text-white text-xs font-bold"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          /* VIEW MODE */
          <div className="space-y-4 pt-2 border-t border-cream-200">
            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-forest-600 block text-[10px] uppercase font-bold">Birth Record</span>
                <span className="font-semibold text-forest-950">
                  {member.dateOfBirth || 'Not specified'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-cream-50 border border-cream-200">
                <span className="text-forest-600 block text-[10px] uppercase font-bold">Status</span>
                <span className="font-semibold text-forest-950">
                  {member.livingStatus === 'DECEASED' ? '🕊️ In Memoriam (Deceased)' : '🌱 Living Relative'}
                </span>
              </div>
            </div>

            {/* Biography */}
            <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200 text-xs space-y-1">
              <span className="text-forest-600 block text-[10px] uppercase font-bold">Biography & Notes</span>
              <p className="text-forest-800 leading-relaxed italic">
                {member.biography || 'No biography or memories recorded yet.'}
              </p>
            </div>

            {/* Relationship Engine Graph Traversal Discovery Card */}
            <div className="p-4 rounded-2xl bg-forest-50 border border-forest-200 text-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-forest-950">
                  <Compass className="w-4 h-4 text-forest-700" />
                  <span>Relationship Discovery (Graph Engine)</span>
                </div>
                {!relationshipResult && (
                  <button
                    onClick={handleCalculateRelationship}
                    disabled={calculatingRel}
                    className="px-2.5 py-1 rounded-lg bg-forest-900 text-white text-[11px] font-semibold hover:bg-forest-800 cursor-pointer"
                  >
                    {calculatingRel ? 'Analyzing...' : 'Calculate Path'}
                  </button>
                )}
              </div>

              {relationshipResult ? (
                <div className="p-2.5 rounded-xl bg-white border border-forest-200 space-y-1">
                  <p className="font-bold text-forest-900 text-sm">
                    {relationshipResult.summary}
                  </p>
                  <p className="text-forest-700 text-xs leading-relaxed">
                    {relationshipResult.explanation}
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-forest-600">
                  Click 'Calculate Path' to analyze the genealogical connection between you and {member.fullName}.
                </p>
              )}
            </div>

            {/* Actions Bar */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onAddRelativeFromMember(member.id);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-forest-900 text-white text-xs font-semibold hover:bg-forest-800 flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Relative Here</span>
                </button>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="px-3 py-2 rounded-xl border border-cream-300 text-forest-800 text-xs font-semibold hover:bg-cream-100 flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              </div>

              {/* Delete button (only if not root member) */}
              {member.id !== rootMemberId && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="p-2 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-800 transition-colors cursor-pointer"
                  title="Remove from tree"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
