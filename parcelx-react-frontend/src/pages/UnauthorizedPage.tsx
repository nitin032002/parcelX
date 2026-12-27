import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME_PATH, ROLE_LABEL } from '../lib/constants';
import { Button } from '../components/ui/Button';
import { Card, EmptyState } from '../components/ui/Surface';

export function UnauthorizedPage() {
  const { session } = useAuth();

  return (
    <div className="mx-auto max-w-lg py-10">
      <Card>
        <EmptyState
          icon={<ShieldAlert className="h-6 w-6 text-amber-600" />}
          title="Access restricted"
          description={
            session
              ? `Your current account (${ROLE_LABEL[session.role]}) does not have permission to view this page.`
              : 'Please sign in with an authorized account to access this page.'
          }
          action={
            <Link to={session ? ROLE_HOME_PATH[session.role] : '/login'}>
              <Button>
                {session ? 'Go to My Workspace' : 'Sign In'}
              </Button>
            </Link>
          }
        />
      </Card>
    </div>
  );
}
