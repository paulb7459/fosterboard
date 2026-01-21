import { Container } from '@/components/ui/Container';
import { RequestPilotClient } from './RequestPilotClient';

export default function RequestPilotPage() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Request a Pilot</h1>
          <p className="mt-3 text-gray-600">
            Interested in using FosterBoard for your rescue? Fill out the form below and
            we&apos;ll reach out to set up your pilot.
          </p>
        </div>
        <RequestPilotClient />
      </div>
    </Container>
  );
}
