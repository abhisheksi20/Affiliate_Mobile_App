import { CardSkeletonList } from "@/components/skeleton";
import { api } from "@/lib/api";
import { formatDate, formatMinor, statusLabel } from "@/lib/format";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

type Payout = {
  id: string;
  status: string;
  totalAmountMinor: number;
  currency: string;
  destination: string;
  providerReference: string;
  simulated: boolean;
  processedAt: string | null;
  createdAt: string;
};

export default function PayoutsScreen() {
  const [rows, setRows] = useState<Payout[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      setRows(await api<Payout[]>("/api/v1/me/payouts?limit=50"));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load().catch((reason) => setError(reason.message));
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
            await load().catch((reason) => setError(reason.message));
            setRefreshing(false);
          }}
        />
      }
      ListHeaderComponent={
        <Text style={styles.note}>
          Payouts shown here are simulated. A row is paid only after the server
          confirms it.
        </Text>
      }
      ListEmptyComponent={
        loading ? (
          <CardSkeletonList />
        ) : (
          <Text style={styles.empty}>{error || "No payouts yet."}</Text>
        )
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.amount}>
            {formatMinor(item.totalAmountMinor, item.currency)}
          </Text>
          <Text>
            {statusLabel(item.status)}
            {item.simulated ? " | Simulated" : ""}
          </Text>
          <Text style={styles.meta}>{item.destination}</Text>
          <Text style={styles.meta}>{item.providerReference || "-"}</Text>
          <Text style={styles.meta}>
            {formatDate(item.processedAt || item.createdAt)}
          </Text>
        </View>
      )}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  note: { color: "#555", marginBottom: 12 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#eee",
    marginBottom: 10,
  },
  amount: { fontSize: 20, fontWeight: "700" },
  meta: { color: "#666", marginTop: 4 },
  empty: { color: "#666" },
});
