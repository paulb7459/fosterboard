import { getFosterDetail } from '@/lib/actions/foster';
import { getAuthUser } from '@/lib/actions/auth';
import { redirect, notFound } from 'next/navigation';
import { FosterDetailClient } from './FosterDetailClient';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function FosterDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await getAuthUser();

  if (!user || user.role !== 'admin') {
    redirect('/login');
  }

  const { foster, error } = await getFosterDetail(id);

  if (error || !foster) {
    notFound();
  }

  return <FosterDetailClient foster={foster} />;
}
