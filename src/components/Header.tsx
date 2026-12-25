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
} from 'lucide-react';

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
    description: 'Explore Indian companies and LLPs on FileSure',
    href: 'https://www.filesure.in/',
    active: false,
    icon: Building2,
  },
  {
    name: 'MCA Compliance Check',
    description: 'Monitor filing history and director records',
    href: 'https://www.filesure.in/',
    active: false,
    icon: Scale,
  },
];

export function Header() {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E6DF] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Branding + Nav */}
        <div className="flex items-center gap-8">
          <a
            href="https://www.filesure.in/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 focus:outline-none"
            aria-label="FileSure Home"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#123D32] text-white shadow-xs">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M6 4.5C6 3.67157 6.67157 3 7.5 3H16.5C17.3284 3 18 3.67157 18 4.5V7H9V10.5H15.5V13.5H9V21H6V4.5Z"
                  fill="currentColor"
                />
                <circle cx="17" cy="17.5" r="2.5" fill="#7ED3B2" />
              </svg>
            </div>
            <span className="font-[DM_Sans,Inter,sans-serif] text-[19px] font-semibold tracking-tight text-[#123D32]">
              FileSure
            </span>
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#4A5752] transition-colors hover:bg-[#F1F3EE] hover:text-[#17211E]"
            >
              <Search className="h-3.5 w-3.5" />
              Search
            </a>
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#4A5752] transition-colors hover:bg-[#F1F3EE] hover:text-[#17211E]"
            >
              Research
            </a>
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#4A5752] transition-colors hover:bg-[#F1F3EE] hover:text-[#17211E]"
            >
              API
            </a>

            {/* Tools Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setToolsOpen((prev) => !prev)}
                aria-expanded={toolsOpen}
                className="flex items-center gap-1 rounded-lg bg-[#E7F3EE] px-3 py-2 text-sm font-medium text-[#123D32] transition-colors hover:bg-[#D9ECE4]"
              >
                Tools
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${toolsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {toolsOpen && (
                <div className="absolute left-0 top-full mt-2 w-76 rounded-xl border border-[#E2E6DF] bg-white p-2 shadow-lg shadow-[#123D32]/5">
                  {TOOLS_MENU.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.name}
                        href={item.href}
                        target={item.active ? undefined : '_blank'}
                        rel={item.active ? undefined : 'noreferrer'}
                        onClick={() => setToolsOpen(false)}
                        className={`flex items-start gap-3 rounded-lg p-2.5 transition-colors ${
                          item.active
                            ? 'bg-[#E7F3EE]/70 text-[#123D32]'
                            : 'text-[#17211E] hover:bg-[#F7F8F5]'
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                            item.active
                              ? 'border-[#C5DFD4] bg-white text-[#123D32]'
                              : 'border-[#E2E6DF] bg-[#F7F8F5] text-[#4A5752]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-sm font-medium">{item.name}</span>
                            {item.active ? (
                              <Check className="h-3.5 w-3.5 text-[#123D32]" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#6C7873]" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#6C7873]">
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
              href="#how-it-works"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#4A5752] transition-colors hover:bg-[#F1F3EE] hover:text-[#17211E]"
            >
              Resources
            </a>
          </nav>
        </div>

        {/* Right: Auth CTAs */}
        <div className="hidden items-center gap-3 lg:flex">
          <a
            href="https://www.filesure.in/"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#17211E] transition-colors hover:bg-[#F1F3EE]"
          >
            Login
          </a>
          <a
            href="https://www.filesure.in/"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-[#123D32] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#0E3128]"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E6DF] bg-white text-[#17211E] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2E6DF] bg-white px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#4A5752] hover:bg-[#F7F8F5]"
            >
              Search
            </a>
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#4A5752] hover:bg-[#F7F8F5]"
            >
              Research
            </a>
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#4A5752] hover:bg-[#F7F8F5]"
            >
              API
            </a>
            <a
              href="#checker"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#E7F3EE] px-3 py-2.5 text-sm font-medium text-[#123D32]"
            >
              Tools — CIN &amp; LLPIN Checker
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#4A5752] hover:bg-[#F7F8F5]"
            >
              Resources
            </a>
          </nav>
          <div className="mt-4 flex gap-2 border-t border-[#E2E6DF] pt-4">
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noreferrer"
              className="flex-1 rounded-lg border border-[#E2E6DF] px-4 py-2.5 text-center text-sm font-medium text-[#17211E]"
            >
              Login
            </a>
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noreferrer"
              className="flex-1 rounded-lg bg-[#123D32] px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
