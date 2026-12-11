import {
  Flame,
  Zap,
  CalendarCheck,
  Footprints,
  Trophy,
  Users,
  Award,
} from 'lucide-react';

const ICON_MAP = {
  Flame,
  Zap,
  CalendarCheck,
  Footprints,
  Trophy,
  Users,
  Award,
};

const BadgeIcon = ({ name, className = 'h-5 w-5' }) => {
  const Icon = ICON_MAP[name] || Award;
  return <Icon className={className} />;
};

export default BadgeIcon;
