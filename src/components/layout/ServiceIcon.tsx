import {
  Award,
  Camera,
  CreditCard,
  FilePenLine,
  Files,
  FileText,
  FileUser,
  IdCard,
  Image,
  LayoutGrid,
  MailOpen,
  Receipt,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

const ICON_MAP = {
  ScrollText,
  IdCard,
  CreditCard,
  FileUser,
  MailOpen,
  SlidersHorizontal,
  Camera,
  Award,
  Files,
  FilePenLine,
  Receipt,
  LayoutGrid,
  FileText,
  Image,
  Sparkles,
};

export function ServiceIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Sparkles;
  return <Icon className={className} />;
}
