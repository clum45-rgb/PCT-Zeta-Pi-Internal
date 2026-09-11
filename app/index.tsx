import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../lib/auth-context';
import { supabase } from '../lib/supabase';
import { colors } from '../lib/theme';
import type { Event } from '../types';

function startOfToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function sevenDaysFromToday(): string {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 10);
}

export default function EventsDashboard() {
  const { session, ready } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadUpcoming() {
      const { data, error: queryError } = await supabase
        .from('events')
        .select(
          'id, title, description, event_date, start_time, dress_code, location, is_mandatory, created_by, created_at'
        )
        .gte('event_date', startOfToday())
        .lte('event_date', sevenDaysFromToday())
        .order('event_date', { ascending: true });

      if (queryError) {
        setError(queryError.message);
        return;
      }

      setEvents((data ?? []) as Event[]);
    }

    if (session) {
      loadUpcoming();
    }
  }, [session]);

  if (!ready || !session) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Link href="/check-in" asChild>
        <Pressable>
          <Text style={styles.link}>QR Check-In</Text>
        </Pressable>
      </Link>
      <Pressable onPress={() => supabase.auth.signOut()}>
        <Text style={styles.link}>Sign out</Text>
      </Pressable>
      {error ? <Text style={styles.status}>{error}</Text> : null}
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.event}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.event_date}</Text>
            <Text style={styles.body}>{item.dress_code}</Text>
            <Text style={styles.body}>{item.location}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.body}>
            No upcoming events in the next 7 days.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    flex: 1,
    padding: 16,
  },
  link: {
    color: colors.secondary,
    marginBottom: 8,
  },
  status: {
    color: colors.secondary,
    marginBottom: 8,
  },
  event: {
    marginBottom: 16,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '600',
  },
  body: {
    color: colors.text,
  },
});
