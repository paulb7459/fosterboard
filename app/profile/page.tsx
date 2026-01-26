import { Container } from '@/components/ui/Container';
import { getMyFosterProfile } from '@/lib/actions/foster';
import { getAuthUser } from '@/lib/actions/auth';
import { redirect } from 'next/navigation';
import { ProfileClient } from './ProfileClient';

export default async function ProfilePage() {
  const user = await getAuthUser();

  if (!user) {
    redirect('/login');
  }

  const { profile, fosterProfile, availability, email } = await getMyFosterProfile();

  // If user is admin without a foster profile, show a different message
  if (!fosterProfile || !availability) {
    return (
      <Container className="py-8">
        <div className="max-w-2xl mx-auto text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            No Foster Profile
          </h1>
          <p className="text-gray-600">
            {user.role === 'admin'
              ? 'As an admin, you manage fosters but may not have a foster profile yourself.'
              : 'Your foster profile is being set up. Please check back shortly.'}
          </p>
        </div>
      </Container>
    );
  }

  return (
    <ProfileClient
      initialProfile={{
        fullName: profile?.full_name || '',
        email: email || '',
        capacity: fosterProfile.capacity,
        species: fosterProfile.species,
        notes: fosterProfile.notes || '',
        phone: fosterProfile.phone || '',
        okToText: fosterProfile.ok_to_text || false,
        isAvailable: availability.is_available,
        updatedAt: availability.updated_at,
      }}
    />
  );
}
