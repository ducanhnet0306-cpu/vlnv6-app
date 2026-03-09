import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { HuyChuong2Icon } from "../icons/huy-chuong-2";
import { LightningStatusIcon } from "../icons/lightning-status";

export type ProfileField = {
  label: string;
  value?: string | number | null;
  span?: "half" | "full";
};

export type ProfileCardNewProps = {
  name: string;
  avatar?: any;
  badge?: string;
  status?: string;
  statusColor?: string;
  fields?: ProfileField[];
};

const AvatarPlaceholder = require("@/assets/images/default-logo-business.png");

export const ProfileCardNew: React.FC<ProfileCardNewProps> = ({
  name,
  avatar,
  badge = "Hồ sơ tốt",
  status = "Sẵn sàng đi làm ngay",
  statusColor = "#16a34a",
  fields = [],
}) => {
  const renderFields = () => {
    const nodes: React.ReactNode[] = [];
    let i = 0;

    while (i < fields.length) {
      const f = fields[i];
      const next = fields[i + 1];

      if (f.span === "half" && next && next.span === "half") {
        nodes.push(
          <View key={`pair-${i}`} style={styles.fieldRow}>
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
      } else {
        nodes.push(
          <View key={`field-${i}`} style={styles.fieldRowFull}>
            <Text style={styles.fieldLabel}>{f.label}</Text>
            <Text style={styles.fieldValue}>{f.value ?? "Đang cập nhật"}</Text>
          </View>
        );
        i++;
      }
    }

    return nodes;
  };

  return (
    <View style={styles.wrapper}>
      {/* HEADER CARD */}
      <View style={styles.headerCard}>
        <View style={styles.topBar} />

        {/* cutout */}
        {/* <View style={styles.cutoutOuter}>
          <View style={styles.cutoutInner} />
        </View> */}

        <View style={styles.headerRow}>
          <Image source={avatar ?? AvatarPlaceholder} style={styles.avatar} />

          <View style={styles.headerInfo}>
            <Text style={styles.name}>{name}</Text>

            <View style={styles.badge}>
              <HuyChuong2Icon size={13} color="#fff" />
              <Text style={styles.badgeText}>{badge}</Text>
            </View>

            <View style={styles.status}>
              <LightningStatusIcon width={16} height={16} />
              <Text style={[styles.statusText, { color: statusColor }]}>
                {status}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* INFO CARD */}
      <View style={styles.infoCard}>{renderFields()}</View>
    </View>
  );
};

export default ProfileCardNew;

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

  cutoutOuter: {
    position: "absolute",
    top: 0,
    left: 12,
    width: 84,
    height: 44,
    backgroundColor: "#fff",
    borderBottomLeftRadius: 44,
    borderBottomRightRadius: 44,
  },

  cutoutInner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 16,
    backgroundColor: "#DDF2F7",
  },

  headerRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 16,
    alignItems: "flex-start",
  },

  avatar: {
    width: 115,
    height: 115,
    borderRadius: 60,
    marginLeft: -10,
    marginRight: 16,
    marginTop: -15,
    borderWidth: 15,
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
    fontWeight: "600",
    marginLeft: 4,
  },

  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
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