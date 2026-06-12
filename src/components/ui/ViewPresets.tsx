import { Globe, Flag, Trophy, Heart, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ViewPresetKey = 'global' | 'start' | 'finish' | 'medical' | 'supply';

export interface ViewPreset {
  key: ViewPresetKey;
  label: string;
  icon: React.ReactNode;
  position?: [number, number, number];
  target?: [number, number, number];
}

interface ViewPresetsProps {
  activePreset?: ViewPresetKey | null;
  onChange?: (preset: ViewPresetKey, position?: [number, number, number], target?: [number, number, number]) => void;
  className?: string;
  presets?: ViewPreset[];
}

const defaultPresets: ViewPreset[] = [
  {
    key: 'global',
    label: '全局',
    icon: <Globe size={16} />,
    position: [0, 120, 200],
    target: [0, 0, 0],
  },
  {
    key: 'start',
    label: '起点',
    icon: <Flag size={16} />,
    position: [-180, 60, 80],
    target: [-180, 0, 0],
  },
  {
    key: 'finish',
    label: '终点',
    icon: <Trophy size={16} />,
    position: [180, 60, 80],
    target: [180, 0, 0],
  },
  {
    key: 'medical',
    label: '医疗区',
    icon: <Heart size={16} />,
    position: [0, 50, -100],
    target: [0, 0, -100],
  },
  {
    key: 'supply',
    label: '补给区',
    icon: <Package size={16} />,
    position: [0, 50, 100],
    target: [0, 0, 100],
  },
];

export default function ViewPresets({
  activePreset,
  onChange,
  className,
  presets = defaultPresets,
}: ViewPresetsProps) {
  const handleClick = (preset: ViewPreset) => {
    onChange?.(preset.key, preset.position, preset.target);
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-lg border border-blue-500/20 bg-[#0A1628]/80 p-1.5 backdrop-blur-xl',
        className
      )}
      style={{
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4), 0 0 30px rgba(24, 144, 255, 0.05)',
      }}
    >
      {presets.map((preset, index) => {
        const isActive = activePreset === preset.key;

        return (
          <button
            key={preset.key}
            onClick={() => handleClick(preset)}
            className={cn(
              'group relative flex flex-col items-center gap-1 rounded-md px-3 py-2 transition-all duration-300',
              isActive
                ? 'bg-blue-500/15 text-blue-400'
                : 'text-gray-400 hover:text-blue-300 hover:bg-white/5'
            )}
          >
            {isActive && (
              <span
                className="absolute inset-0 rounded-md border border-blue-500/40"
                style={{
                  boxShadow:
                    '0 0 12px rgba(24, 144, 255, 0.25), inset 0 0 12px rgba(24, 144, 255, 0.08)',
                }}
              />
            )}
            <span className="relative z-10 transition-transform group-hover:scale-110">
              {preset.icon}
            </span>
            <span
              className={cn(
                'relative z-10 text-[10px] font-medium transition-colors',
                isActive ? 'text-blue-400' : 'text-gray-500 group-hover:text-blue-300'
              )}
            >
              {preset.label}
            </span>
            {index < presets.length - 1 && (
              <span className="absolute right-0 top-1/2 h-5 w-px -translate-y-1/2 bg-blue-500/10" />
            )}
          </button>
        );
      })}
    </div>
  );
}
