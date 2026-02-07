import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Container,
  Title,
  Text,
  Paper,
  Box,
  SimpleGrid,
  Image,
  Badge,
  Group,
  Skeleton,
  Pagination,
  Select,
  Stack
} from '@mantine/core';
import { IconCalendar, IconEye, IconArrowRight } from '@tabler/icons-react';
import api from '../api/axios';

const categories = [
  { value: '', label: 'Tüm Kategoriler' },
  { value: 'haberler', label: 'Haberler' },
  { value: 'rehber', label: 'Rehberler' },
  { value: 'ipuclari', label: 'İpuçları' },
  { value: 'urun-tanitim', label: 'Ürün Tanıtım' },
  { value: 'diger', label: 'Diğer' }
];

export default function BlogPage() {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['blog', page, category],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 9);
      if (category) params.append('category', category);
      const res = await api.get(`/blog?${params}`);
      return res.data;
    }
  });

  return (
    <Box bg="#faf8f5" mih="100vh">
      {/* Hero */}
      <Box
        py={60}
        style={{
          background: 'linear-gradient(135deg, #2d1605 0%, #4a2408 100%)',
        }}
      >
        <Container size="xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Title order={1} c="white" ta="center" style={{ fontFamily: 'Work Sans, sans-serif', fontWeight: 700 }}>
              Blog
            </Title>
            <Text c="rgba(255,255,255,0.8)" ta="center" mt="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Ahşap sanatı, antikalar ve el yapımı ürünler hakkında yazılar
            </Text>
          </motion.div>
        </Container>
      </Box>

      <Container size="xl" py={60}>
        {/* Filter */}
        <Group justify="space-between" mb="xl">
          <Text c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            {data?.total || 0} yazı bulundu
          </Text>
          <Select
            placeholder="Kategori"
            data={categories}
            value={category}
            onChange={(val) => { setCategory(val || ''); setPage(1); }}
            w={200}
            styles={{ input: { fontFamily: 'Work Sans, sans-serif' } }}
          />
        </Group>

        {/* Posts Grid */}
        {isLoading ? (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="xl">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} height={350} radius="lg" />
            ))}
          </SimpleGrid>
        ) : data?.posts?.length === 0 ? (
          <Paper p={60} radius="lg" ta="center" shadow="sm">
            <Title order={3} mb="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Yazı Bulunamadı
            </Title>
            <Text c="dimmed">Bu kategoride henüz yazı yok.</Text>
          </Paper>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="xl">
            {data?.posts?.map((post, index) => (
              <motion.div
                key={post._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Paper
                  component={Link}
                  to={`/blog/${post.slug}`}
                  radius="lg"
                  shadow="sm"
                  style={{ overflow: 'hidden', textDecoration: 'none', display: 'block' }}
                  className="blog-card"
                >
                  <Box h={200} style={{ overflow: 'hidden' }}>
                    <Image
                      src={post.featuredImage || 'https://placehold.co/400x200?text=Blog'}
                      alt={post.title}
                      h={200}
                      fit="cover"
                      style={{ transition: 'transform 0.3s' }}
                      className="blog-image"
                    />
                  </Box>
                  <Box p="lg">
                    <Group gap="xs" mb="sm">
                      <Badge size="sm" variant="light" color="orange">
                        {categories.find(c => c.value === post.category)?.label || post.category}
                      </Badge>
                      {post.isFeatured && (
                        <Badge size="sm" color="yellow">Öne Çıkan</Badge>
                      )}
                    </Group>
                    <Title order={4} mb="sm" lineClamp={2} style={{ fontFamily: 'Work Sans, sans-serif', color: '#2d1605' }}>
                      {post.title}
                    </Title>
                    {post.excerpt && (
                      <Text size="sm" c="dimmed" mb="md" lineClamp={2} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                        {post.excerpt}
                      </Text>
                    )}
                    <Group justify="space-between" mt="auto">
                      <Group gap="xs">
                        <IconCalendar size={14} color="gray" />
                        <Text size="xs" c="dimmed">
                          {new Date(post.publishedAt || post.createdAt).toLocaleDateString('tr-TR')}
                        </Text>
                      </Group>
                      <Group gap="xs">
                        <IconEye size={14} color="gray" />
                        <Text size="xs" c="dimmed">{post.views || 0}</Text>
                      </Group>
                    </Group>
                  </Box>
                </Paper>
              </motion.div>
            ))}
          </SimpleGrid>
        )}

        {/* Pagination */}
        {data?.pages > 1 && (
          <Group justify="center" mt="xl">
            <Pagination
              total={data.pages}
              value={page}
              onChange={setPage}
              color="orange"
              size="lg"
              radius="md"
            />
          </Group>
        )}
      </Container>

      <style>{`
        .blog-card:hover .blog-image {
          transform: scale(1.05);
        }
        .blog-card {
          transition: box-shadow 0.3s, transform 0.2s;
        }
        .blog-card:hover {
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          transform: translateY(-4px);
        }
      `}</style>
    </Box>
  );
}
