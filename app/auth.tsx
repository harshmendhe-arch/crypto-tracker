import { auth } from '@/config/firebase';
import { Language, translations } from '@/constants/translations';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useLanguage } from '@/hooks/use-language';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signInWithPopup,
} from 'firebase/auth';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const getTranslation = (language: Language, key: keyof typeof translations.en): string => {
  return (translations[language] as Record<string, string>)[key] || (translations.en as Record<string, string>)[key];
};

const LANGUAGES: { code: Language; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिंदी' },
  { code: 'mr', name: 'मराठी' },
  { code: 'de', name: 'Deutsch' },
];

export default function AuthScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { language, setLanguage } = useLanguage();
  const t = (key: keyof typeof translations.en): string => getTranslation(language, key);

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Check if user is already logged in
  useEffect(() => {
    console.log('AuthScreen: Checking auth state...');
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('AuthScreen: Auth state changed, user:', user ? user.email : 'null');
      setIsCheckingAuth(false);
      if (user) {
        // User is logged in, redirect to home
        console.log('AuthScreen: User logged in, redirecting to tabs');
        router.replace('/(tabs)');
      }
    });

    return () => unsubscribe();
  }, []);

  if (isCheckingAuth) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
        <ActivityIndicator size="large" color="#0066FF" />
      </View>
    );
  }

  const handleEmailLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('Login Error:', error);
      if (error.code === 'auth/user-not-found') {
        Alert.alert('Error', 'User not found. Please create an account first.');
      } else if (error.code === 'auth/wrong-password') {
        Alert.alert('Error', 'Incorrect password.');
      } else {
        Alert.alert('Login Failed', error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignUp = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      Alert.alert('Success', 'Account created! You are now logged in.');
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('Sign Up Error:', error);
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Error', 'Email already in use. Please log in instead.');
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert('Error', 'Invalid email address.');
      } else {
        Alert.alert('Sign Up Failed', error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    try {
      if (Platform.OS === 'web') {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
        router.replace('/(tabs)');
      } else {
        Alert.alert('Coming Soon', 'Mobile authentication coming soon. Please use web version.');
      }
    } catch (error: any) {
      console.error('Google Auth Error:', error);
      if (error.code === 'auth/popup-blocked') {
        Alert.alert('Error', 'Please allow pop-ups for this site');
      } else if (error.code === 'auth/popup-closed-by-user') {
        Alert.alert('Cancelled', 'Sign-in was cancelled');
      } else {
        Alert.alert('Auth Failed', error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Language Selector */}
      <View style={styles.languageSelector}>
        {LANGUAGES.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            onPress={() => setLanguage(lang.code)}
            style={[
              styles.languageBadge,
              {
                backgroundColor: language === lang.code ? '#0066FF' : isDark ? '#1a1a1a' : '#f0f0f0',
                borderColor: language === lang.code ? '#0066FF' : isDark ? '#333' : '#ddd',
              },
            ]}
          >
            <Text
              style={[
                styles.languageBadgeText,
                { color: language === lang.code ? '#fff' : isDark ? '#fff' : '#000' },
              ]}
            >
              {lang.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Header */}
      <View style={styles.header}>
        <MaterialCommunityIcons
          name="bitcoin"
          size={60}
          color="#F7931A"
          style={{ marginBottom: 16 }}
        />
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>
          Crypto Tracker
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? '#999' : '#666' }]}>
          {isLogin ? 'Welcome Back' : 'Join Us Today'}
        </Text>
      </View>

      {/* Form */}
      <View style={styles.formContainer}>
        {/* Email Input */}
        <View style={styles.inputWrapper}>
          <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>Email</Text>
          <View
            style={[
              styles.inputContainer,
              { borderColor: isDark ? '#333' : '#ddd', backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' },
            ]}
          >
            <MaterialCommunityIcons name="email-outline" size={20} color="#0066FF" />
            <TextInput
              style={[styles.input, { color: isDark ? '#fff' : '#000' }]}
              placeholder="your@email.com"
              placeholderTextColor={isDark ? '#666' : '#999'}
              value={email}
              onChangeText={setEmail}
              editable={!isLoading}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* Password Input */}
        <View style={styles.inputWrapper}>
          <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>Password</Text>
          <View
            style={[
              styles.inputContainer,
              { borderColor: isDark ? '#333' : '#ddd', backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' },
            ]}
          >
            <MaterialCommunityIcons name="lock-outline" size={20} color="#0066FF" />
            <TextInput
              style={[styles.input, { color: isDark ? '#fff' : '#000' }]}
              placeholder="Enter password"
              placeholderTextColor={isDark ? '#666' : '#999'}
              value={password}
              onChangeText={setPassword}
              editable={!isLoading}
              secureTextEntry
            />
          </View>
        </View>

        {/* Confirm Password (only for sign up) */}
        {!isLogin && (
          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: isDark ? '#fff' : '#000' }]}>Confirm Password</Text>
            <View
              style={[
                styles.inputContainer,
                { borderColor: isDark ? '#333' : '#ddd', backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' },
              ]}
            >
              <MaterialCommunityIcons name="lock-check-outline" size={20} color="#0066FF" />
              <TextInput
                style={[styles.input, { color: isDark ? '#fff' : '#000' }]}
                placeholder="Confirm password"
                placeholderTextColor={isDark ? '#666' : '#999'}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!isLoading}
                secureTextEntry
              />
            </View>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, { opacity: isLoading ? 0.6 : 1 }]}
          onPress={isLogin ? handleEmailLogin : handleEmailSignUp}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>
              {isLogin ? 'Login' : 'Sign Up'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={[styles.divider, { backgroundColor: isDark ? '#333' : '#ddd' }]} />
          <Text style={[styles.dividerText, { color: isDark ? '#999' : '#666' }]}>OR</Text>
          <View style={[styles.divider, { backgroundColor: isDark ? '#333' : '#ddd' }]} />
        </View>

        {/* Google Button */}
        <TouchableOpacity
          style={[
            styles.googleButton,
            { borderColor: isDark ? '#333' : '#ddd', backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' },
          ]}
          onPress={handleGoogleAuth}
          disabled={isLoading}
        >
          <MaterialCommunityIcons name="google" size={24} color="#DD4B39" />
          <Text style={[styles.googleButtonText, { color: isDark ? '#fff' : '#000' }]}>
            {isLogin ? 'Login with Google' : 'Sign Up with Google'}
          </Text>
        </TouchableOpacity>

        {/* Toggle Login/Sign Up */}
        <View style={styles.toggleContainer}>
          <Text style={[styles.toggleText, { color: isDark ? '#999' : '#666' }]}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
          </Text>
          <TouchableOpacity
            onPress={() => {
              setIsLogin(!isLogin);
              setEmail('');
              setPassword('');
              setConfirmPassword('');
            }}
            disabled={isLoading}
          >
            <Text style={styles.toggleLink}>
              {isLogin ? 'Sign Up' : 'Login'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  languageSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    flexWrap: 'wrap',
  },
  languageBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  languageBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  formContainer: {
    paddingHorizontal: 16,
    marginBottom: 40,
  },
  inputWrapper: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#0066FF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    gap: 12,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '600',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 10,
  },
  googleButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    gap: 4,
  },
  toggleText: {
    fontSize: 14,
  },
  toggleLink: {
    color: '#0066FF',
    fontSize: 14,
    fontWeight: '700',
  },
});
