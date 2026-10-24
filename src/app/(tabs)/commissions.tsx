import { CardSkeletonList } from "@/components/skeleton";
import { api } from "@/lib/api";
import { formatDate, formatMinor, statusLabel } from "@/lib/format";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

type Commission = {
  id: string;
  status: string;
  amountMinor: number;
  currency: string;
  externalOrderId: string | null;
  rejectionReason: string;
  createdAt: string;
};

export default function CommissionsScreen() {
  const [rows, setRows] = useState<Commission[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      setRows(await api<Commission[]>("/api/v1/me/commissions?limit=50"));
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
      ListEmptyComponent={
        loading ? (
          <CardSkeletonList />
        ) : (
          <Text style={styles.empty}>{error || "No commissions yet."}</Text>
        )
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>
            {item.externalOrderId || "Commission"}
          </Text>
          <Text style={styles.amount}>
            {formatMinor(item.amountMinor, item.currency)}
          </Text>
          <Text>{statusLabel(item.status)}</Text>
          {item.rejectionReason ? (
            <Text style={styles.meta}>{item.rejectionReason}</Text>
          ) : null}
          <Text style={styles.meta}>{formatDate(item.createdAt)}</Text>
        </View>
      )}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#eee",
    marginBottom: 10,
  },
  title: { fontWeight: "700" },
  amount: { fontSize: 20, fontWeight: "700", marginVertical: 4 },
  meta: { color: "#666", marginTop: 4 },
  empty: { color: "#666", padding: 16 },
});
