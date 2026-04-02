import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Linking,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface NewsArticle {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

export default function NewsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('cryptocurrency');

  const categories = [
    { key: 'cryptocurrency', label: 'Crypto' },
    { key: 'bitcoin', label: 'Bitcoin' },
    { key: 'ethereum', label: 'Ethereum' },
    { key: 'blockchain', label: 'Blockchain' },
    { key: 'defi', label: 'DeFi' },
    { key: 'nft', label: 'NFT' },
  ];

  const fetchNews = async () => {
    try {
      const response = await axios.get(
        `https://newsapi.org/v2/everything`,
        {
          params: {
            q: selectedCategory,
            language: 'en',
            sortBy: 'publishedAt',
            pageSize: 20,
            apiKey: '08e7cdde42a04154b9081776284b3c43', // Using the NewsAPI key from the user's request
          },
        }
      );
      setNews(response.data.articles || []);
    } catch (error) {
      console.error('Error fetching news:', error);
      // Fallback to mock data if API fails
      setNews([
        {
          source: { id: null, name: 'CoinDesk' },
          author: 'CoinDesk Staff',
          title: 'Bitcoin Hits New All-Time High Amid Institutional Adoption',
          description: 'Bitcoin reached a new all-time high as major institutions continue to adopt cryptocurrency.',
          url: 'https://coindesk.com',
          urlToImage: null,
          publishedAt: new Date().toISOString(),
          content: 'Bitcoin has reached a new milestone...',
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNews();
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const published = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - published.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;

    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks}w ago`;
  };

  const renderNewsItem = ({ item }: { item: NewsArticle }) => {
    return (
      <TouchableOpacity
        onPress={() => Linking.openURL(item.url)}
        style={[
          styles.newsCard,
          {
            backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            borderColor: isDark ? '#333' : '#eee',
          },
        ]}
      >
        {item.urlToImage && (
          <Image source={{ uri: item.urlToImage }} style={styles.newsImage} />
        )}

        <View style={styles.newsContent}>
          <Text style={[styles.newsTitle, { color: isDark ? '#fff' : '#000' }]}>
            {item.title}
          </Text>

          {item.description && (
            <Text
              style={[styles.newsDescription, { color: isDark ? '#999' : '#666' }]}
              numberOfLines={2}
            >
              {item.description}
            </Text>
          )}

          <View style={styles.newsMeta}>
            <Text style={[styles.newsSource, { color: isDark ? '#666' : '#999' }]}>
              {item.source.name}
            </Text>
            <Text style={[styles.newsTime, { color: isDark ? '#666' : '#999' }]}>
              {formatTimeAgo(item.publishedAt)}
            </Text>
          </View>
        </View>

        <MaterialCommunityIcons
          name="chevron-right"
          size={24}
          color={isDark ? '#666' : '#999'}
          style={styles.chevron}
        />
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
        <ActivityIndicator size="large" color="#0066FF" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <Text style={[styles.headerTitle, { color: isDark ? '#fff' : '#000' }]}>
          Crypto News
        </Text>
      </View>

      {/* Category Filter */}
      <View style={styles.categoryContainer}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.key}
            onPress={() => setSelectedCategory(category.key)}
            style={[
              styles.categoryButton,
              {
                backgroundColor: selectedCategory === category.key ? '#0066FF' : isDark ? '#1a1a1a' : '#f0f0f0',
              },
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                {
                  color: selectedCategory === category.key ? '#fff' : isDark ? '#999' : '#666',
                  fontWeight: selectedCategory === category.key ? '700' : '500',
                },
              ]}
            >
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* News List */}
      <FlatList
        data={news}
        renderItem={renderNewsItem}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.newsList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      />

      {news.length === 0 && !loading && (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="newspaper-variant-outline" size={48} color="#999" />
          <Text style={[styles.emptyText, { color: isDark ? '#999' : '#666' }]}>
            No news available
          </Text>
          <TouchableOpacity onPress={fetchNews} style={styles.retryButton}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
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
  categoryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  newsList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  newsCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  newsImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  newsContent: {
    padding: 16,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    marginBottom: 8,
  },
  newsDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  newsMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  newsSource: {
    fontSize: 12,
    fontWeight: '500',
  },
  newsTime: {
    fontSize: 12,
  },
  chevron: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -12 }],
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#0066FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
