import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  AttendeeGroup,
  EventDeleteModal,
  EventDetailsHeader,
  RsvpReasonModal,
  RsvpSegmentedControl,
} from '../../components/events';
import { useAuth } from '../../lib/auth-context';
import { startOfToday } from '../../lib/dates';
import { deleteEvent } from '../../lib/events';
import { goBack } from '../../lib/go-back';
import { colors, radii, spacing, type } from '../../lib/theme';
import { useEventDetails } from '../../lib/use-event-details';
import { useProfile } from '../../lib/use-profile';
import type { RsvpStatus } from '../../types';

const STATUS_ORDER: RsvpStatus[] = ['going', 'late', 'not_going'];

export default function EventDetailsScreen() {
  const { session, ready } = useAuth();
  const { canCreateEvents } = useProfile();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    event,
    rsvps,
    ownStatus,
    ownReason,
    loading,
    error,
    saving,
    setStatus,
    clearStatus,
  } = useEventDetails(id);
  const [reasonStatus, setReasonStatus] = useState<Extract<
    RsvpStatus,
    'late' | 'not_going'
  > | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function handleRsvpChange(status: RsvpStatus) {
    if (status === ownStatus) {
      setReasonStatus(null);
      clearStatus();
      return;
    }

    if (status === 'late' || status === 'not_going') {
      setReasonStatus(status);
      return;
    }

    setReasonStatus(null);
    setStatus('going');
  }

  if (!ready || !session) {
    return null;
  }

  if (loading && !event) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <Text style={styles.state}>Loading…</Text>
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <Text style={styles.state}>{error ?? 'Event not found.'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <EventDetailsHeader
          canManage={canCreateEvents}
          event={event}
          onBack={() =>
            goBack({ pathname: '/events', params: { tab: 'events' } })
          }
          onDelete={() => {
            setDeleteError(null);
            setConfirmDelete(true);
          }}
          onEdit={() =>
            router.push({
              pathname: '/event/edit/[id]',
              params: { id: event.id },
            })
          }
        />
        <View style={styles.body}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/check-in',
                params: { eventId: event.id },
              })
            }
            style={styles.checkIn}
          >
            <Ionicons
              color={colors.textOnPurple}
              name="qr-code-outline"
              size={18}
            />
            <Text style={styles.checkInText}>Check in</Text>
          </Pressable>
          <Text style={styles.sectionLabel}>About</Text>
          <Text style={styles.about}>
            {event.description?.trim() || 'No description yet.'}
          </Text>
          {event.event_date < startOfToday() ? null : (
            <>
              <Text style={styles.sectionLabel}>Your RSVP</Text>
              <RsvpSegmentedControl
                disabled={saving}
                onChange={handleRsvpChange}
                value={ownStatus}
              />
            </>
          )}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {deleteError ? <Text style={styles.error}>{deleteError}</Text> : null}
          {STATUS_ORDER.map((status) => (
            <AttendeeGroup
              currentUserId={session.user.id}
              key={status}
              members={rsvps.filter((row) => row.status === status)}
              status={status}
            />
          ))}
        </View>
      </ScrollView>
      <RsvpReasonModal
        initialReason={
          reasonStatus && reasonStatus === ownStatus ? (ownReason ?? '') : ''
        }
        onCancel={() => setReasonStatus(null)}
        onSubmit={async (reason) => {
          if (!reasonStatus) {
            return;
          }
          const saved = await setStatus(reasonStatus, reason);
          if (saved) {
            setReasonStatus(null);
          }
        }}
        status={reasonStatus}
        submitting={saving}
      />
      <EventDeleteModal
        deleting={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setDeleting(true);
          setDeleteError(null);
          const removed = await deleteEvent(event.id);
          setDeleting(false);
          if (removed) {
            setDeleteError(removed);
            setConfirmDelete(false);
            return;
          }
          setConfirmDelete(false);
          router.replace({ pathname: '/events', params: { tab: 'events' } });
        }}
        title={event.title}
        visible={confirmDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surfacePage,
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  body: {
    paddingHorizontal: spacing.screen,
    paddingTop: 16,
  },
  state: {
    color: colors.textMuted,
    ...type.body,
    padding: spacing.screen,
  },
  checkIn: {
    alignItems: 'center',
    backgroundColor: colors.purplePrimary,
    borderRadius: radii.button,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 24,
    paddingVertical: 12,
  },
  checkInText: {
    color: colors.textOnPurple,
    fontSize: 15,
    fontWeight: '500',
  },
  sectionLabel: {
    color: colors.textMuted,
    ...type.sectionLabel,
    marginBottom: 8,
    marginTop: 8,
  },
  about: {
    color: colors.textPrimary,
    ...type.body,
    marginBottom: 24,
  },
  error: {
    color: colors.destructiveText,
    ...type.meta,
    marginTop: 8,
  },
});
