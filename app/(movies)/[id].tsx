/**
 * Screen 3 - Chi tiết phim
 */

import { fetchMovieCredits, fetchMovieVideos, getImageUrl, TMDBCast, TMDBVideo } from '@/constants/api';
import { Colors } from '@/constants/theme';
import { useMovies } from '@/contexts/MovieContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const { getMovieById, toggleFavorite, isOnline } = useMovies();

  const movieId = typeof id === 'string' ? parseInt(id, 10) : NaN;
  const movie = getMovieById(movieId);

  const [trailer, setTrailer] = useState<TMDBVideo | null>(null);
  const [loadingTrailer, setLoadingTrailer] = useState(false);
  const [cast, setCast] = useState<TMDBCast[]>([]);
  const [loadingCast, setLoadingCast] = useState(false);

  useEffect(() => {
    if (isOnline && movieId) {
      setLoadingTrailer(true);
      fetchMovieVideos(movieId)
        .then(res => {
          const found = res.results.find(
            v => v.site === 'YouTube' && v.type === 'Trailer' && v.official
          ) || res.results.find(
            v => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
          );
          setTrailer(found ?? null);
        })
        .catch(() => setTrailer(null))
        .finally(() => setLoadingTrailer(false));

      setLoadingCast(true);
      fetchMovieCredits(movieId)
        .then(res => setCast(res.cast.slice(0, 20)))
        .catch(() => setCast([]))
        .finally(() => setLoadingCast(false));
    }
  }, [isOnline, movieId]);

  const openTrailer = async (videoKey: string) => {
    await WebBrowser.openBrowserAsync(`https://www.youtube.com/watch?v=${videoKey}`);
  };

  if (!movie) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.text }]}>
          Không tìm thấy phim
        </Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.tint }]}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleToggleFavorite = () => {
    toggleFavorite(movie.id);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.backdropContainer}>
        <Image
          source={{ uri: getImageUrl(movie.backdrop_path || movie.poster_path, 'w780') }}
          style={styles.backdrop}
        />
        <View style={styles.backdropOverlay} />
        
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={18} color="#fff" />
          <Text style={styles.backButtonText}> Quay lại</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.posterRow}>
          <Image
            source={{ uri: getImageUrl(movie.poster_path, 'w342') }}
            style={styles.poster}
          />

          <View style={styles.infoColumn}>
            <Text style={[styles.title, { color: colors.text }]}>{movie.title}</Text>
            
            {movie.original_title !== movie.title && (
              <Text style={[styles.originalTitle, { color: colors.icon }]}>
                {movie.original_title}
              </Text>
            )}

            <View style={styles.metaRow}>
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}><Ionicons name="star" size={13} color="#000" /> {movie.vote_average.toFixed(1)}</Text>
              </View>
              <Text style={[styles.voteCount, { color: colors.icon }]}>
                ({movie.vote_count} đánh giá)
              </Text>
            </View>

            {movie.release_date && (
              <Text style={[styles.releaseDate, { color: colors.icon }]}>
                <Ionicons name="calendar" size={14} color={colors.icon} /> {new Date(movie.release_date).toLocaleDateString('vi-VN')}
              </Text>
            )}

            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {isOnline ? <><Ionicons name="cloud-done" size={12} color="#34C759" /> Online</> : <><Ionicons name="cloud-offline" size={12} color="#FF3B30" /> Offline</>}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.favoriteButton,
            {
              backgroundColor: movie.isFavorite ? '#FFD700' : colors.tint,
            },
          ]}
          onPress={handleToggleFavorite}
        >
          <Text style={styles.favoriteButtonText}>
            {movie.isFavorite ? <><Ionicons name="heart" size={16} color="#fff" /> Đã thích</> : <><Ionicons name="heart-outline" size={16} color="#fff" /> Thêm vào yêu thích</>}
          </Text>
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tóm tắt</Text>
          <Text style={[styles.overview, { color: colors.text }]}>
            {movie.overview || 'Không có mô tả.'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}><Ionicons name="videocam" size={18} color={colors.text} /> Trailer</Text>
          {loadingTrailer ? (
            <ActivityIndicator size="small" color={colors.tint} />
          ) : trailer ? (
            <TouchableOpacity
              style={[styles.trailerItem, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f5f5f5' }]}
              onPress={() => openTrailer(trailer.key)}
              activeOpacity={0.7}
            >
              <Image
                source={{ uri: `https://img.youtube.com/vi/${trailer.key}/mqdefault.jpg` }}
                style={styles.trailerThumbnail}
              />
              <View style={styles.trailerPlayOverlay}>
                <Ionicons name="play" size={22} color="#fff" />
              </View>
              <Text style={[styles.trailerName, { color: colors.text }]} numberOfLines={2}>
                {trailer.name}
              </Text>
              <Text style={[styles.trailerType, { color: colors.icon }]}>
                {trailer.type} {trailer.official ? '• Official' : ''}
              </Text>
            </TouchableOpacity>
          ) : (
            <Text style={[styles.noTrailer, { color: colors.icon }]}>
              {isOnline ? 'Không có trailer.' : 'Cần kết nối mạng để xem trailer.'}
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}><Ionicons name="people" size={18} color={colors.text} /> Dàn diễn viên</Text>
          {loadingCast ? (
            <ActivityIndicator size="small" color={colors.tint} />
          ) : cast.length > 0 ? (
            <FlatList
              data={cast}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={item => item.id.toString()}
              contentContainerStyle={{ gap: 12 }}
              renderItem={({ item }) => (
                <View style={styles.castCard}>
                  <Image
                    source={{
                      uri: item.profile_path
                        ? getImageUrl(item.profile_path, 'w185')
                        : `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&size=185&background=8311d4&color=fff&bold=true`,
                    }}
                    style={styles.castPhoto}
                  />
                  <Text style={[styles.castName, { color: colors.text }]} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={[styles.castCharacter, { color: colors.icon }]} numberOfLines={2}>
                    {item.character}
                  </Text>
                </View>
              )}
            />
          ) : (
            <Text style={[styles.noTrailer, { color: colors.icon }]}>
              {isOnline ? 'Không có thông tin diễn viên.' : 'Cần kết nối mạng để xem dàn cast.'}
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Thông tin thêm</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.icon }]}>Ngôn ngữ gốc:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {movie.original_language.toUpperCase()}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={[styles.infoLabel, { color: colors.icon }]}>Độ phổ biến:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {movie.popularity.toFixed(0)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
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
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    marginBottom: 20,
  },
  backdropContainer: {
    position: 'relative',
    height: 240,
  },
  backdrop: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
  },
  backdropOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    padding: 20,
  },
  posterRow: {
    flexDirection: 'row',
    marginTop: -60,
    marginBottom: 20,
  },
  poster: {
    width: 120,
    height: 180,
    borderRadius: 12,
    backgroundColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  infoColumn: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'flex-end',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  originalTitle: {
    fontSize: 14,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
  },
  ratingText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
  },
  voteCount: {
    fontSize: 12,
  },
  releaseDate: {
    fontSize: 14,
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  favoriteButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  favoriteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  overview: {
    fontSize: 15,
    lineHeight: 22,
  },
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  trailerItem: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  trailerThumbnail: {
    width: '100%',
    height: 180,
    backgroundColor: '#e0e0e0',
  },
  trailerPlayOverlay: {
    position: 'absolute',
    top: 70,
    left: '50%',
    marginLeft: -24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trailerPlayIcon: {
    color: '#fff',
    fontSize: 20,
    marginLeft: 3,
  },
  trailerName: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  trailerType: {
    fontSize: 12,
    paddingHorizontal: 12,
    paddingBottom: 10,
    paddingTop: 2,
  },
  noTrailer: {
    fontSize: 14,
  },
  castCard: {
    width: 100,
    alignItems: 'center',
  },
  castPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e0e0e0',
    marginBottom: 6,
  },
  castName: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  castCharacter: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  },
});
