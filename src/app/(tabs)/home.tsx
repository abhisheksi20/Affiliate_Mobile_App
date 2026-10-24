import { SkeletonBlock } from "@/components/skeleton";
import { api, ApiRequestError } from "@/lib/api";
import { formatMinor } from "@/lib/format";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Summary = {
  currency: string;
  referralCode: string;
  referralCount: number;
  pendingAmountMinor: number;
  approvedAmountMinor: number;
  paidAmountMinor: number;
};

export default function HomeScreen() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError("");
      setSummary(await api<Summary>("/api/v1/me/summary"));
    } catch (reason) {
      setError(
        reason instanceof ApiRequestError
          ? reason.message
          : "Could not load your summary.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  return (
    <ScrollView
      contentContainerStyle={styles.screen}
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
    >
      <Text style={styles.heading}>Your earnings</Text>
      {loading && !summary ? (
        <View style={styles.grid}>
          <SkeletonBlock style={styles.skeletonCode} />
          {Array.from({ length: 4 }, (_, index) => (
            <SkeletonBlock key={index} style={styles.skeletonCard} />
          ))}
        </View>
      ) : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {summary ? (
        <>
          <Text style={styles.code}>Code {summary.referralCode}</Text>
          <View style={styles.grid}>
            <Card label="Referrals" value={String(summary.referralCount)} />
            <Card
              label="Pending"
              value={formatMinor(summary.pendingAmountMinor, summary.currency)}
            />
            <Card
              label="Approved"
              value={formatMinor(summary.approvedAmountMinor, summary.currency)}
            />
            <Card
              label="Paid"
              value={formatMinor(summary.paidAmountMinor, summary.currency)}
            />
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 12 },
  heading: { fontSize: 24, fontWeight: "700" },
  code: { fontSize: 16, fontWeight: "600" },
  grid: { gap: 10 },
  skeletonCode: { height: 18, width: "45%" },
  skeletonCard: { height: 78, width: "100%", borderRadius: 12 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#eee",
  },
  label: { color: "#666" },
  value: { marginTop: 4, fontSize: 22, fontWeight: "700" },
  error: { color: "#9b1c1c" },
});
