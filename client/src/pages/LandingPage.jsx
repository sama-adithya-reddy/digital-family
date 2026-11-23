import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GitFork,
  ArrowRight,
  ShieldCheck,
  Users,
  Search,
  Sparkles,
  Heart,
  BookOpen,
  Calendar,
  Lock,
  Compass,
  CheckCircle2,
  TreeDeciduous,
  Share2,
} from 'lucide-react';

export const LandingPage = () => {
  const [selectedPreviewMember, setSelectedPreviewMember] = useState('self');

  const previewMembers = {
    grandparent: {
      name: 'Robert Vance (1928–2015)',
      relation: 'Paternal Grandfather',
      detail: 'Civil engineer and veteran. Emigrated in 1952. Preserved handwritten family journals.',
      verified: true,
      color: 'bg-amber-100 text-amber-900 border-amber-300',
    },
    parent: {
      name: 'Arthur Vance',
      relation: 'Father',
      detail: 'Architect and artist. Connected via mutually verified relationship in 2024.',
      verified: true,
      color: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    },
    self: {
      name: 'Eleanor Vance',
      relation: 'Starting Node (You)',
      detail: 'Family tree founder. Exploring 4 generations across both Vance and Harrison branches.',
      verified: true,
      color: 'bg-forest-900 text-white border-forest-700',
    },
    sibling: {
      name: 'Julian Vance',
      relation: 'Brother (Registered User)',
      detail: 'Accepted connection request. Co-curating and updating shared generational nodes.',
      verified: true,
      color: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    },
    child: {
      name: 'Oliver Vance-Miller',
      relation: 'Son (b. 2018)',
      detail: 'The fourth generation of the family story. Discovering ancestral heritage.',
      verified: false,
      color: 'bg-cream-100 text-forest-900 border-cream-300',
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32">
        {/* Subtle decorative background blur */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-forest-100/40 via-cream-200/20 to-transparent pointer-events-none rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Headlines & Call to Actions */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-100/80 border border-forest-200/70 text-forest-900 text-xs font-semibold tracking-wide shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-gold-500" />
                <span>Version 1 is Live — Build & Connect</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold text-forest-950 tracking-tight leading-[1.12]">
                Your family is more than names. <br />
                <span className="italic font-normal text-forest-800">It's a story that connects generations.</span>
              </h1>

              <p className="text-lg sm:text-xl text-forest-800/80 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Build your family tree, discover how you're connected, and bring your family closer together — all in one private, beautiful digital space.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/signup"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-base shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2.5 group"
                >
                  <span>Build Your Family Tree</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href="#how-it-works"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-forest-900/20 hover:border-forest-900/40 text-forest-900 bg-white/70 hover:bg-white font-semibold text-base transition-all duration-200 flex items-center justify-center"
                >
                  Discover How It Works
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-forest-700 font-medium">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Private by Default</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Mutual Consent Connections</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-emerald-600" />
                  <span>Protected Phone & Email</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Family Tree Preview Widget */}
            <div className="lg:col-span-5">
              <div className="relative bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-cream-300">
                <div className="flex items-center justify-between pb-4 border-b border-cream-200 mb-6">
                  <div className="flex items-center gap-2.5">
                    <TreeDeciduous className="w-5 h-5 text-forest-800" />
                    <span className="font-serif font-bold text-forest-950 text-base">
                      Interactive Tree Preview
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                    Live Demo
                  </span>
                </div>

                {/* Tree Visualization Diagram */}
                <div className="space-y-4">
                  {/* Gen 1: Grandparent */}
                  <div className="flex justify-center">
                    <button
                      onClick={() => setSelectedPreviewMember('grandparent')}
                      className={`px-4 py-2 rounded-xl border text-xs font-semibold shadow-xs transition-all ${
                        selectedPreviewMember === 'grandparent'
                          ? 'ring-2 ring-forest-800 bg-amber-50 border-amber-300 text-amber-950 scale-105'
                          : 'bg-white border-cream-300 text-forest-800 hover:bg-cream-50'
                      }`}
                    >
                      👴 Robert Vance (Grandfather)
                    </button>
                  </div>

                  <div className="w-0.5 h-4 bg-forest-300 mx-auto" />

                  {/* Gen 2: Parent */}
                  <div className="flex justify-center">
                    <button
                      onClick={() => setSelectedPreviewMember('parent')}
                      className={`px-4 py-2 rounded-xl border text-xs font-semibold shadow-xs transition-all ${
                        selectedPreviewMember === 'parent'
                          ? 'ring-2 ring-forest-800 bg-emerald-50 border-emerald-300 text-emerald-950 scale-105'
                          : 'bg-white border-cream-300 text-forest-800 hover:bg-cream-50'
                      }`}
                    >
                      🧔 Arthur Vance (Father)
                    </button>
                  </div>

                  <div className="w-0.5 h-4 bg-forest-300 mx-auto" />

                  {/* Gen 3: Self & Brother */}
                  <div className="flex justify-center items-center gap-4">
                    <button
                      onClick={() => setSelectedPreviewMember('self')}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-bold shadow-sm transition-all ${
                        selectedPreviewMember === 'self'
                          ? 'ring-2 ring-forest-950 bg-forest-900 text-white border-forest-900 scale-105'
                          : 'bg-white border-cream-300 text-forest-900 hover:bg-cream-50'
                      }`}
                    >
                      👩 Eleanor (You)
                    </button>
                    <span className="text-xs text-forest-400 font-bold">• Sibling •</span>
                    <button
                      onClick={() => setSelectedPreviewMember('sibling')}
                      className={`px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-xs transition-all ${
                        selectedPreviewMember === 'sibling'
                          ? 'ring-2 ring-forest-800 bg-emerald-50 border-emerald-300 text-emerald-950 scale-105'
                          : 'bg-white border-cream-300 text-forest-800 hover:bg-cream-50'
                      }`}
                    >
                      👨 Julian (Brother) ✓
                    </button>
                  </div>

                  <div className="w-0.5 h-4 bg-forest-300 mx-auto" />

                  {/* Gen 4: Child */}
                  <div className="flex justify-center">
                    <button
                      onClick={() => setSelectedPreviewMember('child')}
                      className={`px-4 py-2 rounded-xl border text-xs font-semibold shadow-xs transition-all ${
                        selectedPreviewMember === 'child'
                          ? 'ring-2 ring-forest-800 bg-cream-100 border-cream-400 text-forest-950 scale-105'
                          : 'bg-white border-cream-300 text-forest-800 hover:bg-cream-50'
                      }`}
                    >
                      👦 Oliver (Son)
                    </button>
                  </div>
                </div>

                {/* Active Member Inspection Card */}
                <div className="mt-6 pt-5 border-t border-cream-200 bg-cream-50/70 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-serif font-bold text-forest-950 text-sm">
                      {previewMembers[selectedPreviewMember].name}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-forest-100 text-forest-800">
                      {previewMembers[selectedPreviewMember].relation}
                    </span>
                  </div>
                  <p className="text-xs text-forest-700 leading-relaxed mb-3">
                    {previewMembers[selectedPreviewMember].detail}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-forest-600">
                    <span className="flex items-center gap-1 text-emerald-700 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {previewMembers[selectedPreviewMember].verified ? 'Connected Identity' : 'Family Node'}
                    </span>
                    <span className="text-forest-400">Click nodes above to inspect</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECTION: THE PROBLEM */}
      <section id="about" className="py-20 bg-white border-y border-cream-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
            The Missing Connection
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-forest-950 leading-snug">
            "Over generations, family connections, stories, and relationships can become difficult to remember."
          </h2>
          <p className="text-base sm:text-lg text-forest-800/80 leading-relaxed max-w-3xl mx-auto">
            We know our immediate family, but many of us don't know how our extended family is connected. Old photo albums gather dust, oral stories fade, and cousins drift apart. Digital Family brings those connections together into an enduring, living heritage network.
          </p>
        </div>
      </section>

      {/* 3. SECTION: OUR SOLUTION */}
      <section className="py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Our Solution
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950">
              One family. Multiple generations. One connected story.
            </h2>
            <p className="text-forest-700 text-base">
              A thoughtful platform designed to turn fragmented family trees into a shared, collaborative reality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-7 rounded-2xl border border-cream-300 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest-900 flex items-center justify-center font-serif font-bold text-lg">
                1
              </div>
              <h3 className="font-serif text-xl font-bold text-forest-950">Build your family tree</h3>
              <p className="text-sm text-forest-700 leading-relaxed">
                Start effortlessly with yourself as the foundation node. Add details, birthdates, and meaningful ancestral notes.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-7 rounded-2xl border border-cream-300 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest-900 flex items-center justify-center font-serif font-bold text-lg">
                2
              </div>
              <h3 className="font-serif text-xl font-bold text-forest-950">Add generations of members</h3>
              <p className="text-sm text-forest-700 leading-relaxed">
                Add parents, siblings, children, grandparents, spouses, and extended relatives with flexible relational architecture.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-7 rounded-2xl border border-cream-300 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest-900 flex items-center justify-center font-serif font-bold text-lg">
                3
              </div>
              <h3 className="font-serif text-xl font-bold text-forest-950">Find registered family members</h3>
              <p className="text-sm text-forest-700 leading-relaxed">
                Search for family members who already created an account. Strict privacy filters mask sensitive contact numbers.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white p-7 rounded-2xl border border-cream-300 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest-900 flex items-center justify-center font-serif font-bold text-lg">
                4
              </div>
              <h3 className="font-serif text-xl font-bold text-forest-950">Connect family trees</h3>
              <p className="text-sm text-forest-700 leading-relaxed">
                Send formal relationship connection requests. When both parties confirm, identity nodes link mutually.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-white p-7 rounded-2xl border border-cream-300 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest-900 flex items-center justify-center font-serif font-bold text-lg">
                5
              </div>
              <h3 className="font-serif text-xl font-bold text-forest-950">Discover relationships</h3>
              <p className="text-sm text-forest-700 leading-relaxed">
                Our automated graph relationship engine reveals the exact path connecting any two people across complex branches.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-white p-7 rounded-2xl border border-cream-300 shadow-sm hover:shadow-md transition-shadow space-y-4">
              <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest-900 flex items-center justify-center font-serif font-bold text-lg">
                6
              </div>
              <h3 className="font-serif text-xl font-bold text-forest-950">Grow network collaboratively</h3>
              <p className="text-sm text-forest-700 leading-relaxed">
                Invite verified family members as collaborators. Expand maternal and paternal sides together in real time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECTION: HOW IT WORKS */}
      <section id="how-it-works" className="py-24 bg-white border-y border-cream-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
              Simple & Emotional Journey
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950">
              How Digital Family Works
            </h2>
            <p className="text-forest-700 text-base">
              Four easy steps to establish your living generational lineage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="bg-[#FAF7F2] p-6 rounded-2xl border border-cream-300 relative group">
              <div className="w-10 h-10 rounded-full bg-forest-900 text-white flex items-center justify-center font-bold text-sm mb-4">
                1
              </div>
              <h4 className="font-serif font-bold text-lg text-forest-950 mb-2">Create your account</h4>
              <p className="text-sm text-forest-700 leading-relaxed">
                Verify your phone number with our secure OTP verification and set your private login credentials.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-[#FAF7F2] p-6 rounded-2xl border border-cream-300 relative group">
              <div className="w-10 h-10 rounded-full bg-forest-900 text-white flex items-center justify-center font-bold text-sm mb-4">
                2
              </div>
              <h4 className="font-serif font-bold text-lg text-forest-950 mb-2">Start with yourself</h4>
              <p className="text-sm text-forest-700 leading-relaxed">
                Your profile creates the central root node of your tree. You are the origin of this historical journey.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-[#FAF7F2] p-6 rounded-2xl border border-cream-300 relative group">
              <div className="w-10 h-10 rounded-full bg-forest-900 text-white flex items-center justify-center font-bold text-sm mb-4">
                3
              </div>
              <h4 className="font-serif font-bold text-lg text-forest-950 mb-2">Add family members</h4>
              <p className="text-sm text-forest-700 leading-relaxed">
                Add ancestors, siblings, spouses, and children with photos, birth dates, and loving biographies.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-[#FAF7F2] p-6 rounded-2xl border border-cream-300 relative group">
              <div className="w-10 h-10 rounded-full bg-forest-900 text-white flex items-center justify-center font-bold text-sm mb-4">
                4
              </div>
              <h4 className="font-serif font-bold text-lg text-forest-950 mb-2">Connect relatives</h4>
              <p className="text-sm text-forest-700 leading-relaxed">
                Search registered relatives, send mutual connection requests, and watch your family tree verify dynamically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SECTION: VERSION 1 CAPABILITIES */}
      <section className="py-20 bg-forest-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <span className="px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 text-xs font-bold uppercase tracking-widest border border-gold-500/30">
              Current Release
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              Version 1: "Build & Connect" Capabilities
            </h2>
            <p className="text-cream-300 text-base">
              Everything you need to map, visualize, and verify your family network today.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Family Tree Builder',
                desc: 'Modular relational schema supporting multiple generations with zero data lock-in.',
                icon: GitFork,
              },
              {
                title: 'Multi-Generation Nodes',
                desc: 'Add parents, siblings, spouses, children, grandparents, and extended cousins.',
                icon: Users,
              },
              {
                title: 'Registered Member Search',
                desc: 'Find existing family accounts with strict privacy-preserving masked lookups.',
                icon: Search,
              },
              {
                title: 'Connection Requests',
                desc: 'Send, receive, accept, or reject relationship links with mutual consent.',
                icon: Share2,
              },
              {
                title: 'Verified Badges',
                desc: 'Visual indicators distinguishing registered, verified family members from unlinked records.',
                icon: ShieldCheck,
              },
              {
                title: 'Interactive React Flow Canvas',
                desc: 'Fluid zoom, pan, fit-to-screen, and node selection with custom styled generational cards.',
                icon: Compass,
              },
              {
                title: 'Relationship Engine',
                desc: 'Graph BFS traversal calculating exact paths like "Grandfather (Father\'s Father)".',
                icon: Sparkles,
              },
              {
                title: 'Private Family Trees',
                desc: 'Strict role-based permissions preventing unauthorized public access to family data.',
                icon: Lock,
              },
            ].map((item, idx) => (
              <div key={idx} className="bg-forest-900/60 border border-forest-800 p-6 rounded-2xl space-y-3">
                <item.icon className="w-6 h-6 text-gold-400" />
                <h3 className="font-serif font-bold text-lg text-white">{item.title}</h3>
                <p className="text-xs text-cream-300/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SECTION: ROADMAP */}
      <section id="roadmap" className="py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
              Future Horizon
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950">
              Our Generational Roadmap
            </h2>
            <p className="text-forest-700 text-base">
              We are building a lifelong ecosystem to preserve the spirit, history, and bonds of families.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Version 1 */}
            <div className="bg-white p-6 rounded-2xl border-2 border-forest-900 shadow-md relative">
              <span className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-forest-900 text-white text-[11px] font-bold uppercase tracking-wider">
                Available Now
              </span>
              <h3 className="font-serif font-bold text-xl text-forest-950 mt-2 mb-1">Version 1</h3>
              <p className="text-sm font-semibold text-forest-700 mb-3">"Build & Connect"</p>
              <p className="text-xs text-forest-600 leading-relaxed">
                Family trees, mutual connections, relationship verification, BFS relationship path resolution, and collaborative family network.
              </p>
            </div>

            {/* Version 2 */}
            <div className="bg-white/70 p-6 rounded-2xl border border-cream-300 relative opacity-90">
              <span className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-cream-200 text-forest-800 text-[11px] font-bold uppercase tracking-wider">
                Upcoming
              </span>
              <h3 className="font-serif font-bold text-xl text-forest-950 mt-2 mb-1">Version 2</h3>
              <p className="text-sm font-semibold text-forest-700 mb-3">"Memories & Celebrations"</p>
              <p className="text-xs text-forest-600 leading-relaxed">
                Family events, anniversary reminders, high-res photo albums, private invitations, and shared celebration spaces.
              </p>
            </div>

            {/* Version 3 */}
            <div className="bg-white/70 p-6 rounded-2xl border border-cream-300 relative opacity-90">
              <span className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-cream-200 text-forest-800 text-[11px] font-bold uppercase tracking-wider">
                Planned
              </span>
              <h3 className="font-serif font-bold text-xl text-forest-950 mt-2 mb-1">Version 3</h3>
              <p className="text-sm font-semibold text-forest-700 mb-3">"Preserve Your Legacy"</p>
              <p className="text-xs text-forest-600 leading-relaxed">
                Generational oral history audio recording, ancestral storybooks, heirloom recipe archives, and permanent digital legacy vaults.
              </p>
            </div>

            {/* Future */}
            <div className="bg-white/70 p-6 rounded-2xl border border-cream-300 relative opacity-90">
              <span className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-cream-200 text-forest-800 text-[11px] font-bold uppercase tracking-wider">
                Vision
              </span>
              <h3 className="font-serif font-bold text-xl text-forest-950 mt-2 mb-1">Future</h3>
              <p className="text-sm font-semibold text-forest-700 mb-3">"An Ecosystem for Families"</p>
              <p className="text-xs text-forest-600 leading-relaxed">
                Cross-family tree bridging, global genealogical discovery, AI-assisted photo restoration, and private inter-family communications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SECTION: WHY DIGITAL FAMILY? */}
      <section className="py-20 bg-white border-t border-cream-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
                Why Digital Family?
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-forest-950 leading-tight">
                Designed for emotional warmth, built with rigorous technology.
              </h2>
              <p className="text-forest-800/80 text-base leading-relaxed">
                Most family tree software feels like an intimidating corporate database or an archival form. Digital Family is crafted to be intimate, beautiful, and inspiring — an heirloom your grandparents and your children will both love exploring.
              </p>

              <div className="space-y-4 pt-2">
                {[
                  'Preserve family connections before memories fade',
                  'Discover exact genealogical relationships through graph traversal',
                  'Connect living generations across continents seamlessly',
                  'Build a shared, verified family network with mutual consent',
                  'Keep family knowledge organized, protected, and private',
                ].map((point, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-forest-700 mt-0.5 shrink-0" />
                    <span className="text-sm font-medium text-forest-900">{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-cream-100 rounded-3xl p-8 sm:p-10 border border-cream-300 space-y-6">
              <div className="inline-flex p-3 rounded-2xl bg-forest-900 text-gold-400">
                <Heart className="w-6 h-6" />
              </div>
              <blockquote className="font-serif text-2xl text-forest-950 italic leading-snug">
                "We had three different family branches who barely knew each other. Within one afternoon on Digital Family, we connected our trees and discovered stories my grandfather had never shared before."
              </blockquote>
              <div className="pt-2 border-t border-cream-300">
                <p className="font-bold text-sm text-forest-950">Eleanor Vance</p>
                <p className="text-xs text-forest-600">Early Pioneer Member</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. SECTION: FINAL CALL TO ACTION */}
      <section className="py-24 bg-forest-900 text-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 relative z-10">
          <h2 className="font-serif text-4xl sm:text-5xl font-extrabold text-white leading-tight">
            Your family story starts with you.
          </h2>
          <p className="text-lg text-cream-200/90 max-w-2xl mx-auto leading-relaxed">
            Take the first step. Map your roots, connect your relatives, and preserve your generations for years to come.
          </p>
          <div className="pt-2">
            <Link
              to="/signup"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gold-400 hover:bg-gold-500 text-forest-950 font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-200"
            >
              <span>Create Your Family Tree</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
