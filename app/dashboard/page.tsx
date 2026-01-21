import { Container } from '@/components/ui/Container';
import { getDashboardFosters } from '@/lib/actions/foster';
import { getAuthUser } from '@/lib/actions/auth';
import { getOnboardingStatus } from '@/lib/actions/onboarding';
import { redirect } from 'next/navigation';
import { DashboardClient } from './DashboardClient';

export default async function DashboardPage() {
  const user = await getAuthUser();

  if (!user || user.role !== 'admin') {
    redirect('/login');
  }

  const [{ fosters, error }, onboardingStatus] = await Promise.all([
    getDashboardFosters(),
    getOnboardingStatus(),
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

  return <DashboardClient fosters={fosters} onboardingStatus={onboardingStatus} />;
}
