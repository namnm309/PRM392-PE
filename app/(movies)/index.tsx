/**
 * Screen 2 - Danh sách phim
 */

import { fetchGenres, getImageUrl, TMDBGenre } from '@/constants/api';
import { Colors } from '@/constants/theme';
import { useMovies } from '@/contexts/MovieContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Movie } from '@/types/movie';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function MoviesListScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const { movies, isLoading, isOnline, toggleFavorite, searchQuery, setSearchQuery } = useMovies();
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [genres, setGenres] = useState<TMDBGenre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);

  useEffect(() => {
    if (isOnline) {
      fetchGenres()
        .then(res => setGenres(res.genres))
        .catch(() => setGenres([]));
    }
  }, [isOnline]);

  const filteredMovies = React.useMemo(() => {
    let result = movies;
    if (selectedGenre) {
      result = result.filter(m => m.genre_ids?.includes(selectedGenre));
    }
    if (localQuery.trim()) {
      const lowerQuery = localQuery.toLowerCase().trim();
      result = result.filter(
        movie =>
          movie.title.toLowerCase().includes(lowerQuery) ||
          movie.original_title.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [movies, localQuery, selectedGenre]);

  const handleSearch = (text: string) => {
    setLocalQuery(text);
    setSearchQuery(text);
  };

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
          borderColor: item.isFavorite ? '#FFD700' : colorScheme === 'dark' ? '#2c2c2e' : '#e0e0e0',
          borderWidth: item.isFavorite ? 2 : 1,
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
        <Text style={styles.favoriteIcon}>{item.isFavorite ? <Ionicons name="heart" size={22} color="#FF3B30" /> : <Ionicons name="heart-outline" size={22} color="#aaa" />}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (isLoading && movies.length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Đang tải phim...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.text }]}>Danh sách phim</Text>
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
            placeholder="Tìm kiếm phim..."
            placeholderTextColor={colors.icon}
            value={localQuery}
            onChangeText={handleSearch}
          />
          {localQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Genre Filter */}
      {genres.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genreList}
          style={styles.genreSection}
        >
          <TouchableOpacity
            style={[styles.genreChip, !selectedGenre && styles.genreChipActive]}
            onPress={() => setSelectedGenre(null)}
          >
            <Text style={[styles.genreChipText, !selectedGenre && styles.genreChipTextActive]}>
              Tất cả
            </Text>
          </TouchableOpacity>
          {genres.map(g => (
            <TouchableOpacity
              key={g.id}
              style={[styles.genreChip, selectedGenre === g.id && styles.genreChipActive]}
              onPress={() => setSelectedGenre(prev => prev === g.id ? null : g.id)}
            >
              <Text style={[styles.genreChipText, selectedGenre === g.id && styles.genreChipTextActive]}>
                {g.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {filteredMovies.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.icon }]}>
            {localQuery ? 'Không tìm thấy phim nào' : 'Chưa có phim nào'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredMovies}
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  backRow: {
    marginBottom: 8,
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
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
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  genreSection: {
    marginBottom: 8,
    paddingVertical: 6,
    flexShrink: 0,
    flexGrow: 0,
    overflow: 'visible',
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
    backgroundColor: '#8311d4',
    borderColor: '#8311d4',
  },
  genreChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8311d4',
  },
  genreChipTextActive: {
    color: '#fff',
  },
});
