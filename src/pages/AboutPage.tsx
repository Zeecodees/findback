// src/pages/AboutPage.tsx
import React from 'react';
import { Building2, Heart, Shield, Users, Sparkles, MapPin, CheckCircle2, GraduationCap } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* 1. Header Section */}
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
          <GraduationCap className="w-4 h-4" />
          <span>Campus Lost &amp; Found System</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          About FindBack
        </h1>

        <p className="text-xl font-bold text-blue-600">
          "Find it. Return it. Reunite."
        </p>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
          A dedicated Lost &amp; Found web platform designed to streamline lost item reporting, searching, ownership verification, and reuniting students with their lost belongings across college campuses.
        </p>
      </section>

      {/* 2. Mission, Problem, Solution */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            01
          </div>
          <h3 className="text-base font-bold text-slate-900">
            The Campus Problem
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Students regularly lose textbooks, calculators, ID cards, keys, and electronic accessories. Traditional WhatsApp groups and physical notice boards are cluttered, ephemeral, and lack privacy or verification.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            02
          </div>
          <h3 className="text-base font-bold text-slate-900">
            Our Web Solution
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            FindBack provides a structured, searchable catalog with role-based access control, automatic match detection between lost and found listings, and an encrypted claim verification workflow.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            03
          </div>
          <h3 className="text-base font-bold text-slate-900">
            Campus Trust &amp; Safety
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Finders can require claimants to provide specific secret identifying proof (e.g. wallpapers, unique markings, internal items) before approving physical handovers on campus.
          </p>
        </div>
      </section>

      {/* 3. Primary College */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
          <Building2 className="w-4 h-4" />
          <span>Our Origin &amp; Primary College</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          C. B. Patel Computer College
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          FindBack was conceived, engineered, and developed by computer science students from <strong>C. B. Patel Computer College</strong>. While built initially to solve lost items at our home campus, FindBack is architected to scale across multiple university colleges and institutes.
        </p>
      </section>

      {/* 4. OUR TEAM SECTION */}
      <section id="team" className="space-y-8 pt-4">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            <span>Development Team</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            OUR TEAM
          </h2>
          <p className="text-xs text-slate-500 max-w-lg mx-auto">
            All three core team members are students at <strong>C. B. Patel Computer College</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Member 1: Zeyad Shaikh */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center space-y-4 flex flex-col items-center justify-between">
            <div className="space-y-3">
              <div className="w-20 h-20 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl font-black shadow-md mx-auto">
                ZS
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Zeyad Shaikh
                </h3>
                <p className="text-xs font-semibold text-blue-600 mt-0.5">
                  Project Lead &amp; Full-Stack Developer
                </p>
              </div>
              <div className="inline-block px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-[11px] font-medium border border-slate-200">
                C. B. Patel Computer College
              </div>
              <p className="text-xs text-slate-500 leading-relaxed pt-2">
                Led project architecture, system design, REST API engineering, MongoDB schema design, and state integration.
              </p>
            </div>
          </div>

          {/* Member 2: Himanshu */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center space-y-4 flex flex-col items-center justify-between">
            <div className="space-y-3">
              <div className="w-20 h-20 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-2xl font-black shadow-md mx-auto">
                H
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Himanshu
                </h3>
                <p className="text-xs font-semibold text-emerald-600 mt-0.5">
                  Frontend &amp; UI/UX Developer
                </p>
              </div>
              <div className="inline-block px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-[11px] font-medium border border-slate-200">
                C. B. Patel Computer College
              </div>
              <p className="text-xs text-slate-500 leading-relaxed pt-2">
                Engineered responsive React interface components, campus filtering workflows, photo preview uploaders, and claim modals.
              </p>
            </div>
          </div>

          {/* Member 3: Shivam */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center space-y-4 flex flex-col items-center justify-between">
            <div className="space-y-3">
              <div className="w-20 h-20 rounded-2xl bg-purple-600 text-white flex items-center justify-center text-2xl font-black shadow-md mx-auto">
                S
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Shivam
                </h3>
                <p className="text-xs font-semibold text-purple-600 mt-0.5">
                  Backend &amp; Database Developer
                </p>
              </div>
              <div className="inline-block px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-[11px] font-medium border border-slate-200">
                C. B. Patel Computer College
              </div>
              <p className="text-xs text-slate-500 leading-relaxed pt-2">
                Built MongoDB aggregation queries, claim management endpoints, JWT authentication guards, and data seeding pipelines.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
