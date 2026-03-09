import { useAppStore } from '@/store';
import { cn } from '@/utils/cn';
import type { Section } from '@/types';

const sections: { id: Section; name: string; icon: string }[] = [
  { id: 'admin', name: 'Administration', icon: '👥' },
  { id: 'research', name: 'Research Nexus', icon: '🌐' },
  { id: 'simulation', name: 'Simulation Core', icon: '⚡' },
  { id: 'cloud', name: 'Cloud Lab', icon: '☁️' },
  { id: 'hardware', name: 'Hardware', icon: '🔧' },
  { id: 'autonomous', name: 'Autonomous', icon: '🤖' },
];

export function Sidebar() {
  const { activeSection, sidebarCollapsed, setActiveSection, toggleSidebar } = useAppStore();

  return (
    <aside
      className={cn(
        'border-r border-cream-300 bg-white/40 backdrop-blur-lg transition-all duration-500 fixed left-0 top-20 bottom-0 z-40 overflow-y-auto',
        sidebarCollapsed ? 'w-20' : 'w-72'
      )}
    >
      <nav className="p-6 space-y-2">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={cn(
              'w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all nav-item',
              activeSection === section.id && 'active'
            )}
          >
            <span className="text-xl">{section.icon}</span>
            {!sidebarCollapsed && (
              <span className="text-sm font-medium text-charcoal-600">{section.name}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="absolute bottom-6 left-6">
        <button
          onClick={toggleSidebar}
          className="p-3 hover:bg-cream-100 rounded-xl transition-colors text-charcoal-400"
        >
          {sidebarCollapsed ? '→' : '←'}
        </button>
      </div>
    </aside>
  );
}