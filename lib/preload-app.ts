import { fetchAttendanceOverview } from './attendance';
import { dedupeFetch, setCached } from './cache';
import { fetchAllEvents, fetchPastEvents, fetchUpcomingEvents } from './events';
import { fetchIncompleteTaskCount } from './incomplete-task-count';
import { fetchChapterQuarter } from './quarter';
import { EXEC_ROLES } from './roles';
import { fetchTasks } from './tasks';
import { loadProfileUser } from './use-profile';
import { fetchAdminMembers } from './users';

export async function preloadAppData(
  userId: string,
  email: string
): Promise<boolean> {
  const profile = loadProfileUser(userId, email);

  const upcomingEvents = dedupeFetch('events:upcoming:7', async () => {
    const fetched = await fetchUpcomingEvents(7);
    if (!fetched.error) {
      setCached('events:upcoming:7', fetched.data);
    }
    return fetched;
  });
  const allEvents = dedupeFetch('events:all', async () => {
    const [upcoming, past] = await Promise.all([
      fetchAllEvents(),
      fetchPastEvents(),
    ]);
    const err = upcoming.error ?? past.error;
    const next = { events: upcoming.data, pastEvents: past.data };
    if (!err) {
      setCached('events:all', next);
    }
    return { next, err };
  });
  const tasks = dedupeFetch(`tasks:${userId}`, async () => {
    const fetched = await fetchTasks(userId);
    if (!fetched.error) {
      setCached(`tasks:${userId}`, fetched.data);
    }
    return fetched;
  });

  // Secondary data warms in the background without delaying the first screen.
  void Promise.allSettled([
    dedupeFetch('quarter:current', async () => {
      const quarter = await fetchChapterQuarter();
      setCached('quarter:current', quarter);
      return quarter;
    }),
    dedupeFetch('admin:members', async () => {
      const fetched = await fetchAdminMembers();
      if (!fetched.error) {
        setCached('admin:members', fetched.data);
      }
      return fetched;
    }),
    fetchIncompleteTaskCount(userId),
    profile.then(({ role }) => {
      if (EXEC_ROLES.includes(role)) {
        return dedupeFetch('attendance:overview', async () => {
          const fetched = await fetchAttendanceOverview();
          if (!fetched.error) {
            setCached('attendance:overview', fetched.data);
          }
          return fetched;
        });
      }
    }),
  ]);

  const [upcoming, events, assigned] = await Promise.all([
    upcomingEvents,
    allEvents,
    tasks,
    profile,
  ]);
  return !upcoming.error && !events.err && !assigned.error;
}
