/**
 * Screen 4 - Danh sách phim yêu thích
 */

import { getImageUrl } from '@/constants/api';
import { Colors } from '@/constants/theme';
import { useMovies } from '@/contexts/MovieContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Movie } from '@/types/movie';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function FavoritesScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const { getFavoriteMovies, toggleFavorite } = useMovies();
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteMovies = getFavoriteMovies();

  const filteredFavorites = React.useMemo(() => {
    if (!searchQuery.trim()) {
      return favoriteMovies;
    }
    const lowerQuery = searchQuery.toLowerCase().trim();
    return favoriteMovies.filter(
      movie =>
        movie.title.toLowerCase().includes(lowerQuery) ||
        movie.original_title.toLowerCase().includes(lowerQuery)
    );
  }, [favoriteMovies, searchQuery]);

  const handleMoviePress = (movieId: number) => {
    router.push(`/(movies)/${movieId}`);
  };

  const handleToggleFavorite = (movieId: number, event: any) => {
    event.stopPropagation();
    toggleFavorite(movieId);
  };

  const renderMovieItem = ({ item }: { item: Movie }) => (
    <TouchableOpacity
      style={[
        styles.movieCard,
        {
          backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#fff',
          borderColor: '#FFD700',
          borderWidth: 2,
        },
      ]}
      onPress={() => handleMoviePress(item.id)}
      activeOpacity={0.7}
    >
      <Image source={{ uri: getImageUrl(item.poster_path, 'w185') }} style={styles.poster} />

      <View style={styles.movieInfo}>
        <Text style={[styles.movieTitle, { color: colors.text }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.movieYear, { color: colors.icon }]}>
          {item.release_date ? new Date(item.release_date).getFullYear() : 'N/A'}
        </Text>
        <View style={styles.ratingRow}>
          <Text style={[styles.rating, { color: '#FFD700' }]}><Ionicons name="star" size={13} color="#FFD700" /> {item.vote_average.toFixed(1)}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={e => handleToggleFavorite(item.id, e)}
      >
        <Text style={styles.favoriteIcon}><Ionicons name="heart" size={22} color="#FF3B30" /></Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}><Ionicons name="heart" size={22} color="#FF3B30" /> Phim yêu thích</Text>
        <Text style={[styles.subtitle, { color: colors.icon }]}>
          {favoriteMovies.length} phim đã lưu
        </Text>

        {favoriteMovies.length > 0 && (
          <View
            style={[
              styles.searchContainer,
              {
                backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f5f5f5',
              },
            ]}
          >
            <Ionicons name="search" size={18} color={colors.icon} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Tìm trong danh sách yêu thích..."
              placeholderTextColor={colors.icon}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {favoriteMovies.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}><Ionicons name="heart-dislike" size={48} color="#ccc" /></Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Chưa có phim yêu thích
          </Text>
          <Text style={[styles.emptyText, { color: colors.icon }]}>
            Hãy thêm phim vào danh sách yêu thích để xem lại sau!
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.tint }]}
            onPress={() => router.replace('/(movies)')}
          >
            <Text style={styles.buttonText}><Ionicons name="film" size={16} color="#fff" /> Khám phá phim</Text>
          </TouchableOpacity>
        </View>
      ) : filteredFavorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.icon }]}>
            Không tìm thấy phim nào
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredFavorites}
          renderItem={renderMovieItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  backRow: {
    marginBottom: 8,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  clearIcon: {
    fontSize: 18,
    color: '#999',
    paddingHorizontal: 8,
  },
  listContainer: {
    padding: 20,
    paddingTop: 8,
  },
  movieCard: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  poster: {
    width: 80,
    height: 120,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
  },
  movieInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  movieTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  movieYear: {
    fontSize: 14,
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 14,
    fontWeight: '600',
  },
  favoriteButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIcon: {
    fontSize: 28,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
