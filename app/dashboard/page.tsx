import { Container } from '@/components/ui/Container';
import { getDashboardFosters } from '@/lib/actions/foster';
import { getAuthUser } from '@/lib/actions/auth';
import { getOnboardingStatus } from '@/lib/actions/onboarding';
import { getOrgName } from '@/lib/actions/org';
import { redirect } from 'next/navigation';
import { DashboardClient } from './DashboardClient';

// Force dynamic rendering to ensure auth is checked on each request
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getAuthUser();

  if (!user || user.role !== 'admin') {
    redirect('/login');
  }

  const [{ fosters, error }, onboardingStatus, { name: orgName }] = await Promise.all([
    getDashboardFosters(),
    getOnboardingStatus(),
    getOrgName(),
  ]);

  if (error) {
    return (
      <Container className="py-8">
        <div className="text-center py-12 text-red-600">
          Error loading dashboard: {error}
        </div>
      </Container>
    );
  }

  return <DashboardClient fosters={fosters} onboardingStatus={onboardingStatus} orgName={orgName || ''} />;
}
