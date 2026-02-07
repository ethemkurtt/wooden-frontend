import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Container,
  Title,
  Text,
  SimpleGrid,
  Skeleton,
  Paper,
  Box,
  Breadcrumbs,
  Anchor,
  Select,
  Group,
  Badge,
  Grid,
  Card,
  ThemeIcon,
  Pagination,
  rem
} from '@mantine/core';
import { IconChevronRight, IconFolder, IconPackage } from '@tabler/icons-react';
import api from '../api/axios';
import ProductCard from '../components/product/ProductCard';

export default function CategoryPage() {
  const { slug } = useParams();
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ['category', slug, sort, page],
    queryFn: async () => {
      const res = await api.get(`/categories/${slug}?sort=${sort}&page=${page}&limit=12`);
      return res.data;
    }
  });

  const category = data?.category;
  const childCategories = data?.childCategories || [];
  const products = data?.products || [];
  const total = data?.total || 0;
  const pages = data?.pages || 1;

  if (error) {
    return (
      <Box bg="#faf8f5" mih="100vh" py={100}>
        <Container size="sm">
          <Paper p={60} ta="center" radius="lg" shadow="md">
            <ThemeIcon size={80} radius="xl" color="orange" variant="light" mb="lg">
              <IconPackage size={40} />
            </ThemeIcon>
            <Text size="xl" fw={600} mb="xs" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Kategori bulunamadı
            </Text>
            <Text c="dimmed" mb="lg" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Aradığınız kategori mevcut değil
            </Text>
            <Anchor 
              component={Link} 
              to="/urunler"
              style={{ fontFamily: 'Work Sans, sans-serif', color: '#8B4513' }}
            >
              Tüm ürünlere dön
            </Anchor>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box bg="#faf8f5" mih="100vh">
      {/* Hero Section */}
      {category && (
        <Box
          h={280}
          style={{
            backgroundImage: category.image 
              ? `linear-gradient(rgba(45, 22, 5, 0.75), rgba(45, 22, 5, 0.85)), url(${category.image})`
              : 'linear-gradient(135deg, #4a2408 0%, #6B3410 50%, #8B4513 100%)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Box ta="center">
              <Title 
                order={1} 
                c="white" 
                size={rem(48)}
                style={{ 
                  fontFamily: 'Work Sans, sans-serif',
                  fontWeight: 700,
                  textShadow: '2px 4px 20px rgba(0,0,0,0.4)'
                }}
              >
                {category.name}
              </Title>
              {category.description && (
                <Text 
                  c="rgba(255,255,255,0.85)" 
                  size="lg" 
                  mt="md" 
                  maw={600} 
                  mx="auto"
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  {category.description}
                </Text>
              )}
              <Badge 
                size="lg" 
                mt="lg"
                color="white"
                variant="outline"
                style={{ 
                  fontFamily: 'Work Sans, sans-serif',
                  borderColor: 'rgba(255,255,255,0.5)',
                  color: 'white'
                }}
              >
                {total} ürün
              </Badge>
            </Box>
          </motion.div>
        </Box>
      )}

      <Container size="xl" py="xl">
        {/* Breadcrumbs */}
        <Paper p="sm" px="md" radius="md" mb="xl" withBorder style={{ borderColor: 'rgba(139, 69, 19, 0.1)' }}>
          <Breadcrumbs separator={<IconChevronRight size={14} color="#999" />}>
            <Anchor 
              component={Link} 
              to="/" 
              c="dimmed" 
              size="sm"
              style={{ fontFamily: 'Work Sans, sans-serif' }}
            >
              Anasayfa
            </Anchor>
            <Anchor 
              component={Link} 
              to="/urunler" 
              c="dimmed" 
              size="sm"
              style={{ fontFamily: 'Work Sans, sans-serif' }}
            >
              Ürünler
            </Anchor>
            <Text size="sm" fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>
              {category?.name}
            </Text>
          </Breadcrumbs>
        </Paper>

        {/* Alt Kategoriler */}
        {childCategories.length > 0 && (
          <Box mb="xl">
            <Text fw={600} mb="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Alt Kategoriler
            </Text>
            <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
              {childCategories.map((child) => (
                <Card
                  key={child._id}
                  component={Link}
                  to={`/kategori/${child.slug}`}
                  padding="md"
                  radius="md"
                  withBorder
                  style={{
                    borderColor: 'rgba(139, 69, 19, 0.1)',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer'
                  }}
                  className="category-card"
                >
                  <Group gap="sm">
                    <ThemeIcon size="md" variant="light" color="orange">
                      <IconFolder size={16} />
                    </ThemeIcon>
                    <Text size="sm" fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      {child.name}
                    </Text>
                  </Group>
                </Card>
              ))}
            </SimpleGrid>
          </Box>
        )}

        {/* Header */}
        <Paper p="md" radius="lg" withBorder mb="lg" style={{ borderColor: 'rgba(139, 69, 19, 0.1)' }}>
          <Group justify="space-between">
            <Text c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              {total} ürün bulundu
            </Text>
            <Select
              placeholder="Sırala"
              data={[
                { value: 'newest', label: 'En Yeni' },
                { value: 'price_asc', label: 'Fiyat: Düşükten Yükseğe' },
                { value: 'price_desc', label: 'Fiyat: Yüksekten Düşüğe' }
              ]}
              w={220}
              value={sort}
              onChange={(val) => { setSort(val); setPage(1); }}
              styles={{ 
                input: { 
                  fontFamily: 'Work Sans, sans-serif',
                  borderColor: '#d4a574'
                } 
              }}
            />
          </Group>
        </Paper>

        {/* Products */}
        {isLoading ? (
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} height={380} radius="lg" />
            ))}
          </SimpleGrid>
        ) : products.length === 0 ? (
          <Paper p={60} radius="lg" ta="center" withBorder style={{ borderColor: 'rgba(139, 69, 19, 0.1)' }}>
            <ThemeIcon size={80} radius="xl" color="orange" variant="light" mb="lg" mx="auto">
              <IconPackage size={40} />
            </ThemeIcon>
            <Text size="xl" fw={600} mb="xs" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Bu kategoride ürün bulunamadı
            </Text>
            <Text c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Alt kategorilere göz atabilirsiniz
            </Text>
          </Paper>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
              {products.map((product, index) => (
                <motion.div 
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </SimpleGrid>
          </motion.div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <Group justify="center" mt="xl">
            <Pagination
              total={pages}
              value={page}
              onChange={setPage}
              color="orange"
              size="lg"
              radius="md"
              styles={{
                control: { fontFamily: 'Work Sans, sans-serif' }
              }}
            />
          </Group>
        )}
      </Container>
    </Box>
  );
}
