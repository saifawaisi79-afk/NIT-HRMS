"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Search,
  CheckCircle,
  Clock,
  TrendingUp,
  MapPin,
  Calendar,
  Building2,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PlacementItem } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function PlacementsPage() {
  const { placements, applyPlacement } = useDepartment();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");

  const filteredPlacements = placements.filter((p) => {
    const matchStatus = selectedStatus === "All" || p.status === selectedStatus;
    const matchQuery =
      !searchQuery ||
      p.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchQuery;
  });

  const handleApply = (company: PlacementItem) => {
    applyPlacement(company.id);
  };

  return (
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Campus Placements & Drives", href: "/placements" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Campus Placements &amp; Recruitment Drives
            </h1>
            <Badge variant="brand">2026-27 Graduating Batch</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Tier-1 engineering recruitment, package CTC benchmarks, drive schedules, and application status
          </p>
        </div>

        <div>
          <Badge variant="brand">Highest Offer: ₹44.0 LPA (Microsoft)</Badge>
        </div>
      </div>

      {/* Analytics KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Total Placed</span>
          <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">219 / 236</p>
          <span className="text-[10px] text-emerald-700 font-medium">92.6% Placement Rate</span>
        </div>
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Highest Package</span>
          <p className="text-xl font-bold text-brand mt-0.5 tabular-nums">₹44.0 LPA</p>
          <span className="text-[10px] text-slate-500">Microsoft Azure Core</span>
        </div>
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Average CTC</span>
          <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">₹14.2 LPA</p>
          <span className="text-[10px] text-brand font-medium">+18.5% YoY Growth</span>
        </div>
        <div className="p-3.5 rounded-lg bg-white border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 uppercase">Visiting Companies</span>
          <p className="text-xl font-bold text-emerald-700 mt-0.5 tabular-nums">38 Tier-1/2</p>
          <span className="text-[10px] text-slate-500">FAANG, Cisco, Oracle</span>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-white border border-slate-200">
        <div className="flex items-center gap-1">
          {["All", "Open", "In Progress", "Completed"].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition ${
                selectedStatus === st
                  ? "bg-brand-50 text-brand-700 font-medium border border-brand-200"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {st} Drives
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company or role..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md outline-none focus:border-slate-500"
          />
        </div>
      </div>

      {/* Drives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredPlacements.map((comp) => (
          <div
            key={comp.id}
            className="p-4 rounded-lg bg-white border border-slate-200 hover:border-slate-300 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={comp.logo}
                    alt={comp.companyName}
                    className="w-10 h-10 rounded object-cover ring-1 ring-slate-200"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{comp.companyName}</h3>
                    <p className="text-xs text-brand font-medium">{comp.role}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-base font-bold text-slate-900 tabular-nums">₹{comp.packageLPA}</span>
                  <span className="text-xs text-slate-500"> LPA</span>
                  <p className="text-[10px] font-semibold text-emerald-700">Full Time CTC</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-3 pt-2.5 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{comp.location}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Min CGPA: {comp.eligibilityCgpa}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Drive: {comp.driveDate}</span>
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="text-slate-500">
                <span className="font-semibold text-slate-800 tabular-nums">{comp.appliedCount}</span> Applied •
                <span className="font-semibold text-emerald-700 ml-1 tabular-nums">{comp.selectedCount}</span> Selected
              </div>

              <Button
                size="sm"
                variant="primary"
                onClick={() => handleApply(comp)}
              >
                Apply for Drive
              </Button>
            </div>
          </div>
        ))}
      </div>

      {filteredPlacements.length === 0 && (
        <EmptyState
          icon={Briefcase}
          title="No placement drives found"
          description="Adjust your search query or check back for upcoming drives."
        />
      )}
    </div>
  );
}
