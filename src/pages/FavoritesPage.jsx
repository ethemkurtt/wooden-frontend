import { Navigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Title,
  Text,
  Paper,
  SimpleGrid,
  Skeleton,
  ThemeIcon,
  Button
} from '@mantine/core';
import { IconHeart } from '@tabler/icons-react';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';
import ProductCard from '../components/product/ProductCard';

export default function FavoritesPage() {
  const { isAuthenticated, user } = useAuthStore();

  const { data: favorites, isLoading } = useQuery({
    queryKey: ['favorites', user?.favorites],
    queryFn: async () => {
      if (!user?.favorites?.length) return [];
      
      // Eğer favorites zaten populate edilmişse (objeler), direkt kullan
      if (typeof user.favorites[0] === 'object' && user.favorites[0]._id) {
        return user.favorites;
      }
      
      // Değilse ID'lerle ürünleri getir
      const promises = user.favorites.map(id => api.get(`/products/id/${id}`).catch(() => null));
      const results = await Promise.all(promises);
      return results.filter(r => r?.data).map(r => r.data);
    },
    enabled: isAuthenticated && user?.favorites?.length > 0
  });

  if (!isAuthenticated) {
    return <Navigate to="/giris" replace />;
  }

  return (
    <Container size="xl" py="xl">
      <Title order={1} mb="xl" style={{ fontFamily: 'Playfair Display, serif' }}>
        Favorilerim
      </Title>

      {isLoading ? (
        <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} height={380} radius="md" />
          ))}
        </SimpleGrid>
      ) : !favorites?.length ? (
        <Paper p={60} radius="md" ta="center" withBorder>
          <ThemeIcon size={80} radius="xl" color="red" variant="light" mx="auto" mb="lg">
            <IconHeart size={40} />
          </ThemeIcon>
          <Title order={2} mb="md" style={{ fontFamily: 'Playfair Display, serif' }}>
            Favori Ürününüz Yok
          </Title>
          <Text c="dimmed" mb="xl">
            Beğendiğiniz ürünleri favorilere ekleyin
          </Text>
          <Button component={Link} to="/urunler" color="orange" size="lg">
            Ürünleri Keşfet
          </Button>
        </Paper>
      ) : (
        <>
          <Text c="dimmed" mb="xl">{favorites.length} ürün</Text>
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
            {favorites.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </SimpleGrid>
        </>
      )}
    </Container>
  );
}
