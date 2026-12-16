import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import React, { Suspense, useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './src/context/AuthContext.jsx';
import { View, ActivityIndicator } from 'react-native';
import { BOTTOM_TABS, withBottomNav } from './src/components/BottomNav.jsx';

const Stack = createNativeStackNavigator();

const LandingScreen = React.lazy(() => import('./src/screens/public/LandingScreen.jsx'));
const HomeScreen = React.lazy(() => import('./src/screens/public/HomeScreen.jsx'));
const InfoScreen = React.lazy(() => import('./src/screens/public/InfoScreen.jsx'));
const LoginScreen = React.lazy(() => import('./src/screens/auth/LoginScreen.jsx'));
const RegisterScreen = React.lazy(() => import('./src/screens/auth/RegisterScreen.jsx'));
const RegisterOrgScreen = React.lazy(() => import('./src/screens/auth/RegisterOrgScreen.jsx'));

const LandingWithNav = withBottomNav(LandingScreen, BOTTOM_TABS.public);
const HomeWithNav = withBottomNav(HomeScreen, BOTTOM_TABS.public);
const LoginWithNav = withBottomNav(LoginScreen, BOTTOM_TABS.public);
const RegisterWithNav = withBottomNav(RegisterScreen, BOTTOM_TABS.public);
const RegisterOrgWithNav = withBottomNav(RegisterOrgScreen, BOTTOM_TABS.public);
const PublicInfoWithNav = withBottomNav(InfoScreen, BOTTOM_TABS.public);

function AuthStack() {
  return (
    <Stack.Navigator initialRouteName="Landing" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Landing" component={LandingWithNav} />
      <Stack.Screen name="Home" component={HomeWithNav} />
      <Stack.Screen name="Login" component={LoginWithNav} />
      <Stack.Screen name="Register" component={RegisterWithNav} />
      <Stack.Screen name="RegisterOrg" component={RegisterOrgWithNav} />
      <Stack.Screen name="Info" component={PublicInfoWithNav} options={{ title: 'WorkLinkHub' }} />
    </Stack.Navigator>
  );
}

const BrowseScreen = React.lazy(() => import('./src/screens/resident/BrowseScreen.jsx'));
const OpportunityDetailScreen = React.lazy(() => import('./src/screens/resident/OpportunityDetailScreen.jsx'));
const FollowingScreen = React.lazy(() => import('./src/screens/resident/FollowingScreen.jsx'));
const NotificationsScreen = React.lazy(() => import('./src/screens/resident/NotificationsScreen.jsx'));
const SavedScreen = React.lazy(() => import('./src/screens/resident/SavedScreen.jsx'));
const ProfileScreen = React.lazy(() => import('./src/screens/resident/ProfileScreen.jsx'));
const OrganizationsScreen = React.lazy(() => import('./src/screens/resident/OrganizationsScreen.jsx'));
const SettingsScreen = React.lazy(() => import('./src/screens/resident/SettingsScreen.jsx'));

const ResidentBrowseWithNav = withBottomNav(BrowseScreen, BOTTOM_TABS.resident);
const OpportunityDetailWithNav = withBottomNav(OpportunityDetailScreen, BOTTOM_TABS.resident);
const FollowingWithNav = withBottomNav(FollowingScreen, BOTTOM_TABS.resident);
const NotificationsWithNav = withBottomNav(NotificationsScreen, BOTTOM_TABS.resident);
const SavedWithNav = withBottomNav(SavedScreen, BOTTOM_TABS.resident);
const ProfileWithNav = withBottomNav(ProfileScreen, BOTTOM_TABS.resident);
const OrganizationsWithNav = withBottomNav(OrganizationsScreen, BOTTOM_TABS.resident);
const SettingsWithNav = withBottomNav(SettingsScreen, BOTTOM_TABS.resident);
const ResidentInfoWithNav = withBottomNav(InfoScreen, BOTTOM_TABS.resident);

function ResidentStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: '#2563EB', elevation: 0 },
        headerTintColor: '#fff',
        headerTitleStyle: { fontFamily: 'Poppins_600SemiBold' },
      }}
    >
      <Stack.Screen name="Browse" component={ResidentBrowseWithNav} options={{ title: 'Browse' }} />
      <Stack.Screen name="OpportunityDetail" component={OpportunityDetailWithNav} options={{ title: 'Opportunity' }} />
      <Stack.Screen name="Following" component={FollowingWithNav} options={{ title: 'Following' }} />
      <Stack.Screen name="Notifications" component={NotificationsWithNav} options={{ title: 'Notifications' }} />
      <Stack.Screen name="Saved" component={SavedWithNav} options={{ title: 'Saved' }} />
      <Stack.Screen name="Profile" component={ProfileWithNav} options={{ title: 'Profile' }} />
      <Stack.Screen name="Organizations" component={OrganizationsWithNav} options={{ title: 'Organizations' }} />
      <Stack.Screen name="Settings" component={SettingsWithNav} options={{ title: 'Settings' }} />
      <Stack.Screen name="Info" component={ResidentInfoWithNav} options={{ title: 'WorkLinkHub' }} />
    </Stack.Navigator>
  );
}

