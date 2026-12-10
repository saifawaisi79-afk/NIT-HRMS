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
    badgeColor: "bg-slate-100 text-slate-800 border-slate-200",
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
    <div className="space-y-5 animate-fade-in text-slate-800">
      <Breadcrumbs items={[{ label: "Operations" }, { label: "Department Events & Seminars", href: "/events" }]} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Department Events &amp; Technical Seminars
            </h1>
            <Badge variant="brand">Academic Year 2026-27</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Hackathons, industry workshops, FDP symposiums, and visiting scholar guest lectures
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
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
              className="p-4 rounded-lg bg-white border border-slate-200 hover:border-slate-300 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="neutral">{ev.type}</Badge>
                  <Badge variant="success" dot>
                    {ev.status}
                  </Badge>
                </div>

                <h3 className="font-bold text-sm text-slate-900 mt-2 line-clamp-2">{ev.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ev.description}</p>

                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{ev.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{ev.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{ev.venue}</span>
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    Organized by: <strong className="text-slate-700 font-medium">{ev.organizer}</strong>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2.5 border-t border-slate-100">
                <div className="flex items-center justify-between text-[10px] font-medium text-slate-500 mb-1">
                  <span>Seats Booked</span>
                  <span className="text-brand font-bold tabular-nums">
                    {ev.registrations} / {ev.maxCapacity} ({fillPercentage}%)
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden mb-3">
                  <div
                    className="h-full bg-brand rounded-full transition-all"
                    style={{ width: `${fillPercentage}%` }}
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
              <label className="block text-slate-700 font-medium mb-1">Event Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. AI Agents & LLM Hackathon"
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Event Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs bg-white outline-none focus:border-slate-500"
                >
                  <option value="Hackathon">Hackathon</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Seminar">Seminar / Keynote</option>
                  <option value="FDP">Faculty Dev Program (FDP)</option>
                  <option value="Contest">Coding Contest</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Capacity</label>
                <input
                  type="number"
                  value={formData.maxCapacity}
                  onChange={(e) => setFormData({ ...formData, maxCapacity: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Date</label>
                <input
                  type="text"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  placeholder="e.g. Oct 15, 2026"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Time</label>
                <input
                  type="text"
                  required
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  placeholder="09:00 AM - 05:00 PM"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Venue</label>
                <input
                  type="text"
                  required
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  placeholder="e.g. Visvesvaraya Hall"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Organizer Club / Body</label>
                <input
                  type="text"
                  value={formData.organizer}
                  onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                  placeholder="e.g. IEEE Student Chapter"
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">Description &amp; Agenda</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Outline topics, mentors, and eligibility..."
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded text-xs outline-none focus:border-slate-500"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200">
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
