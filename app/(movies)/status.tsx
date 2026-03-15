/**
 * Screen 1 - Trang chủ PhimCuaTui
 */

import { fetchGenres, getImageUrl, TMDBGenre } from '@/constants/api';
import { useMovies } from '@/contexts/MovieContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Movie } from '@/types/movie';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const PRIMARY = '#8311d4';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function StatusScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const bg = isDark ? '#1a1022' : '#f7f6f8';
  const cardBg = isDark ? '#2a1a3a' : '#fff';
  const textColor = isDark ? '#f1f5f9' : '#1e293b';
  const subtextColor = isDark ? '#94a3b8' : '#64748b';
  const searchBg = isDark ? 'rgba(51,36,68,0.7)' : 'rgba(226,222,230,0.5)';

  const { isOnline, isLoading, error, movies, loadMovies, getFavoriteMovies } = useMovies();

  const [genres, setGenres] = useState<TMDBGenre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);

  useEffect(() => {
    if (isOnline) {
      fetchGenres()
        .then(res => setGenres(res.genres))
        .catch(() => setGenres([]));
    }
  }, [isOnline]);

  const favoriteMovies = getFavoriteMovies();

  const filteredMovies = React.useMemo(() => {
    if (!selectedGenre) return movies.slice(0, 10);
    return movies.filter(m => m.genre_ids?.includes(selectedGenre)).slice(0, 10);
  }, [movies, selectedGenre]);

  const handleLoadData = async () => {
    if (!isOnline) {
      Alert.alert('Không có kết nối', 'Vui lòng kết nối internet để tải dữ liệu mới từ TMDB.', [{ text: 'OK' }]);
      return;
    }
    await loadMovies(true);
  };

  const handleMoviePress = (movieId: number) => {
    router.push(`/(movies)/${movieId}`);
  };

  const renderHorizontalCard = ({ item }: { item: Movie }) => (
    <TouchableOpacity
      style={styles.hCard}
      onPress={() => handleMoviePress(item.id)}
      activeOpacity={0.8}
    >
      <View style={styles.hPosterWrap}>
        <Image source={{ uri: getImageUrl(item.poster_path, 'w342') }} style={styles.hPoster} />
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={12} color="#FFD700" />
          <Text style={styles.ratingValue}>{item.vote_average.toFixed(1)}</Text>
        </View>
      </View>
      <Text style={[styles.hTitle, { color: textColor }]} numberOfLines={1}>{item.title}</Text>
    </TouchableOpacity>
  );

  const renderGridCard = ({ item }: { item: Movie }) => (
    <TouchableOpacity
      style={[styles.gridCard, { backgroundColor: cardBg }]}
      onPress={() => handleMoviePress(item.id)}
      activeOpacity={0.8}
    >
      <View style={styles.gridPosterWrap}>
        <Image source={{ uri: getImageUrl(item.poster_path, 'w342') }} style={styles.gridPoster} />
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={12} color="#FFD700" />
          <Text style={styles.ratingValue}>{item.vote_average.toFixed(1)}</Text>
        </View>
      </View>
      <View style={styles.gridInfo}>
        <Text style={[styles.gridTitle, { color: textColor }]} numberOfLines={1}>{item.title}</Text>
        <Text style={[styles.gridSub, { color: subtextColor }]}>
          {item.release_date ? new Date(item.release_date).getFullYear() : 'N/A'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: bg }]} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoWrap}>
            <Ionicons name="film" size={20} color="#fff" />
          </View>
          <Text style={[styles.appName, { color: textColor }]}>PhimCuaTui</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.statusDot, { backgroundColor: isOnline ? '#34C759' : '#FF3B30' }]} />
          <Text style={[styles.statusLabel, { color: subtextColor }]}>
            {isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>

      {/* Search */}
      <TouchableOpacity
        style={styles.searchSection}
        activeOpacity={0.7}
        onPress={() => router.replace('/(movies)')}
      >
        <View style={[styles.searchBar, { backgroundColor: searchBg }]}>
          <Ionicons name="search" size={18} color={subtextColor} />
          <Text style={[styles.searchInput, { color: subtextColor }]}>
            Tìm kiếm phim...
          </Text>
        </View>
      </TouchableOpacity>

      {/* Genre Filter */}
      {genres.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genreList}
          style={styles.genreSection}
        >
          <TouchableOpacity
            style={[
              styles.genreChip,
              !selectedGenre && styles.genreChipActive,
            ]}
            onPress={() => setSelectedGenre(null)}
          >
            <Text style={[styles.genreChipText, !selectedGenre && styles.genreChipTextActive]}>
              Tất cả
            </Text>
          </TouchableOpacity>
          {genres.map(g => (
            <TouchableOpacity
              key={g.id}
              style={[
                styles.genreChip,
                selectedGenre === g.id && styles.genreChipActive,
              ]}
              onPress={() => setSelectedGenre(prev => prev === g.id ? null : g.id)}
            >
              <Text style={[styles.genreChipText, selectedGenre === g.id && styles.genreChipTextActive]}>
                {g.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Error */}
      {error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}><Ionicons name="warning" size={14} color="#D32F2F" /> {error}</Text>
        </View>
      )}

      {/* Load Data Button (if no movies) */}
      {movies.length === 0 && (
        <View style={styles.emptySection}>
          <Text style={[styles.emptyTitle, { color: textColor }]}>Chưa có dữ liệu phim</Text>
          <Text style={[styles.emptySubtitle, { color: subtextColor }]}>
            Tải dữ liệu từ TMDB để bắt đầu khám phá
          </Text>
          <TouchableOpacity
            style={styles.loadButton}
            onPress={handleLoadData}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loadButtonText}><Ionicons name="cloud-download" size={16} color="#fff" /> Tải dữ liệu</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Recently Added - Horizontal Scroll */}
      {filteredMovies.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              {selectedGenre ? genres.find(g => g.id === selectedGenre)?.name : 'Mới thêm gần đây'}
            </Text>
            <TouchableOpacity onPress={() => router.replace('/(movies)')}>
              <Text style={styles.seeAll}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={filteredMovies}
            renderItem={renderHorizontalCard}
            keyExtractor={item => `h-${item.id}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hList}
          />
        </View>
      )}

      {/* Favorites - Grid */}
      {favoriteMovies.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>Phim yêu thích</Text>
            <TouchableOpacity onPress={() => router.replace('/(movies)/favorites')}>
              <Text style={styles.seeAll}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.grid}>
            {favoriteMovies.slice(0, 4).map(movie => (
              <View key={movie.id} style={styles.gridItem}>
                {renderGridCard({ item: movie })}
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Sync Button (when has movies) */}
      {movies.length > 0 && (
        <View style={styles.syncSection}>
          <TouchableOpacity
            style={styles.syncButton}
            onPress={handleLoadData}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.syncButtonText}><Ionicons name="sync" size={16} color="#fff" /> Đồng bộ dữ liệu</Text>
            )}
          </TouchableOpacity>
          <Text style={[styles.syncHint, { color: subtextColor }]}>
            {movies.length} phim • {isOnline ? 'Sẵn sàng đồng bộ' : 'Đang dùng dữ liệu offline'}
          </Text>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(131,17,212,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  appName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  // Search
  searchSection: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  // Genre Filter
  genreSection: {
    marginBottom: 8,
    paddingVertical: 4,
  },
  genreList: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: 'center',
  },
  genreChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(131,17,212,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(131,17,212,0.2)',
  },
  genreChipActive: {
    backgroundColor: PRIMARY,
    borderColor: PRIMARY,
  },
  genreChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8311d4',
  },
  genreChipTextActive: {
    color: '#fff',
  },
  // Error
  errorCard: {
    marginHorizontal: 20,
    backgroundColor: 'rgba(198,40,40,0.1)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '500',
  },
  // Empty state
  emptySection: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  loadButton: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  loadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  // Sections
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
  },
  seeAll: {
    color: PRIMARY,
    fontSize: 14,
    fontWeight: '700',
  },
  // Horizontal cards
  hList: {
    paddingHorizontal: 20,
    gap: 14,
  },
  hCard: {
    width: 150,
    gap: 8,
  },
  hPosterWrap: {
    width: 150,
    height: 225,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  hPoster: {
    width: '100%',
    height: '100%',
    backgroundColor: '#2a1a3a',
  },
  hTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  // Rating badge
  ratingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 3,
  },
  ratingValue: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 14,
  },
  gridItem: {
    width: (SCREEN_WIDTH - 54) / 2,
  },
  gridCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  gridPosterWrap: {
    width: '100%',
    aspectRatio: 2 / 3,
    overflow: 'hidden',
  },
  gridPoster: {
    width: '100%',
    height: '100%',
    backgroundColor: '#2a1a3a',
  },
  gridInfo: {
    padding: 10,
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  gridSub: {
    fontSize: 12,
  },
  // Sync
  syncSection: {
    alignItems: 'center',
    marginTop: 32,
    paddingHorizontal: 20,
  },
  syncButton: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 50,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  syncButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  syncHint: {
    marginTop: 10,
    fontSize: 13,
  },
});
