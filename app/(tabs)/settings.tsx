import { auth } from '@/config/firebase';
import { Language, translations } from '@/constants/translations';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useLanguage } from '@/hooks/use-language';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
    onAuthStateChanged,
    signOut,
    User,
} from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

interface SettingsItem {
  id: string;
  title: string;
  description?: string;
  type: 'toggle' | 'button' | 'input';
  value?: boolean;
  onPress?: () => void;
  onChange?: (value: boolean) => void;
}

const LANGUAGES: { code: Language; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिंदी' },
  { code: 'mr', name: 'मराठी' },
  { code: 'de', name: 'Deutsch' },
];

const getTranslation = (language: Language, key: keyof typeof translations.en): string => {
  return (translations[language] as Record<string, string>)[key] || (translations.en as Record<string, string>)[key];
};

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { language, setLanguage } = useLanguage();
  const t = (key: keyof typeof translations.en): string => getTranslation(language, key);
  const router = useRouter();

  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(isDark);
  const [twoFA, setTwoFA] = useState(false);
  const [biometric, setBiometric] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  // Get current logged-in user
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    Alert.alert(t('signOut'), 'Are you sure?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: t('signOut'),
        onPress: async () => {
          try {
            await signOut(auth);
            router.replace('/auth');
          } catch (error) {
            Alert.alert('Error', 'Failed to sign out');
          }
        },
      },
    ]);
  };

  const renderSettingItem = (item: SettingsItem) => {
    switch (item.type) {
      case 'toggle':
        return (
          <View
            key={item.id}
            style={[
              styles.settingItem,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <View style={styles.settingLeft}>
              <Text style={[styles.settingTitle, { color: isDark ? '#fff' : '#000' }]}>
                {item.title}
              </Text>
              {item.description && (
                <Text style={[styles.settingDescription, { color: isDark ? '#999' : '#666' }]}>
                  {item.description}
                </Text>
              )}
            </View>
            <Switch
              value={item.value || false}
              onValueChange={item.onChange}
              trackColor={{ false: '#ccc', true: '#0066FF' }}
            />
          </View>
        );

      case 'button':
        return (
          <TouchableOpacity
            key={item.id}
            onPress={item.onPress}
            style={[
              styles.settingItem,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <View style={styles.settingLeft}>
              <Text style={[styles.settingTitle, { color: isDark ? '#fff' : '#000' }]}>
                {item.title}
              </Text>
              {item.description && (
                <Text style={[styles.settingDescription, { color: isDark ? '#999' : '#666' }]}>
                  {item.description}
                </Text>
              )}
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={24}
              color={isDark ? '#666' : '#999'}
            />
          </TouchableOpacity>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <ScrollView style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
          <Text style={[styles.headerTitle, { color: isDark ? '#fff' : '#000' }]}>
            {t('settings')}
          </Text>
        </View>

        {/* Account Section */}
        {user ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
              {t('account')}
            </Text>
            <View
              style={[
                styles.userInfoCard,
                {
                  backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                  borderColor: isDark ? '#333' : '#eee',
                },
              ]}
            >
              <View style={styles.userInfoContent}>
                <Text style={[styles.userInfoTitle, { color: isDark ? '#fff' : '#000' }]}>
                  {user.displayName || 'User'}
                </Text>
                <Text style={[styles.userInfoEmail, { color: isDark ? '#999' : '#666' }]}>
                  {user.email}
                </Text>
                <Text style={[styles.userInfoStatus, { color: '#0066FF' }]}>
                  {t('verified')}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="check-circle"
                size={32}
                color="#0066FF"
              />
            </View>

            <TouchableOpacity
              onPress={handleSignOut}
              style={[
                styles.signOutButton,
                {
                  backgroundColor: '#FF3B3010',
                  borderColor: '#FF3B30',
                },
              ]}
            >
              <Text style={[styles.settingTitle, { color: '#FF3B30' }]}>
                {t('signOut')}
              </Text>
              <MaterialCommunityIcons name="logout" size={20} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
              {t('account')}
            </Text>
            <View
              style={[
                styles.userInfoCard,
                {
                  backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                  borderColor: isDark ? '#333' : '#eee',
                },
              ]}
            >
              <View style={styles.userInfoContent}>
                <Text style={[styles.userInfoTitle, { color: isDark ? '#fff' : '#000' }]}>
                  Welcome to Crypto Tracker
                </Text>
                <Text style={[styles.userInfoEmail, { color: isDark ? '#999' : '#666' }]}>
                  Sign in to access your portfolio and personalized features
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/auth')}
              style={[
                styles.signOutButton,
                {
                  backgroundColor: '#0066FF',
                  borderColor: '#0066FF',
                },
              ]}
            >
              <Text style={[styles.settingTitle, { color: '#fff' }]}>
                Sign In / Sign Up
              </Text>
              <MaterialCommunityIcons name="login" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {/* Language Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            {t('language')}
          </Text>
          <TouchableOpacity
            onPress={() => setShowLanguageModal(true)}
            style={[
              styles.settingItem,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <View style={styles.settingLeft}>
              <Text style={[styles.settingTitle, { color: isDark ? '#fff' : '#000' }]}>
                {LANGUAGES.find((l) => l.code === language)?.name}
              </Text>
              <Text style={[styles.settingDescription, { color: isDark ? '#999' : '#666' }]}>
                {t('selectLanguage')}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={isDark ? '#666' : '#999'} />
          </TouchableOpacity>
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            {t('notifications')}
          </Text>

          {renderSettingItem({
            id: 'notifications',
            title: t('pushNotifications'),
            description: t('receivePriceAlerts'),
            type: 'toggle',
            value: notifications,
            onChange: setNotifications,
          })}
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            {t('security')}
          </Text>

          {renderSettingItem({
            id: 'twofa',
            title: t('twoFactorAuth'),
            description: t('addExtraSecurity'),
            type: 'toggle',
            value: twoFA,
            onChange: setTwoFA,
          })}

          {renderSettingItem({
            id: 'biometric',
            title: t('biometricLogin'),
            description: t('useFingerprintOrFace'),
            type: 'toggle',
            value: biometric,
            onChange: setBiometric,
          })}

          {renderSettingItem({
            id: 'password',
            title: t('changePassword'),
            description: t('updatePassword'),
            type: 'button',
            onPress: () => {
              if (Platform.OS === 'web') {
                Alert.alert(
                  t('changePassword'),
                  'Redirecting to password reset page in your Firebase console. Coming to app soon!'
                );
              } else {
                Alert.alert(t('changePassword'), t('passwordChangeComingSoon'));
              }
            },
          })}
        </View>

        {/* Display Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            {t('display')}
          </Text>

          {renderSettingItem({
            id: 'darkmode',
            title: t('darkMode'),
            description: t('useDarkTheme'),
            type: 'toggle',
            value: darkMode,
            onChange: setDarkMode,
          })}
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            {t('about')}
          </Text>

          {renderSettingItem({
            id: 'version',
            title: t('appVersion'),
            description: '1.0.0',
            type: 'button',
            onPress: () => {
              Alert.alert(t('appVersion'), 'Crypto Tracker v1.0.0');
            },
          })}

          {renderSettingItem({
            id: 'privacy',
            title: t('privacyPolicy'),
            description: t('readPrivacyPolicy'),
            type: 'button',
            onPress: () => {
              if (Platform.OS === 'web') {
                window.open('https://example.com/privacy', '_blank');
              } else {
                Alert.alert(t('privacyPolicy'), 'Opening in browser...');
              }
            },
          })}

          {renderSettingItem({
            id: 'terms',
            title: t('termsOfService'),
            description: t('readTermsOfService'),
            type: 'button',
            onPress: () => {
              if (Platform.OS === 'web') {
                window.open('https://example.com/terms', '_blank');
              } else {
                Alert.alert(t('termsOfService'), 'Opening in browser...');
              }
            },
          })}

          {renderSettingItem({
            id: 'support',
            title: t('support'),
            description: t('contactSupport'),
            type: 'button',
            onPress: () => {
              if (Platform.OS === 'web') {
                window.location.href = 'mailto:support@cryptotracker.com';
              } else {
                Alert.alert(t('support'), t('supportEmail'));
              }
            },
          })}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1a1a1a' : '#fff' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: isDark ? '#fff' : '#000' }]}>
                {t('language')}
              </Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={isDark ? '#fff' : '#000'} />
              </TouchableOpacity>
            </View>

            {LANGUAGES.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                onPress={() => {
                  setLanguage(lang.code);
                  setShowLanguageModal(false);
                }}
                style={[
                  styles.languageOption,
                  {
                    backgroundColor: language === lang.code ? '#0066FF20' : 'transparent',
                    borderColor: language === lang.code ? '#0066FF' : isDark ? '#333' : '#eee',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.languageText,
                    {
                      color: isDark ? '#fff' : '#000',
                      fontWeight: language === lang.code ? '700' : '500',
                    },
                  ]}
                >
                  {lang.name}
                </Text>
                {language === lang.code && <MaterialCommunityIcons name="check" size={24} color="#0066FF" />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: 16,
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  settingLeft: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
  },
  userInfoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  userInfoContent: {
    flex: 1,
  },
  userInfoTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  userInfoEmail: {
    fontSize: 13,
    marginBottom: 6,
  },
  userInfoStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  languageText: {
    fontSize: 16,
  },
  signOutButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
  },
});
