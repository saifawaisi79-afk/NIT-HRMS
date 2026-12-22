"use client";

import React, { useMemo, useState } from "react";
import { Briefcase, Search, Clock, MapPin, Calendar } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { StatusDot } from "@/components/ui/StatusDot";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Avatar } from "@/components/ui/Avatar";
import { StaggerGroup, StaggerItem, CountUpNumber } from "@/components/ui/Motion";
import { formatShortDate } from "@/lib/tokens";

export default function PlacementsPage() {
  const { placements, applyPlacement } = useDepartment();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");

  const filteredPlacements = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return placements.filter((p) => {
      const matchStatus = selectedStatus === "All" || p.status === selectedStatus;
      const matchQuery =
        !q ||
        p.companyName.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [placements, selectedStatus, searchQuery]);

  const openCount = placements.filter((p) => p.status === "Open").length;
  const maxCtc = placements.length > 0 ? Math.max(...placements.map((p) => p.packageLPA)) : 0;
  const avgCtc =
    placements.length > 0
      ? Number((placements.reduce((s, p) => s + p.packageLPA, 0) / placements.length).toFixed(1))
      : 0;

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Campus" }, { label: "Campus Placements & Drives" }]}
          title="Campus Placements & Recruitment Drives"
          subtitle="Engineering recruitment, package CTC benchmarks, drive schedules, and eligibility status."
          meta={<Badge variant="brand">Campus Placement Cell</Badge>}
          actions={
            maxCtc > 0 ? <Badge variant="success">Highest Offer: ₹{maxCtc.toFixed(1)} LPA</Badge> : undefined
          }
        />
      </StaggerItem>

      <StaggerItem>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            variant="compact"
            label="Active Drives"
            value={<CountUpNumber value={openCount} />}
            trend={{ label: `${placements.length} total drives`, tone: "neutral" }}
          />
          <StatCard
            variant="compact"
            label="Highest Package"
            value={maxCtc > 0 ? <CountUpNumber value={maxCtc} decimals={1} prefix="₹" suffix=" LPA" /> : "-"}
            trend={{ label: maxCtc > 0 ? "Verified CTC" : "No drives scheduled", tone: "neutral" }}
          />
          <StatCard
            variant="compact"
            label="Average CTC"
            value={avgCtc > 0 ? <CountUpNumber value={avgCtc} decimals={1} prefix="₹" suffix=" LPA" /> : "-"}
            trend={{ label: "Across listed drives", tone: "brand" }}
          />
          <StatCard
            variant="compact"
            label="Participating Companies"
            value={<CountUpNumber value={placements.length} />}
            trend={{ label: "Registered recruiters", tone: "neutral" }}
          />
        </div>
      </StaggerItem>

      <StaggerItem>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs
            items={[
              { id: "All", label: "All Drives", count: placements.length },
              {
                id: "Open",
                label: "Open Drives",
                count: placements.filter((p) => p.status === "Open").length,
              },
              {
                id: "In Progress",
                label: "In Progress",
                count: placements.filter((p) => p.status === "In Progress").length,
              },
              {
                id: "Completed",
                label: "Completed",
                count: placements.filter((p) => p.status === "Completed").length,
              },
            ]}
            activeId={selectedStatus}
            onChange={setSelectedStatus}
            layoutId="placements-status-tabs"
          />

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company or role..."
              className="w-full h-9 pl-8 pr-3 text-xs text-neutral-900 bg-surface border border-neutral-300 rounded-[8px] outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
            />
          </div>
        </div>
      </StaggerItem>

      <StaggerItem>
        {filteredPlacements.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No placement drives found"
            description="Adjust your search query or check back for upcoming drives."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlacements.map((comp) => (
              <div
                key={comp.id}
                className="bento-card p-5 bg-surface flex flex-col justify-between gap-4 hover:border-brand-500/70 transition-colors"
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
                        <h3 className="text-base font-serif font-medium text-neutral-900">
                          {comp.companyName}
                        </h3>
                        <p className="text-xs text-brand-700 font-medium">{comp.role}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-base font-mono font-semibold text-neutral-900 tabular-nums">
                        ₹{comp.packageLPA}
                      </span>
                      <span className="text-xs text-neutral-500"> LPA</span>
                      <div className="mt-0.5 flex justify-end">
                        <StatusDot
                          variant={
                            comp.status === "Open"
                              ? "success"
                              : comp.status === "In Progress"
                                ? "warning"
                                : "neutral"
                          }
                          label={comp.status}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 pt-3 border-t border-border-subtle text-xs">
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
                      <span>{formatShortDate(comp.driveDate)}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-xs">
                  <div className="text-neutral-500 tabular-nums">
                    <span className="font-semibold text-neutral-900">{comp.appliedCount}</span> Applied
                    · <span className="font-semibold text-success">{comp.selectedCount}</span> Selected
                  </div>

                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => applyPlacement(comp.id)}
                  >
                    Apply for Drive
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StaggerItem>
    </StaggerGroup>
  );
}
