import { CardSkeletonList, SkeletonBlock } from "@/components/skeleton";
import { api, ApiRequestError } from "@/lib/api";
import { formatDate, formatMinor, statusLabel } from "@/lib/format";
import * as Clipboard from "expo-clipboard";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Campaign = {
  id: string;
  name: string;
  summary: string;
  category: string;
  commissionType: "PERCENTAGE" | "FIXED";
  rateBps: number | null;
  amountMinor: number | null;
  currency: string;
  startsAt: string;
  endsAt: string | null;
  status: string;
  open: boolean;
  canApply: boolean;
  canReapply: boolean;
  application: { id: string; status: string } | null;
};

type Application = {
  id: string;
  status: string;
  requestedAt: string;
  reviewedAt: string | null;
  decisionReason: string;
  canReapply: boolean;
  referralUrl: string | null;
  campaign: Campaign;
};

const filters = ["", "PENDING", "APPROVED", "REJECTED"] as const;

export default function CampaignsScreen() {
  const router = useRouter();
  const [segment, setSegment] = useState<"discover" | "mine">("discover");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [filter, setFilter] = useState<(typeof filters)[number]>("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      if (segment === "discover") {
        setCampaigns(
          await api<Campaign[]>("/api/v1/campaigns?limit=50"),
        );
      } else {
        const params = new URLSearchParams({ limit: "50" });
        if (filter) params.set("status", filter);
        setApplications(
          await api<Application[]>(
            `/api/v1/me/campaign-applications?${params.toString()}`,
          ),
        );
      }
    } catch (reason) {
      setError(
        reason instanceof ApiRequestError
          ? reason.message
          : "Could not load campaigns.",
      );
    } finally {
      setLoading(false);
    }
  }, [filter, segment]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load]),
  );

  return (
    <FlatList
      data={
        (segment === "discover" ? campaigns : applications) as Array<
          Campaign | Application
        >
      }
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
          <View style={styles.segment}>
            <Segment
              label="Discover"
              active={segment === "discover"}
              onPress={() => setSegment("discover")}
            />
            <Segment
              label="My campaigns"
              active={segment === "mine"}
              onPress={() => setSegment("mine")}
            />
          </View>
          {segment === "mine" ? (
            <View style={styles.filters}>
              {filters.map((value) => (
                <Pressable
                  key={value || "all"}
                  style={[styles.chip, filter === value && styles.chipActive]}
                  onPress={() => setFilter(value)}
                >
                  <Text style={filter === value ? styles.chipTextActive : undefined}>
                    {value ? statusLabel(value) : "All"}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {loading ? <SkeletonBlock style={{ height: 18, width: "40%" }} /> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {notice ? <Text>{notice}</Text> : null}
        </View>
      }
      ListEmptyComponent={
        loading ? (
          <CardSkeletonList />
        ) : (
          <Text style={styles.empty}>
            {segment === "discover"
              ? "No campaigns are open right now."
              : "You have not applied to a campaign yet."}
          </Text>
        )
      }
      contentContainerStyle={styles.list}
      renderItem={({ item }) =>
        segment === "discover" ? (
          <DiscoverCard
            campaign={item as Campaign}
            onOpen={() => router.push(`/campaign/${item.id}` as Href)}
            onApply={() =>
              router.push(`/campaign/${item.id}?apply=1` as Href)
            }
          />
        ) : (
          <ApplicationCard
            application={item as unknown as Application}
            onOpen={() =>
              router.push(
                `/campaign/${(item as unknown as Application).campaign.id}` as Href,
              )
            }
            onCopy={async () => {
              try {
                const link = await api<{ referralUrl: string }>(
                  `/api/v1/me/campaign-applications/${item.id}/referral-link`,
                );
                await Clipboard.setStringAsync(link.referralUrl);
                setNotice("Link copied");
              } catch (reason) {
                setNotice(
                  reason instanceof ApiRequestError
                    ? reason.message
                    : "Could not copy the link.",
                );
              }
            }}
          />
        )
      }
    />
  );
}

function DiscoverCard({
  campaign,
  onOpen,
  onApply,
}: {
  campaign: Campaign;
  onOpen: () => void;
  onApply: () => void;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{campaign.name}</Text>
      {campaign.summary ? <Text style={styles.meta}>{campaign.summary}</Text> : null}
      <Text>{campaign.category || "General"}</Text>
      <Text style={styles.strong}>{commissionLabel(campaign)}</Text>
      <Text style={styles.meta}>
        {formatDate(campaign.startsAt)}
        {campaign.endsAt ? ` – ${formatDate(campaign.endsAt)}` : ""}
      </Text>
      <Text style={styles.meta}>
        {campaign.application
          ? statusLabel(campaign.application.status)
          : campaign.open
            ? "Open"
            : statusLabel(campaign.status)}
      </Text>
      <View style={styles.row}>
        <Pressable style={styles.button} onPress={onOpen}>
          <Text style={styles.buttonText}>View details</Text>
        </Pressable>
        {campaign.canApply && !campaign.application ? (
          <Pressable style={styles.buttonSecondary} onPress={onApply}>
            <Text>Apply</Text>
          </Pressable>
        ) : null}
        {campaign.application?.status === "PENDING" ? (
          <Text style={styles.meta}>Application pending</Text>
        ) : null}
        {campaign.application?.status === "APPROVED" ? (
          <Pressable style={styles.buttonSecondary} onPress={onOpen}>
            <Text>Get referral link</Text>
          </Pressable>
        ) : null}
        {campaign.canReapply ? (
          <Pressable style={styles.buttonSecondary} onPress={onApply}>
            <Text>Reapply</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function ApplicationCard({
  application,
  onOpen,
  onCopy,
}: {
  application: Application;
  onOpen: () => void;
  onCopy: () => void;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{application.campaign.name}</Text>
      <Text>{statusLabel(application.status)}</Text>
      <Text style={styles.strong}>{commissionLabel(application.campaign)}</Text>
      <Text style={styles.meta}>Submitted {formatDate(application.requestedAt)}</Text>
      {application.reviewedAt ? (
        <Text style={styles.meta}>Reviewed {formatDate(application.reviewedAt)}</Text>
      ) : null}
      {application.decisionReason ? (
        <Text style={styles.meta}>{application.decisionReason}</Text>
      ) : null}
      <View style={styles.row}>
        <Pressable style={styles.buttonSecondary} onPress={onOpen}>
          <Text>View details</Text>
        </Pressable>
        {application.status === "APPROVED" ? (
          <Pressable style={styles.button} onPress={onCopy}>
            <Text style={styles.buttonText}>Copy link</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function Segment({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.segmentButton, active && styles.segmentActive]}
      onPress={onPress}
    >
      <Text style={active ? styles.segmentTextActive : undefined}>{label}</Text>
    </Pressable>
  );
}

function commissionLabel(campaign: Campaign) {
  if (campaign.commissionType === "FIXED") {
    return formatMinor(campaign.amountMinor || 0, campaign.currency);
  }
  return `${(campaign.rateBps || 0) / 100}%`;
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10 },
  header: { gap: 10, marginBottom: 8 },
  segment: { flexDirection: "row", gap: 8 },
  segmentButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  segmentActive: { backgroundColor: "#111", borderColor: "#111" },
  segmentTextActive: { color: "#fff", fontWeight: "700" },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  chipActive: { backgroundColor: "#111", borderColor: "#111" },
  chipTextActive: { color: "#fff" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#eee",
    marginBottom: 10,
    gap: 4,
  },
  title: { fontSize: 18, fontWeight: "700", color: "#111" },
  strong: { fontWeight: "700", color: "#111" },
  meta: { color: "#555" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  button: {
    backgroundColor: "#111",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  buttonSecondary: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  empty: { color: "#666" },
  error: { color: "#9b1c1c" },
});
