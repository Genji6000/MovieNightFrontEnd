import React, { useState, useEffect } from 'react';
import AppLayout from '../components/layout/AppLayout';
import SessionCard from '../components/shared/SessionCard';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import { useToast } from '../context/ToastContext';
import { theme } from '../styles/theme';
import { getSessionHistory, archiveSession } from '../services/api';
import { getErrorMessage } from '../utils/helpers';

const LIMIT = 10;

/**
 * Session history page — paginated list of all past voting sessions.
 */
export default function HistoryPage() {
  const { showToast } = useToast();

  const [sessions, setSessions] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadHistory(currentPage); }, [currentPage]);

  async function loadHistory(page) {
    setLoading(true);
    try {
      const res = await getSessionHistory(page, LIMIT);
      setSessions(res.data.sessions);
      setTotalPages(res.data.totalPages);
      setTotalCount(res.data.totalCount);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleArchive(sessionId) {
    try {
      await archiveSession(sessionId);
      showToast('Session archived', 'success');
      // Update the card in place without refetching
      setSessions((prev) =>
        prev.map((s) => (s.sessionId === sessionId ? { ...s, isArchived: true } : s))
      );
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  return (
    <AppLayout title="Session History">
      <div style={{ maxWidth: '800px' }}>
        {/* Summary */}
        {!loading && totalCount > 0 && (
          <p style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.md, marginBottom: theme.spacing.xl }}>
            {totalCount} session{totalCount !== 1 ? 's' : ''} found
          </p>
        )}

        {/* Content */}
        {loading ? (
          <Loader fullPage size="md" />
        ) : sessions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: `${theme.spacing.xxl} 0`, color: theme.colors.textMuted }}>
            <span className="material-symbols-outlined" style={{ fontSize: '56px', display: 'block', marginBottom: theme.spacing.md, color: theme.colors.textDisabled }}>movie</span>
            <p style={{ fontWeight: theme.fontWeight.bold, color: theme.colors.text, marginBottom: theme.spacing.sm }}>No sessions yet</p>
            <p style={{ fontSize: theme.fontSize.md }}>Start a voting session to see history here!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
            {sessions.map((session) => (
              <SessionCard key={session._id} session={session} onArchive={handleArchive} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: theme.spacing.md, marginTop: theme.spacing.xl }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCurrentPage((p) => p - 1)}
              disabled={currentPage <= 1}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_back</span>
              Previous
            </Button>
            <span style={{ color: theme.colors.textMuted, fontSize: theme.fontSize.sm }}>
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCurrentPage((p) => p + 1)}
              disabled={currentPage >= totalPages}
            >
              Next
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_forward</span>
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
