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
import { Avatar } from "@/components/ui/Avatar";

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
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Campus Placements & Drives", href: "/placements" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="page-title text-neutral-900">
              Campus Placements &amp; Recruitment Drives
            </h1>
            <Badge variant="brand">2026-27 Graduating Batch</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Tier-1 engineering recruitment, package CTC benchmarks, drive schedules, and application status
          </p>
        </div>

        <div>
          <Badge variant="brand">Highest Offer: ₹44.0 LPA (Microsoft)</Badge>
        </div>
      </div>

      {/* Analytics KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label text-neutral-500 flex items-center min-h-[30px] sm:min-h-0">Total Placed</span>
          <p className="stat-value text-neutral-900 mt-1 tabular-nums whitespace-nowrap">219 / 236</p>
          <span className="text-[11px] text-success font-medium mt-auto pt-1 inline-block">92.6% Placement Rate</span>
        </div>
        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label text-neutral-500 flex items-center min-h-[30px] sm:min-h-0">Highest Package</span>
          <p className="stat-value text-neutral-900 mt-1 tabular-nums whitespace-nowrap">₹44.0 LPA</p>
          <span className="text-[11px] text-neutral-500 mt-auto pt-1 inline-block">Microsoft Azure Core</span>
        </div>
        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label text-neutral-500 flex items-center min-h-[30px] sm:min-h-0">Average CTC</span>
          <p className="stat-value text-neutral-900 mt-1 tabular-nums whitespace-nowrap">₹14.2 LPA</p>
          <span className="text-[11px] text-brand-700 font-medium mt-auto pt-1 inline-block">+18.5% YoY Growth</span>
        </div>
        <div className="p-4 rounded-[10px] bg-surface border border-neutral-200 flex flex-col">
          <span className="overline-label text-neutral-500 flex items-center min-h-[30px] sm:min-h-0">Visiting Companies</span>
          <p className="stat-value text-neutral-900 mt-1 tabular-nums whitespace-nowrap">38 Tier-1/2</p>
          <span className="text-[11px] text-neutral-500 mt-auto pt-1 inline-block">FAANG, Cisco, Oracle</span>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-[10px] bg-surface border border-neutral-200">
        <div className="flex items-center gap-1 overflow-x-auto">
          {["All", "Open", "In Progress", "Completed"].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-[6px] border whitespace-nowrap transition-colors ${selectedStatus === st
                ? "bg-brand-50 text-brand-700 border-brand-100"
                : "border-transparent text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
                }`}
            >
              {st} Drives
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company or role..."
            className="w-full pl-8 pr-3 py-1.5 text-xs text-neutral-900 bg-surface-subtle border border-neutral-200 rounded-[6px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] focus:bg-surface placeholder:text-neutral-400 transition-colors"
          />
        </div>
      </div>

      {/* Drives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredPlacements.map((comp) => (
          <div
            key={comp.id}
            className="p-4 rounded-[10px] bg-surface border border-neutral-200 hover:border-neutral-300 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={comp.logo}
                    name={comp.companyName}
                    size="lg"
                    tone="brand"
                    shape="control"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900">{comp.companyName}</h3>
                    <p className="text-xs text-brand-700 font-medium">{comp.role}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-base font-semibold text-neutral-900 tabular-nums">₹{comp.packageLPA}</span>
                  <span className="text-xs text-neutral-500"> LPA</span>
                  <p className="text-[11px] font-medium text-success">Full Time CTC</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-3 pt-2.5 border-t border-neutral-100 text-xs">
                <div className="flex items-center gap-1.5 text-neutral-600">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span className="truncate">{comp.location}</span>
                </div>
                <div className="flex items-center gap-1.5 text-neutral-600 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>Min CGPA: {comp.eligibilityCgpa}</span>
                </div>
                <div className="flex items-center gap-1.5 text-neutral-600 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>Drive: {comp.driveDate}</span>
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-neutral-100 flex items-center justify-between text-xs">
              <div className="text-neutral-500">
                <span className="font-semibold text-neutral-900 tabular-nums">{comp.appliedCount}</span> Applied •
                <span className="font-semibold text-success ml-1 tabular-nums">{comp.selectedCount}</span> Selected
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
