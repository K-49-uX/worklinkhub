import { View } from 'react-native';
import Text from './ThemedText.jsx';
import { colors } from '../theme.js';

export default function OrganizationStatus({ organization, opportunityCount }) {
  if (!organization) return null;
  const expiry = organization.subscriptionExpiry ? new Date(organization.subscriptionExpiry) : null;
  const daysLeft = expiry ? Math.max(0, Math.ceil((expiry.getTime() - Date.now()) / 86400000)) : 0;
  let message;

  if (organization.status === 'suspended') message = 'Your organization is suspended. Please contact us.';
  else if (organization.status === 'rejected') message = 'Your organization was not approved. Please contact us.';
  else if (organization.status === 'pending') message = 'Your organization is waiting for approval.';
  else if (!organization.plan) message = 'You are approved. Choose a plan to start posting.';
  else if (!expiry || daysLeft === 0) message = 'Your plan has ended. Your posts stay saved, but you cannot post new ones until you renew.';
  else if (daysLeft <= 7) message = `Your plan ends in ${daysLeft} days. Renew to keep posting.`;
  else message = `Your plan is active until ${expiry.toLocaleDateString()}.`;

  const setup = [
    ['Complete your organization profile', Boolean(organization.description && organization.contactPhone && organization.contactEmail)],
    ['Choose a plan', Boolean(organization.plan)],
    ['Wait for approval', organization.status === 'active'],
    ['Post your first opportunity', opportunityCount > 0],
  ];

  return (
    <View style={{ padding: 16, marginBottom: 20, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paleBlue }}>
      <Text style={{ color: colors.heading, fontSize: 15, fontWeight: '700' }}>{message}</Text>
      <Text style={{ color: colors.heading, fontWeight: '700', marginTop: 14 }}>Set up your organization</Text>
      {setup.map(([label, complete]) => <Text key={label} style={{ color: complete ? colors.success : colors.body, marginTop: 5 }}>{complete ? '✓' : '○'} {label}</Text>)}
    </View>
  );
}
