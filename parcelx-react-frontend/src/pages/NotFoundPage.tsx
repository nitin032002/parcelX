import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, EmptyState } from '../components/ui/Surface';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-10">
      <Card>
        <EmptyState
          icon={<Compass className="h-6 w-6 text-[#8f8b8a]" />}
          title="Page not found"
          description="The page you were looking for doesn't exist or has been moved."
          action={
            <Link to="/">
              <Button>Back to Home</Button>
            </Link>
          }
        />
      </Card>
    </div>
  );
}
