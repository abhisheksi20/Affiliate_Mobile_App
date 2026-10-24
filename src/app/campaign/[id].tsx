import { api, ApiRequestError } from "@/lib/api";
import { formatDate, formatMinor, statusLabel } from "@/lib/format";
import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type CampaignDetail = {
  id: string;
  name: string;
  summary: string;
  description: string;
  category: string;
  commissionType: "PERCENTAGE" | "FIXED";
  rateBps: number | null;
  amountMinor: number | null;
  currency: string;
  startsAt: string;
  endsAt: string | null;
  status: string;
  terms: string;
  eligibility: string;
  open: boolean;
  canApply: boolean;
  canReapply: boolean;
  application: {
    id: string;
    status: string;
    requestedAt: string;
    reviewedAt: string | null;
    decisionReason: string;
  } | null;
};

export default function CampaignDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; apply?: string }>();
  const [campaign, setCampaign] = useState<CampaignDetail | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await api<CampaignDetail>(`/api/v1/campaigns/${params.id}`);
      setCampaign(data);
      if (params.apply === "1" && (data.canApply || data.canReapply)) {
        setConfirming(true);
      }
    } catch (reason) {
      setError(
        reason instanceof ApiRequestError
          ? reason.message
          : "Could not open this campaign.",
      );
    } finally {
      setLoading(false);
    }
  }, [params.apply, params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function submit() {
    if (!campaign || submitting) return;
    setSubmitting(true);
    setNotice("");
    try {
      await api(`/api/v1/campaigns/${campaign.id}/applications`, {
        method: "POST",
        body: { affiliateMessage: message.trim() || undefined },
      });
      setConfirming(false);
      setMessage("");
      setNotice("Application submitted");
      await load();
    } catch (reason) {
      setNotice(
        reason instanceof ApiRequestError
          ? reason.message
          : "Could not submit the application.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function copyLink() {
    if (!campaign?.application) return;
    setNotice("");
    try {
      const link = await api<{ referralUrl: string }>(
        `/api/v1/me/campaign-applications/${campaign.application.id}/referral-link`,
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
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>Back</Text>
      </Pressable>
      {loading ? <ActivityIndicator color="#111" /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {campaign ? (
        <View style={styles.card}>
          <Text style={styles.title}>{campaign.name}</Text>
          <Text>{campaign.category || "General"}</Text>
          <Text style={styles.strong}>{commissionLabel(campaign)}</Text>
          <Text style={styles.meta}>
            {formatDate(campaign.startsAt)}
            {campaign.endsAt ? ` – ${formatDate(campaign.endsAt)}` : " – Open ended"}
          </Text>
          <Text style={styles.meta}>
            {campaign.open ? "Open" : statusLabel(campaign.status)}
          </Text>
          {campaign.summary ? <Text>{campaign.summary}</Text> : null}
          {campaign.description ? <Text>{campaign.description}</Text> : null}
          <Text style={styles.label}>Eligibility</Text>
          <Text>{campaign.eligibility || "No extra requirements."}</Text>
          <Text style={styles.label}>Terms</Text>
          <Text>{campaign.terms || "No extra terms."}</Text>
          {campaign.application ? (
            <View style={styles.statusBox}>
              <Text style={styles.strong}>
                {statusLabel(campaign.application.status)}
              </Text>
              <Text style={styles.meta}>
                Submitted {formatDate(campaign.application.requestedAt)}
              </Text>
              {campaign.application.reviewedAt ? (
                <Text style={styles.meta}>
                  Reviewed {formatDate(campaign.application.reviewedAt)}
                </Text>
              ) : null}
              {campaign.application.decisionReason ? (
                <Text>{campaign.application.decisionReason}</Text>
              ) : null}
            </View>
          ) : null}
          {notice ? <Text>{notice}</Text> : null}
          {campaign.application?.status === "PENDING" ? (
            <Text style={styles.meta}>Application pending</Text>
          ) : null}
          {campaign.application?.status === "APPROVED" ? (
            <Pressable style={styles.button} onPress={copyLink}>
              <Text style={styles.buttonText}>Copy referral link</Text>
            </Pressable>
          ) : null}
          {campaign.canApply || campaign.canReapply ? (
            confirming ? (
              <View style={styles.form}>
                <Text style={styles.label}>Message to the admin (optional)</Text>
                <TextInput
                  value={message}
                  onChangeText={setMessage}
                  maxLength={500}
                  multiline
                  placeholderTextColor="#8a8a8a"
                  style={styles.input}
                />
                <Pressable
                  style={styles.button}
                  disabled={submitting}
                  onPress={() => {
                    void submit();
                  }}
                >
                  {submitting ? <ActivityIndicator color="#fff" /> : null}
                  <Text style={styles.buttonText}>
                    {submitting ? "Submitting..." : "Submit application"}
                  </Text>
                </Pressable>
                <Pressable
                  style={styles.buttonSecondary}
                  disabled={submitting}
                  onPress={() => setConfirming(false)}
                >
                  <Text>Cancel</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable style={styles.button} onPress={() => setConfirming(true)}>
                <Text style={styles.buttonText}>
                  {campaign.canReapply ? "Reapply" : "Apply to campaign"}
                </Text>
              </Pressable>
            )
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

function commissionLabel(campaign: CampaignDetail) {
  if (campaign.commissionType === "FIXED") {
    return `Fixed ${formatMinor(campaign.amountMinor || 0, campaign.currency)}`;
  }
  return `${(campaign.rateBps || 0) / 100}% of the order`;
}

const styles = StyleSheet.create({
  screen: { padding: 16, paddingTop: 56, backgroundColor: "#f6f7f9" },
  back: { marginBottom: 12, fontWeight: "700", color: "#111" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: "#eee",
  },
  title: { fontSize: 28, fontWeight: "700", color: "#111" },
  strong: { fontWeight: "700", color: "#111" },
  label: { marginTop: 8, fontWeight: "700", color: "#111" },
  meta: { color: "#555" },
  statusBox: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  form: { gap: 8 },
  input: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    color: "#111",
    backgroundColor: "#fff",
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#111",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  buttonSecondary: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },
  error: { color: "#9b1c1c" },
});
