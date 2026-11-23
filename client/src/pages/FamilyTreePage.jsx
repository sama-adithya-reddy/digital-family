import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
} from '@xyflow/react';
import { api } from '../services/api';
import { FamilyNode } from '../components/tree/FamilyNode';
import { AddMemberModal } from '../components/tree/AddMemberModal';
import { MemberProfileModal } from '../components/tree/MemberProfileModal';
import {
  GitFork,
  Plus,
  Search,
  Maximize2,
  Users,
  ShieldCheck,
  Compass,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

const nodeTypes = {
  familyMember: FamilyNode,
};

export const FamilyTreePage = () => {
  const { treeId } = useParams();
  const navigate = useNavigate();

  const [treeInfo, setTreeInfo] = useState(null);
  const [allMembers, setAllMembers] = useState([]);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected node & profile modal
  const [selectedMember, setSelectedMember] = useState(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Add Member Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addAnchorMemberId, setAddAnchorMemberId] = useState(null);

  // Search filter inside tree
  const [searchQuery, setSearchQuery] = useState('');

  // Load tree data
  const loadTreeData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let activeTreeId = treeId;

      // If no treeId provided in route, find the user's first tree
      if (!activeTreeId) {
        const treesRes = await api.getMyTrees();
        if (treesRes.success && treesRes.data?.length > 0) {
          activeTreeId = treesRes.data[0].id;
        } else {
          // No trees exist yet, redirect to dashboard to create one
          navigate('/dashboard');
          return;
        }
      }

      const layoutRes = await api.getTreeVisualLayout(activeTreeId);
      if (layoutRes.success) {
        setTreeInfo(layoutRes.data.tree);
        setNodes(layoutRes.data.nodes || []);
        setEdges(layoutRes.data.edges || []);

        // Also fetch raw members list for selection/relationship engine
        const detailsRes = await api.getTreeDetails(activeTreeId);
        if (detailsRes.success) {
          setAllMembers(detailsRes.data.members || []);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load family tree.');
    } finally {
      setLoading(false);
    }
  }, [treeId, navigate, setNodes, setEdges]);

  useEffect(() => {
    loadTreeData();
  }, [loadTreeData]);

  // Handle node click to open member profile
  const onNodeClick = useCallback(
    (event, node) => {
      const fullMember = allMembers.find((m) => m.id === node.id) || node.data;
      setSelectedMember(fullMember);
      setProfileModalOpen(true);
    },
    [allMembers]
  );

  // Filter / highlight nodes based on search query
  const filteredNodes = useMemo(() => {
    if (!searchQuery.trim()) return nodes;
    const q = searchQuery.toLowerCase().trim();
    return nodes.map((node) => {
      const matches = node.data?.fullName?.toLowerCase().includes(q);
      return {
        ...node,
        style: {
          ...node.style,
          opacity: matches ? 1 : 0.25,
          transform: matches ? 'scale(1.08)' : 'scale(1)',
          transition: 'all 0.3s ease',
        },
      };
    });
  }, [nodes, searchQuery]);

  // Root member (earliest or generation 0 linked member)
  const rootMember = useMemo(() => {
    return (
      allMembers.find((m) => m.generation === 0 && m.verificationStatus === 'VERIFIED') ||
      allMembers[0] ||
      null
    );
  }, [allMembers]);

  if (loading) {
    return (
      <div className="h-[calc(100vh-80px)] flex items-center justify-center bg-[#FAF7F2]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-forest-800">
            Rendering interactive family tree...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[calc(100vh-80px)] flex items-center justify-center bg-[#FAF7F2] p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-3xl border border-cream-300 text-center space-y-4 shadow-sm">
          <p className="text-sm text-red-600 font-medium">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 rounded-xl bg-forest-900 text-white text-xs font-semibold"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-80px)] w-full flex flex-col bg-[#FAF7F2] overflow-hidden">
      {/* Top Floating Controls Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-col sm:flex-row items-center justify-between gap-3 pointer-events-none">
        {/* Left: Tree Name & Stats Pill */}
        <div className="pointer-events-auto bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-cream-300 shadow-lg flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-1.5 rounded-lg hover:bg-forest-50 text-forest-800 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="font-serif font-bold text-sm sm:text-base text-forest-950 leading-tight">
              {treeInfo?.name || 'Family Tree'}
            </h2>
            <div className="flex items-center gap-3 text-[11px] text-forest-600">
              <span>{allMembers.length} Family Members</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-emerald-700 font-medium">
                <ShieldCheck className="w-3 h-3" />
                Verified Links
              </span>
            </div>
          </div>
        </div>

        {/* Right: Search, Add Member, Legend */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Member Search in Tree */}
          <div className="relative bg-white/95 backdrop-blur-md rounded-2xl border border-cream-300 shadow-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find member in tree..."
              className="w-40 sm:w-56 pl-8 pr-3 py-2 text-xs rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-forest-950 placeholder:text-forest-400"
            />
            <Search className="w-3.5 h-3.5 text-forest-400 absolute left-2.5 top-2.5" />
          </div>

          {/* Add Family Member CTA */}
          <button
            onClick={() => {
              setAddAnchorMemberId(rootMember?.id || null);
              setAddModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-2xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-xs shadow-lg hover:shadow-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Member</span>
          </button>
        </div>
      </div>

      {/* Floating Canvas Legend & Tips (Bottom Left) */}
      <div className="absolute bottom-6 left-6 z-20 pointer-events-none hidden sm:block">
        <div className="pointer-events-auto bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-cream-300 shadow-md text-[11px] text-forest-800 space-y-1.5">
          <p className="font-bold text-forest-950 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-gold-500" />
            <span>Interactive Tree Guide</span>
          </p>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Verified Mutual Connection</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span>Pending Relationship Link</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cream-400" />
            <span>Historical / Offline Member</span>
          </div>
        </div>
      </div>

      {/* React Flow Interactive Canvas */}
      <div className="flex-1 w-full h-full">
        <ReactFlow
          nodes={filteredNodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          minZoom={0.2}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#DDD0B8" gap={24} size={1.2} />
          <Controls position="bottom-right" showInteractive={false} />
          <MiniMap
            position="top-right"
            style={{
              height: 100,
              width: 140,
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #EBE2D1',
              boxShadow: '0 4px 12px rgba(23, 51, 38, 0.08)',
              marginTop: '65px',
            }}
            nodeColor={(n) =>
              n.data?.verificationStatus === 'VERIFIED'
                ? '#10B981'
                : n.data?.verificationStatus === 'PENDING'
                ? '#F59E0B'
                : '#C5B597'
            }
          />
        </ReactFlow>
      </div>

      {/* Member Profile Modal */}
      <MemberProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        treeId={treeInfo?.id}
        member={selectedMember}
        allMembers={allMembers}
        rootMemberId={rootMember?.id}
        onAddRelativeFromMember={(memberId) => {
          setAddAnchorMemberId(memberId);
          setAddModalOpen(true);
        }}
        onMemberUpdated={loadTreeData}
        onMemberDeleted={loadTreeData}
      />

      {/* Add Family Member Modal */}
      <AddMemberModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        treeId={treeInfo?.id}
        currentMembers={allMembers}
        initialRelatedMemberId={addAnchorMemberId}
        onMemberAdded={loadTreeData}
      />
    </div>
  );
};
