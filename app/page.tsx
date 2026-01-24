import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';

export default function LandingPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <Container className="py-16 sm:py-24">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">
            Know who&apos;s available to foster—instantly.
          </h1>
          <p className="mt-6 text-lg text-gray-600 dark:text-gray-300">
            FosterBoard helps animal rescues coordinate foster placements with ease.
            No more endless phone calls or outdated spreadsheets.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login">
              <Button size="lg">Start free trial</Button>
            </Link>
            <Link href="/request-pilot">
              <Button variant="secondary" size="lg">
                Request a pilot
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-20 max-w-2xl mx-auto">
          <ul className="space-y-6">
            <li className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-indigo-600 dark:text-indigo-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Single source of truth</h3>
                <p className="mt-1 text-gray-600 dark:text-gray-300">
                  All foster availability in one place. No more juggling spreadsheets,
                  texts, and email threads.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-indigo-600 dark:text-indigo-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Faster placements</h3>
                <p className="mt-1 text-gray-600 dark:text-gray-300">
                  Find the right foster in seconds, not hours. Filter by species,
                  capacity, and real-time availability.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-indigo-600 dark:text-indigo-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Less burnout</h3>
                <p className="mt-1 text-gray-600 dark:text-gray-300">
                  Respect your fosters&apos; boundaries. When they say they&apos;re unavailable,
                  the whole team knows instantly.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </Container>
    </div>
  );
}
