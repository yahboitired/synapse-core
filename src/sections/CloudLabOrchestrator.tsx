import { useState } from 'react';
import { Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { useAppStore } from '@/store';
import { Badge } from '@/components/Badge';
import { cn } from '@/utils/cn';

export function CloudLabOrchestrator() {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [protocolInput, setProtocolInput] = useState(
    'Perform PCR amplification with initial denaturation at 95°C for 5 minutes, followed by 35 cycles of 95°C for 30 seconds, 55°C for 30 seconds, and 72°C for 1 minute.'
  );
  const [translatedOutput, setTranslatedOutput] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const { calendarEvents } = useAppStore();

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

  const queue = [
    { name: 'Cell Viability Test', priority: 'high', resources: '2 CPU, 4GB RAM' },
    { name: 'Protein Quantification', priority: 'medium', resources: '1 CPU, 2GB RAM' },
    { name: 'DNA Extraction', priority: 'low', resources: '4 CPU, 8GB RAM' },
    { name: 'Western Blot Analysis', priority: 'medium', resources: '2 CPU, 4GB RAM' },
  ];

  const handleTranslate = () => {
    setIsTranslating(true);
    setTimeout(() => {
      setTranslatedOutput(`1. SET_TEMP(95)
2. WAIT(300)
3. FOR i IN RANGE(35):
   4. SET_TEMP(95); WAIT(30)
   5. SET_TEMP(55); WAIT(30)
   6. SET_TEMP(72); WAIT(60)
7. END`);
      setIsTranslating(false);
    }, 1500);
  };

  const moveQueueItem = (index: number, direction: 'up' | 'down') => {
    // This would update the queue in a real implementation
    console.log('Moving item', index, direction);
  };

  return (
    <div className="space-y-8 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-semibold text-charcoal-700 gold-accent pb-2">
            Cloud Lab Orchestrator
          </h2>
          <p className="text-charcoal-400 mt-3">Experiment scheduling and protocol translation</p>
        </div>
        <button className="btn-premium flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Schedule Experiment
        </button>
      </div>

      {/* Calendar */}
      <div className="premium-card p-8">
        <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
          Experiment Schedule
        </h3>
        <div className="overflow-x-auto">
          <div className="grid grid-cols-8 gap-3 min-w-max">
            <div className="text-sm text-charcoal-400 py-3 font-medium">Time</div>
            {days.map((day, index) => (
              <div
                key={day}
                className={cn(
                  'text-center text-sm font-medium py-3 cursor-pointer transition-colors',
                  selectedDay === index
                    ? 'text-gold'
                    : 'text-charcoal-600 hover:text-gold'
                )}
                onClick={() => setSelectedDay(selectedDay === index ? null : index)}
              >
                {day}
              </div>
            ))}
            {hours.map((hour) => (
              <div key={hour} className="contents">
                <div className="text-xs text-charcoal-400 py-4">{hour}:00</div>
                {days.map((_, dayIndex) => {
                  const event = calendarEvents.find(
                    (e) => e.day === dayIndex && e.start === hour
                  );
                  return (
                    <div
                      key={`${hour}-${dayIndex}`}
                      className={cn(
                        'border border-cream-300 min-h-[70px] w-28 relative bg-white/50 rounded-lg transition-colors',
                        selectedDay === dayIndex && 'bg-gold/5'
                      )}
                    >
                      {event && (
                        <div
                          className={cn(
                            'absolute inset-x-1 top-1 bg-opacity-20 border border-current rounded-lg p-2 text-xs cursor-pointer hover:bg-opacity-30 transition-colors',
                            event.color
                          )}
                        >
                          <p className="font-medium truncate text-charcoal-700">
                            {event.title}
                          </p>
                          <p className="text-xs opacity-70 text-charcoal-500">
                            {event.duration}h
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-2 gap-8">
        {/* Protocol Translation */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            Protocol Translation
          </h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-charcoal-600 mb-2">
                Protocol Description
              </label>
              <textarea
                className="input-premium w-full h-28 resize-none"
                placeholder="Describe your protocol in natural language..."
                value={protocolInput}
                onChange={(e) => setProtocolInput(e.target.value)}
              />
            </div>
            <button
              onClick={handleTranslate}
              disabled={isTranslating}
              className="btn-premium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isTranslating ? 'Translating...' : 'Translate Protocol'}
            </button>
            {translatedOutput && (
              <div className="bg-charcoal-800 rounded-xl p-5 font-mono text-sm animate-in fade-in slide-in-from-top-2">
                <p className="text-gold-light mb-3">// Translated Instructions</p>
                <pre className="text-cream-200 whitespace-pre-wrap">{translatedOutput}</pre>
              </div>
            )}
          </div>
        </div>

        {/* Experiment Queue */}
        <div className="premium-card p-6">
          <h3 className="text-xl font-serif font-semibold text-charcoal-700 mb-6">
            Experiment Queue
          </h3>
          <div className="space-y-4">
            {queue.map((item, index) => (
              <div
                key={item.name}
                className="flex items-center justify-between p-4 bg-cream-50 rounded-xl border border-cream-200"
              >
                <div>
                  <p className="text-sm text-charcoal-700 font-medium">{item.name}</p>
                  <p className="text-xs text-charcoal-400 mt-1">{item.resources}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    variant={
                      item.priority === 'high'
                        ? 'red'
                        : item.priority === 'medium'
                        ? 'amber'
                        : 'silver'
                    }
                  >
                    {item.priority}
                  </Badge>
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => moveQueueItem(index, 'up')}
                      disabled={index === 0}
                      className="p-1 hover:bg-white rounded transition-colors disabled:opacity-30"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveQueueItem(index, 'down')}
                      disabled={index === queue.length - 1}
                      className="p-1 hover:bg-white rounded transition-colors disabled:opacity-30"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}