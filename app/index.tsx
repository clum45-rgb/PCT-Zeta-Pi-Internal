import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../lib/auth-context';
import { supabase } from '../lib/supabase';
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
    <View>
      <Link href="/check-in" asChild>
        <Pressable>
          <Text>QR Check-In</Text>
        </Pressable>
      </Link>
      <Pressable onPress={() => supabase.auth.signOut()}>
        <Text>Sign out</Text>
      </Pressable>
      {error ? <Text>{error}</Text> : null}
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View>
            <Text>{item.title}</Text>
            <Text>{item.event_date}</Text>
            <Text>{item.dress_code}</Text>
            <Text>{item.location}</Text>
          </View>
        )}
        ListEmptyComponent={<Text>No upcoming events in the next 7 days.</Text>}
      />
    </View>
  );
}
