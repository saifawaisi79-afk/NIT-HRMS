"use client";

import React, { useState } from "react";
import { Calendar, Clock, MapPin, Plus } from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { EventItem } from "@/lib/data/cse-demo-data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/StatusDot";
import { Modal } from "@/components/ui/Modal";
import { FormField } from "@/components/ui/FormField";
import { EmptyState } from "@/components/ui/EmptyState";
import { StaggerGroup, StaggerItem } from "@/components/ui/Motion";

export default function EventsPage() {
  const { events, registerForEvent, activePortal } = useDepartment();
  const [eventList, setEventList] = useState(events);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    type: "Hackathon" as EventItem["type"],
    date: "2026-10-15",
    time: "10:00 AM - 04:00 PM",
    venue: "CSE Seminar Hall",
    organizer: "ACM Student Chapter",
    description: "",
    maxCapacity: 120,
    badgeColor: "bg-neutral-100 text-neutral-800 border-neutral-200",
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;

    const newEv: EventItem = {
      ...formData,
      id: `evt-${Date.now()}`,
      registrations: 0,
      status: "Upcoming",
    };

    setEventList([newEv, ...eventList]);
    setIsAddModalOpen(false);
    setFormData((prev) => ({ ...prev, title: "", description: "" }));
  };

  return (
    <StaggerGroup className="space-y-6 font-sans text-neutral-800">
      <StaggerItem>
        <PageHeader
          breadcrumbs={[{ label: "Campus" }, { label: "Department Events & Seminars" }]}
          title="Department Events & Technical Seminars"
          subtitle="Hackathons, industry workshops, FDP symposiums, and visiting scholar guest lectures."
          meta={<Badge variant="brand">Academic Year 2026–27</Badge>}
          actions={
            activePortal !== "Student" ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddModalOpen(true)}
                icon={Plus}
              >
                Host Event
              </Button>
            ) : undefined
          }
        />
      </StaggerItem>

      <StaggerItem>
        {eventList.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No events scheduled"
            description="Host an upcoming seminar or hackathon for students."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {eventList.map((ev) => {
              const fillPercentage = Math.round((ev.registrations / ev.maxCapacity) * 100);
              return (
                <div
                  key={ev.id}
                  className="bento-card p-5 bg-surface flex flex-col justify-between gap-4 hover:border-brand-500/70 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="neutral">{ev.type}</Badge>
                      <StatusDot
                        variant={ev.status === "Upcoming" ? "success" : "brand"}
                        label={ev.status}
                      />
                    </div>

                    <h3 className="text-base font-serif font-medium text-neutral-900 mt-3 line-clamp-2">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
                      {ev.description}
                    </p>

                    <div className="mt-3 pt-3 border-t border-border-subtle space-y-1.5 text-xs text-neutral-600">
                      <div className="flex items-center gap-2 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span>{ev.date}</span>
                      </div>
                      <div className="flex items-center gap-2 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span>{ev.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                        <span className="truncate">{ev.venue}</span>
                      </div>
                      <div className="text-neutral-500 text-[11px]">
                        Organized by:{" "}
                        <strong className="text-neutral-800 font-medium">{ev.organizer}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border-subtle space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1.5">
                        <span>Seats booked</span>
                        <span className="font-mono text-brand-700 font-semibold tabular-nums">
                          {ev.registrations} / {ev.maxCapacity} ({fillPercentage}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                        <div
                          className="h-full bg-brand-600 rounded-full transition-all"
                          style={{ width: `${Math.min(100, fillPercentage)}%` }}
                        />
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="primary"
                      className="w-full"
                      onClick={() => registerForEvent(ev.id)}
                    >
                      Register for Pass
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </StaggerItem>

      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Host Department Event"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <FormField label="Event Title" required>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. AI Agents & LLM Hackathon"
                className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Event Type">
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value as EventItem["type"] })
                  }
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                >
                  <option value="Hackathon">Hackathon</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Seminar">Seminar / Keynote</option>
                  <option value="FDP">Faculty Dev Program (FDP)</option>
                  <option value="Contest">Coding Contest</option>
                </select>
              </FormField>

              <FormField label="Capacity">
                <input
                  type="number"
                  value={formData.maxCapacity}
                  onChange={(e) => setFormData({ ...formData, maxCapacity: Number(e.target.value) })}
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface tabular-nums outline-none focus:border-brand-600"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Date" required>
                <input
                  type="text"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  placeholder="e.g. Oct 15, 2026"
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                />
              </FormField>

              <FormField label="Time" required>
                <input
                  type="text"
                  required
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  placeholder="09:00 AM - 05:00 PM"
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface tabular-nums outline-none focus:border-brand-600"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormField label="Venue" required>
                <input
                  type="text"
                  required
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  placeholder="e.g. Visvesvaraya Hall"
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                />
              </FormField>

              <FormField label="Organizer Club / Body">
                <input
                  type="text"
                  value={formData.organizer}
                  onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                  placeholder="e.g. IEEE Student Chapter"
                  className="w-full h-9 px-3 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600"
                />
              </FormField>
            </div>

            <FormField label="Description & Agenda">
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Outline topics, mentors, and eligibility..."
                className="w-full p-2.5 border border-neutral-300 rounded-[8px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 leading-relaxed"
              />
            </FormField>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-border-subtle">
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => setIsAddModalOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Host Event
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </StaggerGroup>
  );
}
