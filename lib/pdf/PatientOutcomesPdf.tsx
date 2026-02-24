import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer';

type Session = {
  created_at: string;
  pain_after: number;
  rpe: number;
};

type Clinic = {
  name: string;
  logo_url?: string;
  address?: string;
};

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
  watermark: {
    position: 'absolute',
    top: '45%',
    left: '15%',
    fontSize: 40,
    color: '#eeeeee',
    transform: 'rotate(-30deg)',
  },
  header: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  logo: {
    width: 60,
    height: 60,
    marginRight: 12,
  },
  clinicName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  clinicAddress: {
    fontSize: 10,
    color: '#555',
  },
  title: {
    fontSize: 18,
    marginBottom: 6,
  },
  section: {
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottom: '1 solid #000',
    paddingBottom: 4,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1 solid #ccc',
    paddingVertical: 4,
  },
  cell: {
    flex: 1,
  },
  bold: {
    fontWeight: 'bold',
  },
  disclaimer: {
    fontSize: 9,
    color: '#666',
    marginTop: 24,
  },
});

export function PatientOutcomesPdf({
  patientName,
  clinic,
  sessions,
  dateRange,
  aiSummary,
}: {
  patientName: string;
  clinic: Clinic;
  sessions: Session[];
  dateRange: string;
  aiSummary?: string;
}) {
  const first = sessions[0];
  const last = sessions[sessions.length - 1];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Watermark */}
        <Text style={styles.watermark}>For Patient Use Only</Text>

        {/* Header */}
        <View style={styles.header}>
          {clinic.logo_url && (
            <Image src={clinic.logo_url} style={styles.logo} />
          )}
          <View>
            <Text style={styles.clinicName}>{clinic.name}</Text>
            {clinic.address && (
              <Text style={styles.clinicAddress}>
                {clinic.address}
              </Text>
            )}
          </View>
        </View>

        <Text style={styles.title}>Patient Progress Report</Text>
        <Text>{patientName}</Text>
        <Text>{dateRange}</Text>

        {/* Comparison */}
        {first && last && (
          <View style={styles.section}>
            <Text style={styles.bold}>Progress Snapshot</Text>
            <Text>
              Pain After: {first.pain_after} → {last.pain_after}
            </Text>
            <Text>
              Effort (RPE): {first.rpe} → {last.rpe}
            </Text>
          </View>
        )}

        {/* AI Summary */}
        {aiSummary && (
          <View style={styles.section}>
            <Text style={styles.bold}>Summary</Text>
            <Text>{aiSummary}</Text>
          </View>
        )}

        {/* Sessions Table */}
        <View style={styles.section}>
          <View style={styles.tableHeader}>
            <Text style={[styles.cell, styles.bold]}>Date</Text>
            <Text style={[styles.cell, styles.bold]}>Pain After</Text>
            <Text style={[styles.cell, styles.bold]}>RPE</Text>
          </View>

          {sessions.map((s, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={styles.cell}>
                {new Date(s.created_at).toLocaleDateString()}
              </Text>
              <Text style={styles.cell}>{s.pain_after}</Text>
              <Text style={styles.cell}>{s.rpe}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.disclaimer}>
          This report summarizes patient-reported outcomes.
          It is informational only and does not replace clinical judgment.
        </Text>
      </Page>
    </Document>
  );
}
