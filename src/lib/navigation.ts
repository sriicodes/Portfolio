
import {
  MessageSquarePlus,
  Search,
  LayoutGrid,
  GitBranch,
  Camera,
  AtSign,
} from "lucide-react";

export const navigationItems = [
  {
    label: "New chat",
    href: "/chat",
    icon: MessageSquarePlus,
  },
  {
    label: "Side projects",
    href: "/projects",
    icon: LayoutGrid,
  },
  {
    label: "Experience",
    href: "/experience",
    icon: GitBranch,
  },
  {
    label: "Photography",
    href: "/photography",
    icon: Camera,
  },
  {
    label: "Contact",
    href: "/contact",
    icon: AtSign,
  },
];

export { Search };
