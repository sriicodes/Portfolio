
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageSquarePlus,
  Search,
  LayoutGrid,
  GitBranch,
  Camera,
  AtSign,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Sun,
  Code2,
  BriefcaseBusiness,
  Mail,
} from "lucide-react";

const navigationItems = [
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

export default function Sidebar() {
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setSearchOpen(true);
        setSettingsOpen(false);
      }

      if (event.key === "Escape") {
        setSearchOpen(false);
        setSettingsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () =>
      window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Automatically focus search input
  useEffect(() => {
    if (searchOpen) {
      searchRef.current?.focus();
    }
  }, [searchOpen]);

  const filteredItems = navigationItems.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside
      className={`sidebar ${
        collapsed ? "sidebar-collapsed" : ""
      }`}
    >
      {/* Logo and collapse button */}
      <div className="sidebar-header">
        {!collapsed && (
          <Link href="/" className="sidebar-logo">
            SS<span>.</span>
          </Link>
        )}

        <button
          className="icon-button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle sidebar"
        >
          {collapsed ? (
            <PanelLeftOpen size={19} />
          ) : (
            <PanelLeftClose size={19} />
          )}
        </button>
      </div>

      {/* Main navigation */}
      <div className="sidebar-navigation">

        {/* New chat */}
        <Link
          href="/chat"
          className={`nav-item nav-new-chat ${
            pathname === "/chat" ? "nav-active" : ""
          }`}
          title={collapsed ? "New chat" : undefined}
        >
          <MessageSquarePlus size={19} />
          {!collapsed && <span>New chat</span>}
        </Link>

        {/* Search */}
        <button
          className={`nav-item nav-search ${
            searchOpen ? "nav-active" : ""
          }`}
          onClick={() => {
            setSearchOpen(!searchOpen);
            setSearchQuery("");
            setSettingsOpen(false);
          }}
        >
          <Search size={19} />

          {!collapsed && (
            <>
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </>
          )}
        </button>

        {/* Search input */}
        {searchOpen && (
          <div className="sidebar-search">
            <input
              ref={searchRef}
              type="text"
              placeholder="Search pages..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
            />

            <button
              className="icon-button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="nav-divider" />

        {/* Page links */}
        <nav className="nav-links">
          {filteredItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.href ||
              pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${
                  isActive ? "nav-active" : ""
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={19} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}

          {searchOpen &&
            searchQuery.length > 0 &&
            filteredItems.length === 0 && (
              <p className="no-results">
                No pages found.
              </p>
            )}
        </nav>
      </div>

      {/* Bottom profile section */}
      <div className="sidebar-bottom">
        <div className="profile-section">

          <div className="profile-avatar">
            S
          </div>

          {!collapsed && (
            <div className="profile-details">
              <span className="profile-name">
                Srishti Sinha
              </span>

              <span className="profile-role">
                Software Developer
              </span>
            </div>
          )}

          <button
            className="icon-button settings-button"
            onClick={() => {
              setSettingsOpen(!settingsOpen);
              setSearchOpen(false);
            }}
            aria-label="Settings"
          >
            <Settings size={19} />
          </button>
        </div>

        {settingsOpen && (
  <div className="settings-panel">
       
    <p className="settings-menu-label">Find Srishti on</p>

    <a href="https://github.com/sriicodes" target="_blank" rel="noopener noreferrer">
      <Code2 size={19} />
      GitHub
    </a>

    <a href="https://www.linkedin.com/in/srishtisinha3006/" target="_blank" rel="noopener noreferrer">
      <BriefcaseBusiness size={19} />
      LinkedIn
    </a>

    <a href="https://vsco.co/srishtii-jpg/gallery" target="_blank" rel="noopener noreferrer">
      <Camera size={19} />
      VSCO
    </a>

    <a href="mailto:srishtiatwork25@gmail.com">
      <Mail size={19} />
      Email
    </a>
  </div>
)}
      </div>
    </aside>
  );
}
