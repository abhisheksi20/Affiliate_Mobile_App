import { CardSkeletonList } from "@/components/skeleton";
import { api } from "@/lib/api";
import { formatDate, formatMinor } from "@/lib/format";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Referral = {
  id: string;
  externalOrderId: string;
  orderAmountMinor: number;
  currency: string;
  createdAt: string;
};

export default function ReferralsScreen() {
  const [rows, setRows] = useState<Referral[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setRows(await api<Referral[]>("/api/v1/me/referrals?limit=50"));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load().catch((error) => setMessage(error.message));
    }, [load]),
  );

  return (
    <FlatList
      data={rows}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.section}>Conversions</Text>
          {message ? <Text>{message}</Text> : null}
        </View>
      }
      ListEmptyComponent={
        loading ? (
          <CardSkeletonList />
        ) : (
          <Text style={styles.empty}>
            {message || "No conversions yet. Share your code to get started."}
          </Text>
        )
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.order}>{item.externalOrderId}</Text>
          <Text>{formatMinor(item.orderAmountMinor, item.currency)}</Text>
          <Text style={styles.meta}>{formatDate(item.createdAt)}</Text>
        </View>
      )}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  header: { gap: 8, marginBottom: 8 },
  section: { fontSize: 18, fontWeight: "700" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#eee",
    marginBottom: 10,
  },
  order: { fontWeight: "700" },
  meta: { color: "#666", marginTop: 4 },
  empty: { color: "#666" },
});
