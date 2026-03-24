import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Image } from "@/components/ui/image";
import { HuyChuong2Icon } from "../icons/huy-chuong-2";
import { CandidateStatusAlreadyIcon } from "../icons/candidate-status-already";
import { CandidateStatusNotReadyIcon } from "../icons/candidate-status-not-ready";
import { CandidateNotPublishIcon } from "../icons/candidate-not-publish";
import AvatarPlaceholder from "@/assets/images/default-logo-business.png";
import colors from "@/constants/colors";

export type ProfileField = {
  label: string;
  value?: string | number | null;
  span?: "half" | "full";
};

export type ProfileCardProps = {
  name: string;
  avatar?: any;
  badge?: string;
  isCandidate?: boolean | null;
  statusCV?: boolean | null;
  fields?: ProfileField[];
};

const AVATAR_SIZE = 115;
const AVATAR_OVERLAP = 15; // Avatar nhô lên khỏi top bar.

const styles = StyleSheet.create({
  wrapper: {
    width: "96%",
    alignSelf: "center",
    gap: 10,
  },

  headerCard: {
    backgroundColor: "#fff",
    overflow: "hidden",
  },

  topBar: {
    height: 32,
    backgroundColor: "#DDF2F7",
  },

  headerRow: {
    flexDirection: "row",
    paddingHorizontal: 16,

    alignItems: "flex-start",
  },

  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    marginLeft: -AVATAR_OVERLAP,
    marginRight: 16,
    marginTop: -AVATAR_OVERLAP,
    borderWidth: AVATAR_OVERLAP,
    borderColor: "#fff",
    backgroundColor: "#f1f5f9",
  },

  headerInfo: {
    flex: 1,
    paddingTop: 6,
  },

  name: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#2563EB",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
    marginBottom: 6,
  },

  badgeText: {
    fontSize: 11,
    color: "#fff",
    marginLeft: 4,
  },

  status: {
    flexDirection: "row",
    alignItems: "center",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "400",
    marginLeft: 4,
  },

  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
  },

  fieldRow: {
    flexDirection: "row",
    marginBottom: 16,
  },

  fieldRowFull: {
    marginBottom: 16,
  },

  fieldHalf: {
    flex: 1,
  },

  fieldLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4b5563",
    marginBottom: 4,
  },

  fieldValue: {
    fontSize: 15,
    color: "#111827",
  },
});

export const ProfileCard: React.FC<ProfileCardProps> = ({
  name,
  avatar,
  isCandidate,
  statusCV,
  badge = "Hồ sơ tốt",
  fields = [],
}) => {
  const renderFields = () => {
    const nodes: React.ReactNode[] = [];
    let i = 0;

    while (i < fields.length) {
      const f = fields[i];
      const next = fields[i + 1];

      const isCurrentHalf = f?.span === "half";
      const isNextHalf = next?.span === "half";

      if (!f) {
        i++;
        continue;
      }

      // Trường hợp 1: Cả hai đều 'half' — hiển thị thành một hàng hai cột.
      if (isCurrentHalf && isNextHalf) {
        nodes.push(
          <View key={`pair-${f.label}-${next.label}`} style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Text style={styles.fieldLabel}>{f.label}</Text>
              <Text style={styles.fieldValue}>{f.value ?? "Đang cập nhật"}</Text>
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.fieldLabel}>{next.label}</Text>
              <Text style={styles.fieldValue}>{next.value ?? "Đang cập nhật"}</Text>
            </View>
          </View>
        );
        i += 2;
        continue;
      }

      // Trường hợp 2: Current là 'half' nhưng next không phải 'half' (hoặc không có next).
      if (isCurrentHalf && !isNextHalf) {
        nodes.push(
          <View key={`half-solo-${f.label}`} style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Text style={styles.fieldLabel}>{f.label}</Text>
              <Text style={styles.fieldValue}>{f.value ?? "Đang cập nhật"}</Text>
            </View>
            {/* Giữ layout cân bằng, không bị lệch. */}
            <View style={styles.fieldHalf} />
          </View>
        );
        i++;
        continue;
      }

      // Trường hợp 3: 'full' (hoặc span undefined) — hiển thị full width.
      nodes.push(
        <View key={`full-${f.label}`} style={styles.fieldRowFull}>
          <Text style={styles.fieldLabel}>{f.label}</Text>
          <Text style={styles.fieldValue}>{f.value ?? "Đang cập nhật"}</Text>
        </View>
      );
      i++;
    }

    return nodes;
  };

  return (
    <View style={styles.wrapper}>
      {/* Phần header. */}
      <View style={styles.headerCard}>
        <View style={styles.topBar} />
        {/* Avatars and badge */}
        <View style={styles.headerRow}>
          <Image source={avatar ? { uri: avatar } : AvatarPlaceholder} style={styles.avatar} defaultSource={AvatarPlaceholder} />

          <View style={styles.headerInfo}>
            <Text style={styles.name}>{name}</Text>

            <View style={styles.badge}>
              <HuyChuong2Icon size={14} color="#fff" />
              <Text style={styles.badgeText}>{badge}</Text>
            </View>

            <View style={styles.status}>
              {isCandidate === false ? (
                <>
                  <CandidateNotPublishIcon width={17} height={17} color={colors.text.red} />
                  <Text style={[styles.statusText, { color: colors.text.red }]}>
                    Chưa muốn tìm việc
                  </Text>
                </>
              ) : statusCV === false ? (
                <>
                  <CandidateStatusNotReadyIcon width={17} height={17} color={colors.text.warning} />
                  <Text style={[styles.statusText, { color: colors.text.warning }]}>
                    Cần thêm thời gian chuẩn bị
                  </Text>
                </>
              ) : (
                <>
                  <CandidateStatusAlreadyIcon width={17} height={17} color={colors.text.success} />
                  <Text style={[styles.statusText, { color: colors.text.success }]}>
                    Sẵn sàng đi làm ngay
                  </Text>
                </>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Phần thông tin. */}
      <View style={styles.infoCard}>{renderFields()}</View>
    </View>
  );
};

export default React.memo(ProfileCard);

