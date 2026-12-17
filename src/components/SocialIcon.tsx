import {
  Facebook,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  Phone,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import type { SocialLink } from "@/types/portfolio";

const ICONS: Record<SocialLink["icon"], LucideIcon> = {
  mail: Mail,
  globe: Globe,
  linkedin: Linkedin,
  github: Github,
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  phone: Phone,
};

export default function SocialIcon({ icon, className }: { icon: SocialLink["icon"]; className?: string }) {
  const Icon = ICONS[icon];
  return <Icon className={className} aria-hidden />;
}
