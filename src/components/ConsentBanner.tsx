import { useProfile } from '../context/ProfileContext';

export function ConsentBanner() {
  const { profile, setConsent } = useProfile();

  if (profile.consentStatus !== 'pending') return null;

  return (
    <aside
      aria-label="Cookie and profile preference consent"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white/98 p-4 shadow-lg backdrop-blur-sm sm:px-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl text-sm text-slate-600 leading-relaxed">
          <p className="font-semibold text-slate-900">Save your contact details across visits</p>
          <p className="mt-0.5">
            With your permission, RelyStack stores your first name, last name, phone, and email in
            first-party cookies and encrypted session state so you never have to re-type forms across
            support tickets and quotes.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setConsent('rejected')}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => setConsent('accepted')}
            className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Accept cookies
          </button>
        </div>
      </div>
    </aside>
  );
}
