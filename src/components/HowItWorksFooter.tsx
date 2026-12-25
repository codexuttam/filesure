import { ShieldAlert, ExternalLink } from 'lucide-react';

export function HowItWorksFooter() {
  return (
    <footer
      id="how-it-works"
      className="mt-14 border-t border-[#E2E6DF] bg-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="font-[DM_Sans,Inter,sans-serif] text-xl font-semibold text-[#17211E]">
            How it works
          </h2>
          <p className="mt-1 text-sm text-[#6C7873]">
            Reference guide to Indian CIN and LLPIN formats used by the Ministry of Corporate
            Affairs (MCA).
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* CIN Structure */}
          <div className="rounded-2xl border border-[#E2E6DF] bg-[#F9FAF7] p-5">
            <h3 className="text-sm font-semibold text-[#17211E]">CIN Structure (21 characters)</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4A5752]">
              Every Indian company is assigned a 21-character Corporate Identification Number
              encoding six distinct attributes:
            </p>
            <div className="mt-3.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
              {[
                { seg: 'U', desc: 'Listing' },
                { seg: '72900', desc: 'NIC' },
                { seg: 'KA', desc: 'State' },
                { seg: '2021', desc: 'Year' },
                { seg: 'PTC', desc: 'Type' },
                { seg: '148291', desc: 'ROC No.' },
              ].map((item) => (
                <div
                  key={item.desc}
                  className="rounded-md border border-[#DCE1D9] bg-white px-2 py-1 text-center"
                >
                  <div className="font-semibold text-[#123D32]">{item.seg}</div>
                  <div className="font-sans text-[10px] text-[#6C7873]">{item.desc}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-[#6C7873]">
              Listing is <code className="font-mono text-[#17211E]">L</code> (Listed) or{' '}
              <code className="font-mono text-[#17211E]">U</code> (Unlisted). Unknown 3-letter
              company-type codes trigger a notice rather than a hard format failure.
            </p>
          </div>

          {/* LLPIN Structure */}
          <div className="rounded-2xl border border-[#E2E6DF] bg-[#F9FAF7] p-5">
            <h3 className="text-sm font-semibold text-[#17211E]">LLPIN Structure (8 characters)</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4A5752]">
              Limited Liability Partnerships receive an 8-character identifier consisting of three
              uppercase letters, a hyphen, and four digits:
            </p>
            <div className="mt-3.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
              {[
                { seg: 'AAB', desc: 'Prefix (3)' },
                { seg: '-', desc: 'Hyphen' },
                { seg: '4821', desc: 'Sequence (4)' },
              ].map((item) => (
                <div
                  key={item.desc}
                  className="rounded-md border border-[#DCE1D9] bg-white px-2.5 py-1 text-center"
                >
                  <div className="font-semibold text-[#123D32]">{item.seg}</div>
                  <div className="font-sans text-[10px] text-[#6C7873]">{item.desc}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-[#6C7873]">
              Unlike CINs, LLPINs do not encode state, incorporation year, or listing status.
            </p>
          </div>

          {/* Validation vs Verification */}
          <div className="rounded-2xl border border-[#C5DFD4] bg-[#E7F3EE]/55 p-5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#123D32]" />
              <h3 className="text-sm font-semibold text-[#123D32]">
                Format Validation vs. MCA Verification
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#2F3B37]">
              This tool runs 100% locally in your browser. It checks structural rules and decodes
              standard MCA segments — your lists never leave your device.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#2F3B37]">
              A format-valid CIN or LLPIN does <strong>not</strong> confirm that an entity exists,
              is active, or is compliant with the Ministry of Corporate Affairs. Always verify
              official records before legal or financial reliance.
            </p>
            <a
              href="https://www.filesure.in/"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#123D32] hover:underline"
            >
              Visit FileSure for corporate intelligence
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#EDF0EB] pt-6 text-xs text-[#6C7873] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} FileSure. CIN &amp; LLPIN Checker utility.</p>
          <p>Client-side validation only · No data uploaded or stored.</p>
        </div>
      </div>
    </footer>
  );
}