const OrgDashboardScreen = React.lazy(() => import('./src/screens/org/OrgDashboardScreen.jsx'));
const OrgOpportunitiesScreen = React.lazy(() => import('./src/screens/org/OrgOpportunitiesScreen.jsx'));
const OrgProfileScreen = React.lazy(() => import('./src/screens/org/OrgProfileScreen.jsx'));
const OrgPaymentsScreen = React.lazy(() => import('./src/screens/org/OrgPaymentsScreen.jsx'));

const OrgDashboardWithNav = withBottomNav(OrgDashboardScreen, BOTTOM_TABS.organization);
const OrgOpportunitiesWithNav = withBottomNav(OrgOpportunitiesScreen, BOTTOM_TABS.organization);
const OrgProfileWithNav = withBottomNav(OrgProfileScreen, BOTTOM_TABS.organization);
const OrgPaymentsWithNav = withBottomNav(OrgPaymentsScreen, BOTTOM_TABS.organization);

function OrganizationStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: '#2563EB', elevation: 0 },
        headerTintColor: '#fff',
        headerTitleStyle: { fontFamily: 'Poppins_600SemiBold' },
      }}
    >
      <Stack.Screen name="OrgDashboard" component={OrgDashboardWithNav} options={{ title: 'Dashboard' }} />
      <Stack.Screen name="OrgOpportunities" component={OrgOpportunitiesWithNav} options={{ title: 'Opportunities' }} />
      <Stack.Screen name="OrgProfile" component={OrgProfileWithNav} options={{ title: 'Organization' }} />
      <Stack.Screen name="OrgPayments" component={OrgPaymentsWithNav} options={{ title: 'Payments' }} />
    </Stack.Navigator>
  );
}

const AdminDashboardScreen = React.lazy(() => import('./src/screens/admin/AdminDashboardScreen.jsx'));
const AdminOrganizationsScreen = React.lazy(() => import('./src/screens/admin/AdminOrganizationsScreen.jsx'));
const AdminUsersScreen = React.lazy(() => import('./src/screens/admin/AdminUsersScreen.jsx'));
const AdminPaymentsScreen = React.lazy(() => import('./src/screens/admin/AdminPaymentsScreen.jsx'));
const AdminOpportunitiesScreen = React.lazy(() => import('./src/screens/admin/AdminOpportunitiesScreen.jsx'));

const AdminDashboardWithNav = withBottomNav(AdminDashboardScreen, BOTTOM_TABS.superadmin);
const AdminOrganizationsWithNav = withBottomNav(AdminOrganizationsScreen, BOTTOM_TABS.superadmin);
const AdminUsersWithNav = withBottomNav(AdminUsersScreen, BOTTOM_TABS.superadmin);
const AdminPaymentsWithNav = withBottomNav(AdminPaymentsScreen, BOTTOM_TABS.superadmin);
const AdminOpportunitiesWithNav = withBottomNav(AdminOpportunitiesScreen, BOTTOM_TABS.superadmin);

function AdminStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: '#2563EB', elevation: 0 },
        headerTintColor: '#fff',
        headerTitleStyle: { fontFamily: 'Poppins_600SemiBold' },
      }}
    >
      <Stack.Screen name="AdminDashboard" component={AdminDashboardWithNav} options={{ title: 'Admin' }} />
      <Stack.Screen name="AdminOrganizations" component={AdminOrganizationsWithNav} options={{ title: 'Organizations' }} />
      <Stack.Screen name="AdminUsers" component={AdminUsersWithNav} options={{ title: 'Users' }} />
      <Stack.Screen name="AdminPayments" component={AdminPaymentsWithNav} options={{ title: 'Payments' }} />
      <Stack.Screen name="AdminOpportunities" component={AdminOpportunitiesWithNav} options={{ title: 'Opportunities' }} />
    </Stack.Navigator>
  );
}

function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return (
      <NavigationContainer>
        <StatusBar style="auto" />
        <AuthStack />
      </NavigationContainer>
    );
  }

  const RoleStack = {
    resident: ResidentStack,
    organization: OrganizationStack,
    superadmin: AdminStack,
  }[user.role];

  if (!RoleStack) {
    return (
      <NavigationContainer>
        <StatusBar style="auto" />
        <AuthStack />
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <RoleStack />
    </NavigationContainer>
  );
}

function LoadingScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color="#0F766E" />
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useEffect(() => {
    if (fontError) console.error('Unable to load WorkLinkHub fonts', fontError);
  }, [fontError]);

  if (!fontsLoaded && !fontError) return <LoadingScreen />;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Suspense fallback={<LoadingScreen />}>
          <AppNavigator />
        </Suspense>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
