import { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Menu,
  Search,
  X,
  FileSearch,
  Building2,
  Scale,
  ArrowUpRight,
  Check,
  Calendar,
} from 'lucide-react';
import { FileSureLogo } from './FileSureLogo';

interface HeaderProps {
  onFocusSearch: () => void;
}

const TOOLS_MENU = [
  {
    name: 'CIN & LLPIN Checker',
    description: 'Bulk validate and decode Indian corporate identifiers',
    href: '#checker',
    active: true,
    icon: FileSearch,
  },
  {
    name: 'Company Search',
    description: 'Explore 3.5M+ Indian companies and LLPs on FileSure',
    href: 'https://www.filesure.in/',
    active: false,
    icon: Building2,
  },
  {
    name: 'MCA Compliance Check',
    description: 'Monitor filing history, charges and director records',
    href: 'https://www.filesure.in/',
    active: false,
    icon: Scale,
  },
];

export function Header({ onFocusSearch }: HeaderProps) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setToolsOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Nav */}
        <div className="flex items-center gap-7">
          <a
            href="https://www.filesure.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md focus-visible:outline-[#9E55A9]"
            aria-label="FileSure Home"
          >
            <FileSureLogo />
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-[#4B5565] transition-colors hover:bg-[#FAF9FB] hover:text-[#1D2433]"
            >
              Developers
              <ChevronDown className="h-3.5 w-3.5 text-[#6B7280]" />
            </a>

            {/* Free Tools Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setToolsOpen((prev) => !prev)}
                aria-expanded={toolsOpen}
                aria-haspopup="menu"
                className="flex items-center gap-1 rounded-lg bg-[#F6EFF7] px-3 py-2 text-sm font-medium text-[#6E327B] transition-colors hover:bg-[#EFE2F1]"
              >
                Free Tools
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${toolsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {toolsOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-2 w-76 rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-lg shadow-[#1D2433]/8"
                >
                  {TOOLS_MENU.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.name}
                        role="menuitem"
                        href={item.href}
                        target={item.active ? undefined : '_blank'}
                        rel={item.active ? undefined : 'noopener noreferrer'}
                        onClick={() => setToolsOpen(false)}
                        className={`flex items-start gap-3 rounded-lg p-2.5 transition-colors ${
                          item.active
                            ? 'bg-[#F6EFF7] text-[#6E327B]'
                            : 'text-[#1D2433] hover:bg-[#FAF9FB]'
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                            item.active
                              ? 'border-[#DFC7E4] bg-white text-[#9E55A9]'
                              : 'border-[#E5E7EB] bg-[#FAF9FB] text-[#4B5565]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-sm font-medium">{item.name}</span>
                            {item.active ? (
                              <Check className="h-3.5 w-3.5 text-[#9E55A9]" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#6B7280]" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#6B7280]">
                            {item.description}
                          </p>
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#4B5565] transition-colors hover:bg-[#FAF9FB] hover:text-[#1D2433]"
            >
              Pricing
            </a>
            <a
              href="#how-it-works"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#4B5565] transition-colors hover:bg-[#FAF9FB] hover:text-[#1D2433]"
            >
              How it works
            </a>
          </nav>
        </div>

        {/* Right: Search + Book a demo + Get Started */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <button
            type="button"
            onClick={onFocusSearch}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FAF9FB] px-3 py-1.5 text-sm text-[#6B7280] transition-colors hover:border-[#DFC7E4] hover:text-[#1D2433]"
            aria-label="Jump to search or input (Cmd+K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
            <kbd className="rounded border border-[#E5E7EB] bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-[#6B7280]">
              ⌘K
            </kbd>
          </button>

          <a
            href="https://www.filesure.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC7E4] bg-white px-3.5 py-1.5 text-sm font-medium text-[#6E327B] transition-colors hover:bg-[#F6EFF7]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#9E55A9]" />
            Book a demo
          </a>

          <a
            href="https://www.filesure.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#9E55A9] px-4 py-1.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#874192]"
          >
            Get Started
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#1D2433] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <a
              href="#checker"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#F6EFF7] px-3 py-2.5 text-sm font-medium text-[#6E327B]"
            >
              Free Tools — CIN &amp; LLPIN Checker
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5565] hover:bg-[#FAF9FB]"
            >
              How it works
            </a>
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5565] hover:bg-[#FAF9FB]"
            >
              Developers
            </a>
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#4B5565] hover:bg-[#FAF9FB]"
            >
              Pricing
            </a>
          </nav>
          <div className="mt-4 flex gap-2 border-t border-[#E5E7EB] pt-4">
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-lg border border-[#DFC7E4] px-4 py-2.5 text-center text-sm font-medium text-[#6E327B]"
            >
              Book a demo
            </a>
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-lg bg-[#9E55A9] px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
