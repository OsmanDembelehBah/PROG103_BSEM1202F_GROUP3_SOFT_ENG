import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useListEvents, useCreateEvent, useDeleteEvent,
  getListEventsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Plus, Trash2, ChevronLeft, ChevronRight, CalendarDays, Clock, Loader2 } from "lucide-react";

type Event = { id: number; title: string; description?: string | null; startDate: string; endDate?: string | null; allDay: boolean; recurring: boolean };

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export default function CalendarPage() {
  const qc = useQueryClient();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState<number | null>(today.getDate());
  const [showDialog, setShowDialog] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", startDate: "", endDate: "", allDay: false });

  const { data: events = [], isLoading } = useListEvents();
  const createEvent = useCreateEvent({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListEventsQueryKey() }); setShowDialog(false); } } });
  const deleteEvent = useDeleteEvent({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListEventsQueryKey() }) } });

  const typedEvents = events as Event[];

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  function prevMonth() { if (month === 0) { setYear(y => y - 1); setMonth(11); } else { setMonth(m => m - 1); } }
  function nextMonth() { if (month === 11) { setYear(y => y + 1); setMonth(0); } else { setMonth(m => m + 1); } }

  function eventsForDay(day: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return typedEvents.filter(e => e.startDate?.startsWith(dateStr));
  }

  const selectedDateStr = selected ? `${year}-${String(month + 1).padStart(2, "0")}-${String(selected).padStart(2, "0")}` : null;
  const selectedEvents = selectedDateStr ? typedEvents.filter(e => e.startDate?.startsWith(selectedDateStr)) : [];

  function openNewForDay(day: number) {
    const d = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setForm({ title: "", description: "", startDate: `${d}T09:00`, endDate: `${d}T10:00`, allDay: false });
    setShowDialog(true);
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
            <p className="text-muted-foreground">Schedule events and manage your time.</p>
          </div>
          <Button onClick={() => { setForm({ title: "", description: "", startDate: "", endDate: "", allDay: false }); setShowDialog(true); }} className="gap-2">
            <Plus className="h-4 w-4" /> Add Event
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar grid */}
          <div className="lg:col-span-2">
            <Card className="border-white/10 bg-white/5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{MONTHS[month]} {year}</CardTitle>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {DAYS.map(d => <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
                    const isSelected = day === selected;
                    const dayEvents = eventsForDay(day);
                    return (
                      <button
                        key={day}
                        onClick={() => { setSelected(day); }}
                        onDoubleClick={() => openNewForDay(day)}
                        className={cn(
                          "aspect-square rounded-lg p-1 text-sm flex flex-col items-center transition-colors relative",
                          isToday && "ring-1 ring-primary",
                          isSelected ? "bg-primary text-white" : "hover:bg-white/10 text-foreground"
                        )}
                      >
                        <span className="font-medium">{day}</span>
                        {dayEvents.length > 0 && (
                          <div className="flex gap-0.5 mt-0.5">
                            {dayEvents.slice(0, 3).map((_, ei) => (
                              <div key={ei} className={cn("w-1 h-1 rounded-full", isSelected ? "bg-white" : "bg-primary")} />
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Selected day events */}
          <div>
            <Card className="border-white/10 bg-white/5 h-full">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  {selected ? `${MONTHS[month]} ${selected}, ${year}` : "Select a day"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
                ) : selectedEvents.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground text-sm mb-3">No events for this day</p>
                    {selected && <Button size="sm" variant="outline" className="border-white/10" onClick={() => openNewForDay(selected)}>Add Event</Button>}
                  </div>
                ) : (
                  <ScrollArea className="h-64">
                    <div className="space-y-2">
                      {selectedEvents.map(e => (
                        <div key={e.id} className="p-3 rounded-lg bg-white/5 border border-white/10 group">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium">{e.title}</p>
                              {e.description && <p className="text-xs text-muted-foreground mt-0.5">{e.description}</p>}
                              {!e.allDay && e.startDate && (
                                <div className="flex items-center gap-1 mt-1">
                                  <Clock className="h-3 w-3 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground">{e.startDate.slice(11, 16)}{e.endDate ? ` – ${e.endDate.slice(11, 16)}` : ""}</span>
                                </div>
                              )}
                              {e.allDay && <Badge className="mt-1 text-xs bg-blue-500/20 text-blue-400 border-blue-500/30">All day</Badge>}
                            </div>
                            <Button size="icon" variant="ghost" className="h-6 w-6 opacity-0 group-hover:opacity-100 hover:text-red-400 shrink-0" onClick={() => deleteEvent.mutate({ id: e.id })}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Upcoming events */}
        <Card className="border-white/10 bg-white/5">
          <CardHeader><CardTitle className="text-sm">All Upcoming Events</CardTitle></CardHeader>
          <CardContent>
            {typedEvents.length === 0 ? (
              <p className="text-center text-muted-foreground text-sm py-6">No events scheduled.</p>
            ) : (
              <div className="space-y-2">
                {typedEvents.slice().sort((a, b) => a.startDate.localeCompare(b.startDate)).map(e => (
                  <div key={e.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      <div>
                        <p className="text-sm font-medium">{e.title}</p>
                        <p className="text-xs text-muted-foreground">{e.startDate?.slice(0, 10)} {!e.allDay && e.startDate?.slice(11, 16)}</p>
                      </div>
                    </div>
                    <Button size="icon" variant="ghost" className="h-7 w-7 hover:text-red-400" onClick={() => deleteEvent.mutate({ id: e.id })}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle>New Event</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <Input placeholder="Event title" value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} className="bg-white/5 border-white/10" />
            <Input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} className="bg-white/5 border-white/10" />
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-muted-foreground mb-1 block">Start</label><Input type="datetime-local" value={form.startDate} onChange={(e) => setForm(p => ({ ...p, startDate: e.target.value }))} className="bg-white/5 border-white/10" /></div>
              <div><label className="text-xs text-muted-foreground mb-1 block">End</label><Input type="datetime-local" value={form.endDate} onChange={(e) => setForm(p => ({ ...p, endDate: e.target.value }))} className="bg-white/5 border-white/10" /></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="border-white/10" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={() => createEvent.mutate({ data: { title: form.title, description: form.description || undefined, startDate: form.startDate, endDate: form.endDate || undefined, allDay: form.allDay, recurring: false } })} disabled={!form.title || !form.startDate || createEvent.isPending}>
              {createEvent.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}