import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import axios from 'axios';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Crypto {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
  image: string;
  market_cap_rank: number;
}

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [topCryptos, setTopCryptos] = useState<Crypto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [portfolioValue] = useState(12450.50);
  const [portfolioChange] = useState(245.75);

  useEffect(() => {
    fetchTopCryptos();
  }, []);

  const fetchTopCryptos = async () => {
    try {
      const response = await axios.get(
        'https://api.coingecko.com/api/v3/coins/markets',
        {
          params: {
            vs_currency: 'usd',
            order: 'market_cap_desc',
            per_page: 5,
            page: 1,
            sparkline: false,
          },
        }
      );
      setTopCryptos(response.data);
    } catch (error) {
      console.error('Error fetching cryptos:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTopCryptos();
  };

  const renderCryptoItem = ({ item }: { item: Crypto }) => {
    const isPositive = (item.price_change_percentage_24h || 0) >= 0;
    const changeColor = isPositive ? '#00C853' : '#FF3B30';

    return (
      <TouchableOpacity
        onPress={() => router.push(`/crypto-detail?id=${item.id}`)}
        style={[
          styles.cryptoItem,
          {
            backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            borderColor: isDark ? '#333' : '#eee',
          },
        ]}
      >
        <View style={styles.cryptoLeft}>
          <Image source={{ uri: item.image }} style={styles.cryptoIcon} />
          <View style={styles.cryptoInfo}>
            <Text style={[styles.cryptoName, { color: isDark ? '#fff' : '#000' }]}>
              {item.name}
            </Text>
            <Text style={[styles.cryptoSymbol, { color: isDark ? '#999' : '#666' }]}>
              #{item.market_cap_rank}
            </Text>
          </View>
        </View>

        <View style={styles.cryptoRight}>
          <Text style={[styles.cryptoPrice, { color: isDark ? '#fff' : '#000' }]}>
            ${item.current_price.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
          <View style={[styles.changeBadge, { backgroundColor: changeColor + '20' }]}>
            <MaterialCommunityIcons
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={12}
              color={changeColor}
            />
            <Text style={[styles.changeText, { color: changeColor }]}>
              {isPositive ? '+' : ''}{(item.price_change_percentage_24h || 0).toFixed(2)}%
            </Text>
          </View>
        </View>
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

  const isPositiveChange = portfolioChange >= 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.greeting, { color: isDark ? '#999' : '#666' }]}>
              Welcome back
            </Text>
            <Text style={[styles.username, { color: isDark ? '#fff' : '#000' }]}>
              Crypto Trader
            </Text>
          </View>
          <View style={[styles.profileIcon, { backgroundColor: '#0066FF' }]}>
            <MaterialCommunityIcons name="account" size={24} color="#fff" />
          </View>
        </View>
      </View>

      {/* Portfolio Card */}
      <View style={styles.portfolioCardContainer}>
        <View
          style={[
            styles.portfolioCard,
            {
              backgroundColor: 'linear-gradient(135deg, #0066FF 0%, #0052CC 100%)',
            },
          ]}
        >
          <View style={styles.portfolioContent}>
            <Text style={styles.portfolioLabel}>Total Portfolio Value</Text>
            <Text style={styles.portfolioValue}>
              ${portfolioValue.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Text>

            <View style={styles.portfolioChange}>
              <MaterialCommunityIcons
                name={isPositiveChange ? 'trending-up' : 'trending-down'}
                size={16}
                color="#fff"
              />
              <Text style={styles.portfolioChangeText}>
                {isPositiveChange ? '+' : ''}${portfolioChange.toFixed(2)} (
                {((portfolioChange / portfolioValue) * 100).toFixed(2)}%)
              </Text>
            </View>
          </View>

          <View style={styles.portfolioActions}>
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#fff20' }]}>
              <MaterialCommunityIcons name="plus" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#fff20' }]}>
              <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActionsContainer}>
        <TouchableOpacity
          style={[
            styles.quickAction,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
              borderColor: isDark ? '#333' : '#eee',
            },
          ]}
        >
          <View style={[styles.actionIconBg, { backgroundColor: '#00C85320' }]}>
            <MaterialCommunityIcons name="arrow-bottom-left" size={20} color="#00C853" />
          </View>
          <Text style={[styles.actionLabel, { color: isDark ? '#fff' : '#000' }]}>
            Buy
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quickAction,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
              borderColor: isDark ? '#333' : '#eee',
            },
          ]}
        >
          <View style={[styles.actionIconBg, { backgroundColor: '#FF3B3020' }]}>
            <MaterialCommunityIcons name="arrow-top-right" size={20} color="#FF3B30" />
          </View>
          <Text style={[styles.actionLabel, { color: isDark ? '#fff' : '#000' }]}>
            Sell
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quickAction,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
              borderColor: isDark ? '#333' : '#eee',
            },
          ]}
        >
          <View style={[styles.actionIconBg, { backgroundColor: '#FF950020' }]}>
            <MaterialCommunityIcons name="arrow-down" size={20} color="#FF9500" />
          </View>
          <Text style={[styles.actionLabel, { color: isDark ? '#fff' : '#000' }]}>
            Deposit
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quickAction,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
              borderColor: isDark ? '#333' : '#eee',
            },
          ]}
        >
          <View style={[styles.actionIconBg, { backgroundColor: '#5AC8FA20' }]}>
            <MaterialCommunityIcons name="arrow-up" size={20} color="#5AC8FA" />
          </View>
          <Text style={[styles.actionLabel, { color: isDark ? '#fff' : '#000' }]}>
            Withdraw
          </Text>
        </TouchableOpacity>
      </View>

      {/* Top Cryptocurrencies */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            Top Cryptocurrencies
          </Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={topCryptos}
          renderItem={renderCryptoItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.cryptoList}
        />
      </View>

      {/* Crypto Education Videos */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            Crypto Education
          </Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>View all</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.videosContainer}>
          {[
            {
              id: '1',
              title: 'Bitcoin Explained for Beginners',
              channel: 'Coin Bureau',
              duration: '12:45',
              views: '2.1M',
              thumbnail: 'https://img.youtube.com/vi/41JCpzvnn_0/maxresdefault.jpg',
              url: 'https://youtube.com/watch?v=41JCpzvnn_0'
            },
            {
              id: '2',
              title: 'Ethereum 2.0 Complete Guide',
              channel: 'Whiteboard Crypto',
              duration: '18:32',
              views: '890K',
              thumbnail: 'https://img.youtube.com/vi/pycVClxWUN8/maxresdefault.jpg',
              url: 'https://youtube.com/watch?v=pycVClxWUN8'
            },
            {
              id: '3',
              title: 'DeFi Explained Simply',
              channel: 'Finematics',
              duration: '15:20',
              views: '1.5M',
              thumbnail: 'https://img.youtube.com/vi/k9HYC0EJU6E/maxresdefault.jpg',
              url: 'https://youtube.com/watch?v=k9HYC0EJU6E'
            },
            {
              id: '4',
              title: 'Crypto Trading Strategies',
              channel: 'InvestAnswers',
              duration: '22:15',
              views: '650K',
              thumbnail: 'https://img.youtube.com/vi/1YyAzVmP9xQ/maxresdefault.jpg',
              url: 'https://youtube.com/watch?v=1YyAzVmP9xQ'
            }
          ].map((video, index) => (
            <TouchableOpacity
              key={video.id}
              onPress={() => {
                // Open YouTube video
                Linking.openURL(video.url);
              }}
              style={[
                styles.videoCard,
                {
                  backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                  borderColor: isDark ? '#333' : '#eee',
                  marginLeft: index === 0 ? 0 : 12,
                },
              ]}
            >
              <View style={styles.videoThumbnail}>
                <Image
                  source={{ uri: `https://img.youtube.com/vi/${video.url.split('v=')[1]}/mqdefault.jpg` }}
                  style={styles.thumbnailImage}
                />
                <View style={styles.playButton}>
                  <MaterialCommunityIcons name="play" size={20} color="#fff" />
                </View>
                <View style={styles.durationBadge}>
                  <Text style={styles.durationText}>{video.duration}</Text>
                </View>
              </View>

              <View style={styles.videoInfo}>
                <Text style={[styles.videoTitle, { color: isDark ? '#fff' : '#000' }]} numberOfLines={2}>
                  {video.title}
                </Text>
                <Text style={[styles.videoChannel, { color: isDark ? '#999' : '#666' }]}>
                  {video.channel}
                </Text>
                <Text style={[styles.videoViews, { color: isDark ? '#666' : '#999' }]}>
                  {video.views} views
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Top Crypto Investors */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            Top Crypto Investors
          </Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>View all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.investorsGrid}>
          {[
            {
              id: '1',
              name: 'Michael Saylor',
              company: 'MicroStrategy',
              holdings: '$5.9B',
              crypto: 'Bitcoin',
              percentage: '+12.5%',
              avatar: 'https://pbs.twimg.com/profile_images/1518946055131967489/aWnZQiKT_400x400.jpg',
              isPositive: true
            },
            {
              id: '2',
              name: 'Elon Musk',
              company: 'Tesla/SpaceX',
              holdings: '$2.1B',
              crypto: 'Bitcoin & Dogecoin',
              percentage: '+8.3%',
              avatar: 'https://pbs.twimg.com/profile_images/1683325380441128960/yRsRRjGO_400x400.jpg',
              isPositive: true
            },
            {
              id: '3',
              name: 'Cathie Wood',
              company: 'ARK Invest',
              holdings: '$1.8B',
              crypto: 'Bitcoin',
              percentage: '+15.2%',
              avatar: 'https://pbs.twimg.com/profile_images/1344348264298221568/JdTMsIqI_400x400.jpg',
              isPositive: true
            },
            {
              id: '4',
              name: 'Tim Draper',
              company: 'Draper Associates',
              holdings: '$1.2B',
              crypto: 'Bitcoin',
              percentage: '+9.7%',
              avatar: 'https://pbs.twimg.com/profile_images/1577006074/tim-draper-headshot_400x400.jpg',
              isPositive: true
            }
          ].map((investor, index) => (
            <TouchableOpacity
              key={investor.id}
              style={[
                styles.investorCard,
                {
                  backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                  borderColor: isDark ? '#333' : '#eee',
                },
              ]}
            >
              <View style={styles.investorHeader}>
                <View style={styles.avatarContainer}>
                  <Image
                    source={{ uri: `https://ui-avatars.com/api/?name=${investor.name}&background=0066FF&color=fff&size=40` }}
                    style={styles.investorAvatar}
                  />
                  <View style={[styles.statusDot, { backgroundColor: '#00C853' }]} />
                </View>
                <View style={styles.investorInfo}>
                  <Text style={[styles.investorName, { color: isDark ? '#fff' : '#000' }]}>
                    {investor.name}
                  </Text>
                  <Text style={[styles.investorCompany, { color: isDark ? '#999' : '#666' }]}>
                    {investor.company}
                  </Text>
                </View>
              </View>

              <View style={styles.holdingsInfo}>
                <View style={styles.holdingsRow}>
                  <Text style={[styles.holdingsLabel, { color: isDark ? '#999' : '#666' }]}>
                    Holdings
                  </Text>
                  <Text style={[styles.holdingsValue, { color: isDark ? '#fff' : '#000' }]}>
                    {investor.holdings}
                  </Text>
                </View>

                <View style={styles.holdingsRow}>
                  <Text style={[styles.holdingsLabel, { color: isDark ? '#999' : '#666' }]}>
                    Asset
                  </Text>
                  <Text style={[styles.cryptoAsset, { color: '#0066FF' }]}>
                    {investor.crypto}
                  </Text>
                </View>

                <View style={styles.holdingsRow}>
                  <Text style={[styles.holdingsLabel, { color: isDark ? '#999' : '#666' }]}>
                    24h Change
                  </Text>
                  <View style={[styles.investorChangeContainer, { backgroundColor: '#00C85320' }]}>
                    <MaterialCommunityIcons
                      name="trending-up"
                      size={12}
                      color="#00C853"
                    />
                    <Text style={[styles.investorChangeText, { color: '#00C853' }]}>
                      {investor.percentage}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.investorActions}>
                <TouchableOpacity style={[styles.followButton, { backgroundColor: '#0066FF20' }]}>
                  <MaterialCommunityIcons name="account-plus" size={16} color="#0066FF" />
                  <Text style={[styles.followText, { color: '#0066FF' }]}>Follow</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.viewButton, { backgroundColor: isDark ? '#333' : '#ddd' }]}>
                  <MaterialCommunityIcons name="eye" size={16} color={isDark ? '#fff' : '#000'} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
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
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  username: {
    fontSize: 20,
    fontWeight: '700',
  },
  profileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  portfolioCardContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  portfolioCard: {
    backgroundColor: '#0066FF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  portfolioContent: {
    flex: 1,
  },
  portfolioLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
  },
  portfolioValue: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  portfolioChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  portfolioChangeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  portfolioActions: {
    flexDirection: 'column',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionIconBg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  seeAll: {
    color: '#0066FF',
    fontSize: 12,
    fontWeight: '600',
  },
  cryptoList: {
    gap: 8,
  },
  cryptoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  cryptoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cryptoIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  cryptoInfo: {
    flex: 1,
  },
  cryptoName: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  cryptoSymbol: {
    fontSize: 11,
  },
  cryptoRight: {
    alignItems: 'flex-end',
  },
  cryptoPrice: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  changeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  // Video styles
  videosContainer: {
    paddingLeft: 0,
  },
  videoCard: {
    width: 200,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  videoThumbnail: {
    position: 'relative',
    height: 120,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -15 }, { translateY: -15 }],
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  videoInfo: {
    padding: 12,
  },
  videoTitle: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    marginBottom: 6,
  },
  videoChannel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 4,
  },
  videoViews: {
    fontSize: 10,
  },
  // Investor styles
  investorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  investorCard: {
    width: '48%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  investorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 10,
  },
  investorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  investorInfo: {
    flex: 1,
  },
  investorName: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  investorCompany: {
    fontSize: 10,
  },
  holdingsInfo: {
    marginBottom: 12,
  },
  holdingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  holdingsLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
  holdingsValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  cryptoAsset: {
    fontSize: 11,
    fontWeight: '600',
  },
  investorChangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  investorChangeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  investorActions: {
    flexDirection: 'row',
    gap: 8,
  },
  followButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  followText: {
    fontSize: 11,
    fontWeight: '600',
  },
  viewButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
