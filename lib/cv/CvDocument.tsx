import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: "Helvetica" },
  h1: { fontSize: 22, marginBottom: 8, color: "#1e293b" },
  h2: { fontSize: 14, marginTop: 12, marginBottom: 6, color: "#4f46e5" },
  muted: { color: "#64748b", marginBottom: 4 },
  block: { marginBottom: 6 },
});

export type CvPdfPayload = {
  title: string;
  subtitle?: string;
  sections: { heading: string; body: string }[];
};

export function CvDocument({ data }: { data: CvPdfPayload }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>{data.title}</Text>
        {data.subtitle ? <Text style={styles.muted}>{data.subtitle}</Text> : null}
        {data.sections.map((s) => (
          <View key={s.heading} wrap={false}>
            <Text style={styles.h2}>{s.heading}</Text>
            <Text style={styles.block}>{s.body}</Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}
