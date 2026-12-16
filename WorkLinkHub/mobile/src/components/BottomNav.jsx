import { View, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CircleHelp,
  CreditCard,
  Home,
  LogIn,
  Mail,
  UserRound,
  Users,
} from 'lucide-react-native';
import Text from './ThemedText.jsx';

const publicTabs = [
  { route: 'Home', label: 'Home', icon: Home },
  { route: 'Info', params: { page: 'help' }, label: 'Learn', icon: BookOpen },
  { route: 'RegisterOrg', label: 'Orgs', icon: Building2 },
  { route: 'Info', params: { page: 'contact' }, label: 'Contact', icon: Mail },
  { route: 'Login', label: 'Login', icon: LogIn },
];

const residentTabs = [
  { route: 'Browse', label: 'Browse', icon: BriefcaseBusiness },
  { route: 'Organizations', label: 'Orgs', icon: Building2 },
  { route: 'Notifications', label: 'Alerts', icon: Bell },
  { route: 'Profile', label: 'Profile', icon: UserRound },
  { route: 'Info', params: { page: 'help' }, label: 'Help', icon: CircleHelp },
];

const organizationTabs = [
  { route: 'OrgDashboard', label: 'Home', icon: Home },
  { route: 'OrgOpportunities', label: 'Posts', icon: BriefcaseBusiness },
  { route: 'OrgProfile', label: 'Profile', icon: Building2 },
  { route: 'OrgPayments', label: 'Payments', icon: CreditCard },
];

const adminTabs = [
  { route: 'AdminDashboard', label: 'Home', icon: Home },
  { route: 'AdminOrganizations', label: 'Orgs', icon: Building2 },
  { route: 'AdminUsers', label: 'Users', icon: Users },
  { route: 'AdminPayments', label: 'Payments', icon: CreditCard },
  { route: 'AdminOpportunities', label: 'Posts', icon: BriefcaseBusiness },
];

export const BOTTOM_TABS = {
  public: publicTabs,
  resident: residentTabs,
  organization: organizationTabs,
  superadmin: adminTabs,
};

export function withBottomNav(Screen, tabs) {
  function ScreenWithBottomNav(props) {
    return (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <Screen {...props} />
        </View>
        <BottomNav navigation={props.navigation} route={props.route} tabs={tabs} />
      </View>
    );
  }

  ScreenWithBottomNav.displayName = `WithBottomNav(${Screen.displayName || Screen.name || 'Screen'})`;
  return ScreenWithBottomNav;
}

function BottomNav({ navigation, route, tabs }) {
  const insets = useSafeAreaInsets();
  const selectedTab = [...tabs].reverse().find((tab) => (
    tab.route === route.name && (!tab.params || tab.params.page === route.params?.page)
  ));

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
        paddingTop: 7,
        paddingBottom: Math.max(insets.bottom, 7),
        paddingHorizontal: 3,
      }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = selectedTab === tab;
        return (
          <TouchableOpacity
            key={`${tab.route}-${tab.label}`}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
            onPress={() => navigation.navigate(tab.route, tab.params)}
            style={{ flex: 1, minWidth: 0, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 3 }}
          >
            <Icon size={20} color={active ? '#1E3A8A' : '#64748b'} strokeWidth={active ? 2.5 : 2} />
            <Text numberOfLines={1} style={{ color: active ? '#1E3A8A' : '#64748b', fontSize: 10, fontWeight: active ? '800' : '600' }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
