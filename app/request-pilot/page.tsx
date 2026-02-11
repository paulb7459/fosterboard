import { Container } from '@/components/ui/Container';
import { RequestPilotClient } from './RequestPilotClient';

export default function RequestPilotPage() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Request a Demo</h1>
          <p className="mt-3 text-gray-600 dark:text-gray-300">
            Interested in using FosterBoard for your rescue? Fill out the form below and
            we&apos;ll reach out to get you started.
          </p>
        </div>
        <RequestPilotClient />
      </div>
    </Container>
  );
}
