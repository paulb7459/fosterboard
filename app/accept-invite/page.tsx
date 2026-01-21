import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { getInviteByToken } from '@/lib/actions/invite';
import { getAuthUser } from '@/lib/actions/auth';
import { AcceptInviteClient } from './AcceptInviteClient';
import Link from 'next/link';

interface AcceptInvitePageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function AcceptInvitePage({
  searchParams,
}: AcceptInvitePageProps) {
  const params = await searchParams;
  const token = params.token;

  if (!token) {
    return (
      <Container className="py-16">
        <Card className="max-w-md mx-auto p-6 text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-4">
            Invalid Invite Link
          </h1>
          <p className="text-gray-600 mb-4">
            This invite link is missing or invalid.
          </p>
          <Link
            href="/login"
            className="text-indigo-600 hover:text-indigo-500 font-medium"
          >
            Go to login
          </Link>
        </Card>
      </Container>
    );
  }

  const { invite, error } = await getInviteByToken(token);

  if (error || !invite) {
    return (
      <Container className="py-16">
        <Card className="max-w-md mx-auto p-6 text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-4">
            Invalid Invite
          </h1>
          <p className="text-gray-600 mb-4">{error || 'This invite is not valid.'}</p>
          <Link
            href="/login"
            className="text-indigo-600 hover:text-indigo-500 font-medium"
          >
            Go to login
          </Link>
        </Card>
      </Container>
    );
  }

  const user = await getAuthUser();
  const orgName = (invite.organizations as { name: string })?.name || 'the organization';

  return (
    <AcceptInviteClient
      token={token}
      orgName={orgName}
      email={invite.email}
      isLoggedIn={!!user}
    />
  );
}
