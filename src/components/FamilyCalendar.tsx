import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Plus, Trash2, X } from 'lucide-react';

interface FamilyEvent {
  id: string;
  family_id: string;
  created_by: string;
  title: string;
  description: string | null;
  event_date: string;
  event_time: string | null;
  created_at: string;
}

interface FamilyCalendarProps {
  familyId: string;
}

export function FamilyCalendar({ familyId }: FamilyCalendarProps) {
  const { user } = useAuth();
  const [events, setEvents] = useState<FamilyEvent[]>([]);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    event_date: '',
    event_time: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, [familyId]);

  async function loadEvents() {
    try {
      const { data, error } = await supabase
        .from('family_events')
        .select('*')
        .eq('family_id', familyId)
        .order('event_date', { ascending: true })
        .order('event_time', { ascending: true });

      if (error) throw error;
      setEvents(data || []);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddEvent() {
    if (!user || !newEvent.title || !newEvent.event_date) return;

    try {
      const { error } = await supabase.from('family_events').insert({
        family_id: familyId,
        created_by: user.id,
        title: newEvent.title,
        description: newEvent.description || null,
        event_date: newEvent.event_date,
        event_time: newEvent.event_time || null,
      });

      if (error) throw error;

      setNewEvent({ title: '', description: '', event_date: '', event_time: '' });
      setShowAddEvent(false);
      loadEvents();
    } catch (error) {
      console.error('Error adding event:', error);
      alert('Failed to add event. Please try again.');
    }
  }

  async function handleDeleteEvent(eventId: string) {
    if (!confirm('Are you sure you want to delete this event?')) return;

    try {
      const { error } = await supabase
        .from('family_events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;
      loadEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Failed to delete event. Please try again.');
    }
  }

  function formatDate(dateStr: string) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function formatTime(timeStr: string | null) {
    if (!timeStr) return null;
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  }

  function groupEventsByMonth() {
    const grouped: { [key: string]: FamilyEvent[] } = {};

    events.forEach((event) => {
      const date = new Date(event.event_date);
      const monthKey = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(event);
    });

    return grouped;
  }

  const groupedEvents = groupEventsByMonth();

  if (loading) {
    return <div className="text-warm-pink-600">Loading calendar...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-warm-pink-600" />
          <h3 className="text-lg font-semibold text-warm-pink-700">Family Calendar</h3>
        </div>
        <button
          onClick={() => setShowAddEvent(!showAddEvent)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-warm-pink-500 to-warm-orange-500 hover:from-warm-pink-600 hover:to-warm-orange-600 text-white rounded-xl transition shadow-md text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      {showAddEvent && (
        <div className="bg-warm-pink-50 rounded-xl p-4 border-2 border-warm-pink-200 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-warm-pink-700">New Event</h4>
            <button
              onClick={() => setShowAddEvent(false)}
              className="text-warm-pink-400 hover:text-warm-pink-600 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <input
            type="text"
            value={newEvent.title}
            onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
            placeholder="Event title"
            className="w-full px-4 py-2 border-2 border-warm-pink-200 rounded-xl focus:outline-none focus:border-warm-pink-400 bg-white"
          />
          <textarea
            value={newEvent.description}
            onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
            placeholder="Description (optional)"
            rows={2}
            className="w-full px-4 py-2 border-2 border-warm-pink-200 rounded-xl focus:outline-none focus:border-warm-pink-400 bg-white resize-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-warm-pink-700 mb-1">Date</label>
              <input
                type="date"
                value={newEvent.event_date}
                onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                className="w-full px-3 py-2 border-2 border-warm-pink-200 rounded-xl focus:outline-none focus:border-warm-pink-400 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-warm-pink-700 mb-1">Time (optional)</label>
              <input
                type="time"
                value={newEvent.event_time}
                onChange={(e) => setNewEvent({ ...newEvent, event_time: e.target.value })}
                className="w-full px-3 py-2 border-2 border-warm-pink-200 rounded-xl focus:outline-none focus:border-warm-pink-400 bg-white text-sm"
              />
            </div>
          </div>
          <button
            onClick={handleAddEvent}
            disabled={!newEvent.title || !newEvent.event_date}
            className="w-full bg-gradient-to-r from-warm-pink-500 to-warm-orange-500 hover:from-warm-pink-600 hover:to-warm-orange-600 text-white font-medium py-2 px-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add Event
          </button>
        </div>
      )}

      {events.length === 0 ? (
        <div className="text-center py-8 text-warm-pink-400">
          <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No events scheduled yet</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedEvents).map(([month, monthEvents]) => (
            <div key={month}>
              <h4 className="text-sm font-semibold text-warm-orange-600 mb-3">{month}</h4>
              <div className="space-y-2">
                {monthEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white border-2 border-warm-pink-100 rounded-xl p-4 hover:shadow-md transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h5 className="font-semibold text-warm-pink-700">{event.title}</h5>
                        </div>
                        {event.description && (
                          <p className="text-sm text-warm-orange-600 mb-2">{event.description}</p>
                        )}
                        <div className="flex items-center gap-3 text-xs text-warm-pink-500">
                          <span>{formatDate(event.event_date)}</span>
                          {event.event_time && <span>{formatTime(event.event_time)}</span>}
                        </div>
                      </div>
                      {event.created_by === user?.id && (
                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-warm-pink-400 hover:text-red-500 transition p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
