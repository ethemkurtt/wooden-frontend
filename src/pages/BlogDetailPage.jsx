import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Title,
  Text,
  Paper,
  Box,
  Image,
  Badge,
  Group,
  Skeleton,
  Breadcrumbs,
  Anchor,
  SimpleGrid,
  Divider
} from '@mantine/core';
import { IconCalendar, IconEye, IconUser, IconArrowLeft } from '@tabler/icons-react';
import api from '../api/axios';

const categories = {
  haberler: 'Haberler',
  rehber: 'Rehberler',
  ipuclari: 'İpuçları',
  'urun-tanitim': 'Ürün Tanıtım',
  diger: 'Diğer'
};

export default function BlogDetailPage() {
  const { slug } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['blog', slug],
    queryFn: async () => {
      const res = await api.get(`/blog/${slug}`);
      return res.data;
    }
  });

  if (isLoading) {
    return (
      <Box bg="#faf8f5" mih="100vh" py="xl">
        <Container size="md">
          <Skeleton height={400} radius="lg" mb="xl" />
          <Skeleton height={40} width={300} mb="md" />
          <Skeleton height={200} />
        </Container>
      </Box>
    );
  }

  if (error || !data?.post) {
    return (
      <Box bg="#faf8f5" mih="100vh" py="xl">
        <Container size="md">
          <Paper p={60} radius="lg" ta="center" shadow="sm">
            <Title order={2} mb="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Yazı Bulunamadı
            </Title>
            <Text c="dimmed" mb="xl">
              Aradığınız blog yazısı mevcut değil veya kaldırılmış olabilir.
            </Text>
            <Anchor component={Link} to="/blog" c="#8B4513">
              <Group gap="xs">
                <IconArrowLeft size={16} />
                Blog'a Dön
              </Group>
            </Anchor>
          </Paper>
        </Container>
      </Box>
    );
  }

  const post = data.post;
  const relatedPosts = data.relatedPosts || [];

  return (
    <Box bg="#faf8f5" mih="100vh">
      {/* Hero Image */}
      {post.featuredImage && (
        <Box h={{ base: 300, md: 400 }} style={{ overflow: 'hidden' }}>
          <Image
            src={post.featuredImage}
            alt={post.title}
            h="100%"
            w="100%"
            fit="cover"
          />
        </Box>
      )}

      <Container size="md" py={40}>
        {/* Breadcrumbs */}
        <Breadcrumbs mb="xl" styles={{ breadcrumb: { fontFamily: 'Work Sans, sans-serif' } }}>
          <Anchor component={Link} to="/">Ana Sayfa</Anchor>
          <Anchor component={Link} to="/blog">Blog</Anchor>
          <Text>{post.title}</Text>
        </Breadcrumbs>

        <Paper p={{ base: 'lg', md: 40 }} radius="lg" shadow="sm">
          {/* Meta */}
          <Group gap="md" mb="lg">
            <Badge size="lg" variant="light" color="orange">
              {categories[post.category] || post.category}
            </Badge>
            <Group gap="xs">
              <IconCalendar size={16} color="gray" />
              <Text size="sm" c="dimmed">
                {new Date(post.publishedAt || post.createdAt).toLocaleDateString('tr-TR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Text>
            </Group>
            <Group gap="xs">
              <IconEye size={16} color="gray" />
              <Text size="sm" c="dimmed">{post.views} görüntülenme</Text>
            </Group>
          </Group>

          {/* Title */}
          <Title order={1} mb="lg" style={{ fontFamily: 'Work Sans, sans-serif', color: '#2d1605' }}>
            {post.title}
          </Title>

          {/* Author */}
          {post.authorName && (
            <Group gap="xs" mb="xl">
              <IconUser size={16} color="#8B4513" />
              <Text size="sm" c="#8B4513" fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                {post.authorName}
              </Text>
            </Group>
          )}

          <Divider mb="xl" />

          {/* Content */}
          <Box 
            className="blog-content"
            dangerouslySetInnerHTML={{ __html: post.content }}
            style={{ fontFamily: 'Work Sans, sans-serif' }}
          />

          {/* Tags */}
          {post.tags?.length > 0 && (
            <Box mt="xl">
              <Divider mb="md" />
              <Group gap="xs">
                <Text size="sm" fw={500}>Etiketler:</Text>
                {post.tags.map((tag, idx) => (
                  <Badge key={idx} variant="outline" color="gray">{tag}</Badge>
                ))}
              </Group>
            </Box>
          )}
        </Paper>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <Box mt={60}>
            <Title order={3} mb="xl" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              İlgili Yazılar
            </Title>
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
              {relatedPosts.map((related) => (
                <Paper
                  key={related._id}
                  component={Link}
                  to={`/blog/${related.slug}`}
                  radius="md"
                  shadow="sm"
                  style={{ overflow: 'hidden', textDecoration: 'none' }}
                >
                  <Image
                    src={related.featuredImage || 'https://placehold.co/300x150?text=Blog'}
                    alt={related.title}
                    h={120}
                    fit="cover"
                  />
                  <Box p="md">
                    <Text fw={500} lineClamp={2} style={{ fontFamily: 'Work Sans, sans-serif', color: '#2d1605' }}>
                      {related.title}
                    </Text>
                    <Text size="xs" c="dimmed" mt="xs">
                      {new Date(related.publishedAt || related.createdAt).toLocaleDateString('tr-TR')}
                    </Text>
                  </Box>
                </Paper>
              ))}
            </SimpleGrid>
          </Box>
        )}
      </Container>

      <style>{`
        .blog-content {
          line-height: 1.9;
          color: #333;
          font-size: 1.05em;
        }
        .blog-content h1, .blog-content h2, .blog-content h3 {
          font-family: 'Work Sans', sans-serif;
          color: #2d1605;
          margin-top: 1.5em;
          margin-bottom: 0.5em;
        }
        .blog-content h1 { font-size: 1.75em; }
        .blog-content h2 { font-size: 1.5em; }
        .blog-content h3 { font-size: 1.25em; }
        .blog-content p {
          margin-bottom: 1.2em;
        }
        .blog-content ul, .blog-content ol {
          margin-bottom: 1em;
          padding-left: 1.5em;
        }
        .blog-content li {
          margin-bottom: 0.5em;
        }
        .blog-content a {
          color: #8B4513;
          text-decoration: underline;
        }
        .blog-content img {
          max-width: 100%;
          border-radius: 8px;
          margin: 1em 0;
        }
        .blog-content blockquote {
          border-left: 4px solid #8B4513;
          padding-left: 1em;
          margin: 1em 0;
          color: #666;
          font-style: italic;
        }
      `}</style>
    </Box>
  );
}
