import { CardSkeletonList, SkeletonBlock } from "@/components/skeleton";
import { api } from "@/lib/api";
import { formatDate, formatMinor } from "@/lib/format";
import * as Clipboard from "expo-clipboard";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  FlatList,
  Pressable,
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";

type ReferralInfo = { referralCode: string; referralUrl: string };
type Referral = {
  id: string;
  externalOrderId: string;
  orderAmountMinor: number;
  currency: string;
  createdAt: string;
};

export default function ReferralsScreen() {
  const [info, setInfo] = useState<ReferralInfo | null>(null);
  const [rows, setRows] = useState<Referral[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [code, list] = await Promise.all([
        api<ReferralInfo>("/api/v1/me/referral"),
        api<Referral[]>("/api/v1/me/referrals?limit=50"),
      ]);
      setInfo(code);
      setRows(list);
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
          {loading && !info ? (
            <>
              <SkeletonBlock style={{ height: 28, width: "50%" }} />
              <SkeletonBlock style={{ height: 14, width: "90%" }} />
            </>
          ) : (
            <>
              <View style={styles.codeRow}>
                <Text style={styles.code}>{info?.referralCode || "-"}</Text>
                <Pressable
                  accessibilityLabel="Copy referral code"
                  onPress={async () => {
                    if (!info) return;
                    await Clipboard.setStringAsync(info.referralCode);
                    setMessage("Code copied");
                  }}
                >
                  <Ionicons name="copy-outline" size={22} color="#111" />
                </Pressable>
              </View>
              <View style={styles.codeRow}>
                <Text style={styles.url}>{info?.referralUrl}</Text>
                <Pressable
                  accessibilityLabel="Copy referral link"
                  onPress={async () => {
                    if (!info) return;
                    await Clipboard.setStringAsync(info.referralUrl);
                    setMessage("Link copied");
                  }}
                >
                  <Ionicons name="copy-outline" size={20} color="#111" />
                </Pressable>
              </View>
            </>
          )}
          <View style={styles.row}>
            <Pressable
              style={styles.buttonSecondary}
              onPress={() => info && Share.share({ message: info.referralUrl })}
            >
              <Ionicons name="share-outline" size={18} color="#111" />
              <Text>Share</Text>
            </Pressable>
          </View>
          {message ? <Text>{message}</Text> : null}
          <Text style={styles.section}>Conversions</Text>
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
  codeRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  code: { fontSize: 28, fontWeight: "700", color: "#111" },
  url: { color: "#444", flex: 1 },
  row: { flexDirection: "row", gap: 8 },
  buttonSecondary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  section: { marginTop: 12, fontSize: 18, fontWeight: "700" },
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
