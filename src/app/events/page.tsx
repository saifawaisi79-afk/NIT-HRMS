"use client";

import React, { useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle,
  Plus,
  Award,
} from "lucide-react";
import { useDepartment } from "@/context/DepartmentContext";
import { EventItem } from "@/lib/data/cse-demo-data";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export default function EventsPage() {
  const { events, registerForEvent } = useDepartment();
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
  };

  return (
    <div className="space-y-5 animate-fade-in text-neutral-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Department Events & Seminars", href: "/events" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="page-title text-neutral-900">
              Department Events &amp; Technical Seminars
            </h1>
            <Badge variant="brand">Academic Year 2026-27</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Hackathons, industry workshops, FDP symposiums, and visiting scholar guest lectures
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          className="self-start sm:self-auto shrink-0"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Host Event
        </Button>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {eventList.map((ev) => {
          const fillPercentage = Math.round((ev.registrations / ev.maxCapacity) * 100);
          return (
            <div
              key={ev.id}
              className="p-4 rounded-[10px] bg-surface border border-neutral-200 hover:border-neutral-300 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="neutral">{ev.type}</Badge>
                  <Badge variant="success" dot>
                    {ev.status}
                  </Badge>
                </div>

                <h3 className="card-title text-neutral-900 mt-2.5 line-clamp-2">{ev.title}</h3>
                <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">{ev.description}</p>

                <div className="mt-3 pt-2.5 border-t border-neutral-100 space-y-1.5 text-xs text-neutral-600">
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
                    Organized by: <strong className="text-neutral-800 font-medium">{ev.organizer}</strong>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2.5 border-t border-neutral-100">
                <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500 mb-1.5">
                  <span>Seats Booked</span>
                  <span className="text-brand-700 font-semibold tabular-nums">
                    {ev.registrations} / {ev.maxCapacity} ({fillPercentage}%)
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-neutral-100 overflow-hidden mb-3">
                  <div
                    className="h-full bg-brand-600 rounded-full transition-all"
                    style={{ width: `${Math.min(100, fillPercentage)}%` }}
                  />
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

      {eventList.length === 0 && (
        <EmptyState
          icon={Calendar}
          title="No events scheduled"
          description="Host an upcoming seminar or hackathon for students."
        />
      )}

      {/* Host Event Modal */}
      {isAddModalOpen && (
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Host Department Event"
          size="md"
        >
          <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-neutral-700 font-medium mb-1">Event Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. AI Agents & LLM Hackathon"
                className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Event Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                >
                  <option value="Hackathon">Hackathon</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Seminar">Seminar / Keynote</option>
                  <option value="FDP">Faculty Dev Program (FDP)</option>
                  <option value="Contest">Coding Contest</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Capacity</label>
                <input
                  type="number"
                  value={formData.maxCapacity}
                  onChange={(e) => setFormData({ ...formData, maxCapacity: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface tabular-nums outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Date</label>
                <input
                  type="text"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  placeholder="e.g. Oct 15, 2026"
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Time</label>
                <input
                  type="text"
                  required
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  placeholder="09:00 AM - 05:00 PM"
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface tabular-nums outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">Venue</label>
                <input
                  type="text"
                  required
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  placeholder="e.g. Visvesvaraya Hall"
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">Organizer Club / Body</label>
                <input
                  type="text"
                  value={formData.organizer}
                  onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                  placeholder="e.g. IEEE Student Chapter"
                  className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] placeholder:text-neutral-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-700 font-medium mb-1">Description &amp; Agenda</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Outline topics, mentors, and eligibility..."
                className="w-full px-3 py-2 border border-neutral-200 rounded-[6px] text-xs text-neutral-900 bg-surface outline-none focus:border-brand-600 focus:shadow-[var(--focus-ring)] leading-relaxed placeholder:text-neutral-400"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-neutral-200">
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
    </div>
  );
}
